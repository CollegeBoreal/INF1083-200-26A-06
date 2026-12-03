import { Injectable } from '@angular/core'
import { CompteService } from './compte.service'
import { LangueService } from './langue.service'

export interface Bulle {
  auteur: 'sanko' | 'moi'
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
      const r = await this.cs.fonctionEdge('assistant', { messages: historique, langue: this.l.langue })
      if (!r?.reponse) throw new Error('vide')
      this.bulles.push({ auteur: 'sanko', texte: r.reponse, action: locale.action })
    } catch {
      // Fonction pas encore déployée ou hors ligne : on bascule sur les réponses intégrées
      this.iaEnLigne = false
      this.bulles.push(this.bulleLocale(locale))
    }
  }

  recommencer(): void {
    this.bulles = []
    this.iaEnLigne = true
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
