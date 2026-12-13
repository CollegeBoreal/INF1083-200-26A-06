import { Injectable } from '@angular/core'
import { CompteService, ErreurCompte } from './compte.service'
import { LangueService } from './langue.service'

export interface Bulle {
  auteur: 'sanko' | 'moi'
  limite?: boolean // message « limite atteinte » (section 49.5)
  texte: string
  suggestions?: string[] // clés de langue des réponses rapides
  action?: 'ticket' | 'examens' | 'formations' | 'profil'
}

// Réponses intégrées : l'assistant répond même sans réseau ou si l'IA n'est pas encore déployée.
// Chaque règle : mots-clés (minuscules, sans accents) → clé de langue de la réponse.
const REGLES: { mots: string[]; cle: string; action?: Bulle['action'] }[] = [
  { mots: ['mot de passe', 'password', 'code', 'carte', 'card'], cle: 'sanko.r.secret' },
  { mots: ['examen', 'exam', 'test', 'badge', 'certif'], cle: 'sanko.r.examen', action: 'examens' },
  { mots: ['formation', 'cours', 'training', 'course', 'ccna', 'security+', 'linux', 'azure', 'inscri', 'enrol'], cle: 'sanko.r.formation', action: 'formations' },
  { mots: ['paie', 'paiement', 'payer', 'pay', 'prix', 'price', 'argent', 'money', 'facture', 'invoice'], cle: 'sanko.r.paiement', action: 'ticket' },
  { mots: ['compte', 'account', 'profil', 'profile', 'connex', 'sign'], cle: 'sanko.r.compte', action: 'profil' },
  { mots: ['entreprise', 'company', 'recrut', 'hire', 'embauch', 'talent', 'mission'], cle: 'sanko.r.entreprise' },
  { mots: ['pirat', 'hack', 'securite', 'security', 'arnaque', 'scam', 'fraude', 'fraud'], cle: 'sanko.r.securite', action: 'ticket' },
  { mots: ['humain', 'human', 'agent', 'ticket', 'aide', 'help', 'probleme', 'problem', 'support'], cle: 'sanko.r.humain', action: 'ticket' },
  { mots: ['bonjour', 'salut', 'hello', 'hi', 'mbote'], cle: 'sanko.r.bonjour' },
  { mots: ['merci', 'thank'], cle: 'sanko.r.merci' },
]

function normaliser(t: string): string {
  return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

@Injectable({ providedIn: 'root' })
export class AssistantService {
  // La conversation reste ouverte quand on change d'écran
  bulles: Bulle[] = []
  iaEnLigne = true
  // Conversation enregistrée côté serveur (personnes connectées, migration 0050)
  conversationId: string | null = null
  transfert: { numero: string; ticket_id?: string } | null = null
  transfertEnCours = false
  private historiqueCharge = false

  constructor(private cs: CompteService, private l: LangueService) {}

  // Sanko ouvre lui-même la conversation
  ouvrir(): void {
    if (this.bulles.length) return
    const prenom = this.cs.compte?.prenom
    const salut = prenom ? this.l.t('sanko.salutPrenom').replace('{p}', prenom) : this.l.t('sanko.salut')
    this.bulles.push({
      auteur: 'sanko',
      texte: salut,
      suggestions: ['sanko.s.examen', 'sanko.s.formation', 'sanko.s.paiement', 'sanko.s.humain'],
    })
  }

  // Historique de la conversation courante (la dernière), relu sur le serveur à l'ouverture
  async chargerHistorique(): Promise<void> {
    if (this.historiqueCharge || !this.cs.connecte) return
    this.historiqueCharge = true
    try {
      const h = await this.cs.rpc('assistant_historique', { p_conversation: null })
      if (!h?.conversation_id || !Array.isArray(h.messages) || !h.messages.length) return
      this.conversationId = h.conversation_id
      this.transfert = h.transfert?.numero ? { numero: h.transfert.numero, ticket_id: h.transfert.ticket_id } : null
      const anciennes: Bulle[] = h.messages.map((m: { role: string; contenu: string }) => ({
        auteur: m.role === 'user' ? 'moi' : 'sanko',
        texte: m.contenu,
      }))
      // Accueil d'abord, puis l'historique ; les messages déjà affichés dans cette session ne sont pas doublés
      const accueil = this.bulles.length && this.bulles[0].auteur === 'sanko' ? [{ ...this.bulles[0], suggestions: undefined }] : []
      this.bulles = [...accueil, ...anciennes]
    } catch {
      // Migration 0050 absente ou hors ligne : la conversation repart à zéro, sans erreur affichée
    }
  }

  // « Parler à un humain » : transfert de la conversation avec tout l'historique (section 49.4)
  async parlerHumain(): Promise<void> {
    if (this.transfertEnCours) return
    if (!this.cs.connecte) return void this.bulles.push({ auteur: 'sanko', texte: this.l.t('sanko.humain.connexion'), action: 'ticket' })
    if (!this.conversationId) return void this.bulles.push({ auteur: 'sanko', texte: this.l.t('sanko.humain.vide'), action: 'ticket' })
    this.transfertEnCours = true
    try {
      const r = await this.cs.fonctionEdge('assistant', {
        action: 'transfert', conversation_id: this.conversationId, raison: 'demande', langue: this.l.langue,
      })
      if (!r?.transfert?.numero) throw new Error('vide')
      this.transfert = { numero: r.transfert.numero, ticket_id: r.transfert.ticket_id }
      this.bulles.push({ auteur: 'sanko', texte: this.l.t('sanko.humain.ok').replace('{n}', r.transfert.numero), action: 'ticket' })
    } catch {
      this.bulles.push({ auteur: 'sanko', texte: this.l.t('sanko.humain.erreur'), action: 'ticket' })
    } finally {
      this.transfertEnCours = false
    }
  }

  // Suppression de la conversation courante à la demande de la personne (section 49.5, migration 0050).
  // Renvoie true si elle a été supprimée ; une conversation transmise ne l'est qu'une fois le ticket résolu.
  async supprimer(): Promise<boolean> {
    if (!this.cs.connecte || !this.conversationId) return false
    try {
      await this.cs.rpc('assistant_supprimer', { p_conversation: this.conversationId })
      this.recommencer()
      this.bulles.push({ auteur: 'sanko', texte: this.l.t('sanko.supprimer.ok') })
      return true
    } catch (e) {
      const refus = e instanceof ErreurCompte && /ticket/i.test(e.detail)
      this.bulles.push({ auteur: 'sanko', texte: this.l.t(refus ? 'sanko.supprimer.refus' : 'sanko.supprimer.erreur'), action: refus ? 'ticket' : undefined })
      return false
    }
  }

  async envoyer(texte: string): Promise<void> {
    const t = texte.trim().slice(0, 2000)
    if (!t) return
    this.bulles.push({ auteur: 'moi', texte: t })
    const locale = this.repondreLocalement(t)

    // Un secret partagé ne part jamais vers l'IA : réponse locale immédiate
    if (locale.cle === 'sanko.r.secret' || !this.iaEnLigne) {
      this.bulles.push(this.bulleLocale(locale))
      return
    }
    try {
      const historique = this.bulles.slice(-12).map((b) => ({ role: b.auteur === 'moi' ? 'user' : 'assistant', content: b.texte }))
      const r = await this.cs.fonctionEdge('assistant', { messages: historique, langue: this.l.langue, conversation_id: this.conversationId })
      if (!r?.reponse) throw new Error('vide')
      if (r.conversation_id) this.conversationId = r.conversation_id
      if (r.transfert?.numero) this.transfert = { numero: r.transfert.numero, ticket_id: r.transfert.ticket_id }
      this.bulles.push({ auteur: 'sanko', texte: r.reponse, action: r.transfert ? 'ticket' : locale.action })
    } catch (e) {
      // Limite de messages par minute (429) : message clair, l'IA reste active
      if (e instanceof ErreurCompte && e.cle === 'sanko.limite') {
        this.bulles.push({ auteur: 'sanko', texte: this.l.t('sanko.limite'), limite: true })
        return
      }
      // Fonction pas encore déployée ou hors ligne : on bascule sur les réponses intégrées
      this.iaEnLigne = false
      this.bulles.push(this.bulleLocale(locale))
    }
  }

  recommencer(): void {
    this.bulles = []
    this.iaEnLigne = true
    // Nouvelle conversation au prochain message ; l'ancienne reste sur le serveur (et dans le ticket si transférée)
    this.conversationId = null
    this.transfert = null
    this.historiqueCharge = true
    this.ouvrir()
  }

  private repondreLocalement(texte: string): { cle: string; action?: Bulle['action'] } {
    const n = normaliser(texte)
    return REGLES.find((r) => r.mots.some((m) => n.includes(normaliser(m)))) || { cle: 'sanko.r.defaut', action: 'ticket' }
  }

  private bulleLocale(r: { cle: string; action?: Bulle['action'] }): Bulle {
    return { auteur: 'sanko', texte: this.l.t(r.cle), action: r.action, suggestions: r.cle === 'sanko.r.defaut' ? ['sanko.s.humain'] : undefined }
  }
}
