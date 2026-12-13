import { Injectable } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { CompteService } from './compte.service'
import { LangueService } from './langue.service'

export type SensAvis = 'entreprise_vers_professionnel' | 'professionnel_vers_entreprise'

// Critères notés par l'entreprise sur le professionnel (section 43.2) ; même clés que my_work (migration 0051)
export const CRITERES_PRO = ['qualite', 'delais', 'communication', 'professionnalisme'] as const
// Boîte à suggestions (section 43.1, migration 0051)
export const CATEGORIES_SUGGESTION = ['fonctionnalite', 'probleme', 'contenu', 'autre'] as const
// Retards qui peuvent être exclus du calcul après vérification (section 53.2)
export const CAUSES_RETARD = ['client_paiement', 'client_information', 'panne_reseau', 'panne_electricite'] as const
// Indicateurs contestables (section 53.2)
export const INDICATEURS_CONTESTABLES = ['notes_criteres', 'delais', 'reactivite', 'missions'] as const

// Classement NPS d'une note de 0 à 10 : 9-10 promoteur, 7-8 passif, 0-6 détracteur
export function categorieNps(note: number): 'promoteur' | 'passif' | 'detracteur' | null {
  if (!Number.isInteger(note) || note < 0 || note > 10) return null
  return note >= 9 ? 'promoteur' : note >= 7 ? 'passif' : 'detracteur'
}

// Texte d'une suggestion : 10 à 1 000 caractères (même règle que la table suggestions)
export function suggestionValide(texte: string): boolean {
  const t = (texte || '').trim()
  return t.length >= 10 && t.length <= 1000
}

// Évaluations après mission (sections 40.1, 42 P2 et 43). Les règles sont au serveur (migration 0004) :
// avis possible seulement après un jalon validé, publié quand les deux parties ont répondu ou après 14 jours,
// note publique à partir de 3 avis, et un avis « non satisfait » ouvre un ticket d'assistance.
// Migration 0051 : recommandation de 0 à 10 (NPS), boîte à suggestions, signalement de retard et contestation.
@Injectable({ providedIn: 'root' })
export class AvisService {
  constructor(private cs: CompteService, private l: LangueService) {}

  // Demandes déjà évaluées par moi, dans un sens donné
  async dejaEvaluees(sens: SensAvis): Promise<Set<string>> {
    const l = await this.cs.lire(`reviews?select=request_id&direction=eq.${sens}&reviewer_id=eq.${this.cs.monId}`).catch(() => [])
    return new Set((l || []).map((x: any) => x.request_id))
  }

  // Trois questions courtes : note, satisfaction, commentaire facultatif. Renvoie vrai si l'avis est enregistré.
  // Pour un professionnel, l'entreprise note aussi chaque critère (qualité, délais, communication, professionnalisme).
  async evaluer(sens: SensAvis, demande: string): Promise<boolean> {
    const etoiles = [5, 4, 3, 2, 1]
    const choix = await Dialogs.action({
      title: this.l.t(sens === 'entreprise_vers_professionnel' ? 'avis.titre.pro' : 'avis.titre.entreprise'),
      message: this.l.t('avis.note'),
      cancelButtonText: this.l.t('examen.annuler'),
      actions: etoiles.map((n) => '★'.repeat(n) + '☆'.repeat(5 - n)),
    })
    const n = etoiles.find((x) => choix === '★'.repeat(x) + '☆'.repeat(5 - x))
    if (!n) return false
    const criteres: Record<string, number> = {}
    if (sens === 'entreprise_vers_professionnel') {
      for (const c of CRITERES_PRO) {
        const r = await Dialogs.action({
          title: this.l.t('avis.critere.' + c),
          message: this.l.t('avis.critere.texte'),
          cancelButtonText: this.l.t('examen.annuler'),
          actions: etoiles.map((x) => '★'.repeat(x) + '☆'.repeat(5 - x)),
        })
        const v = etoiles.find((x) => r === '★'.repeat(x) + '☆'.repeat(5 - x))
        if (!v) return false
        criteres[c] = v
      }
    }
    const satisfait = await Dialogs.confirm({
      message: this.l.t('avis.satisfait'),
      okButtonText: this.l.t('avis.oui'),
      cancelButtonText: this.l.t('avis.non'),
    })
    const c = await Dialogs.prompt({
      title: this.l.t('avis.commentaire'),
      message: this.l.t(satisfait ? 'avis.commentaire.texte' : 'avis.commentaire.insatisfait'),
      okButtonText: this.l.t('avis.envoyer'),
      cancelButtonText: this.l.t('examen.annuler'),
      defaultText: '',
    })
    if (!c.result) return false
    await this.cs.ecrire('POST', 'reviews', {
      direction: sens,
      request_id: demande,
      stars: n,
      satisfied: satisfait,
      criteria: criteres,
      comment: (c.text || '').trim().slice(0, 1000) || null,
    })
    return true
  }

  // ---- Recommandation (NPS) et boîte à suggestions (section 43, migration 0051) ----

  // { peut_repondre, prochaine_date, intervalle_jours } : la question ne revient qu'après l'intervalle
  npsStatut(): Promise<any> {
    return this.cs.rpc('nps_status')
  }

  async donnerNps(note: number, commentaire: string): Promise<void> {
    if (!categorieNps(note)) throw new Error('note')
    await this.cs.ecrire('POST', 'nps_responses', { score: note, commentaire: (commentaire || '').trim().slice(0, 1000) || null })
  }

  async suggerer(categorie: string, texte: string): Promise<void> {
    if (!suggestionValide(texte)) throw new Error('texte')
    await this.cs.ecrire('POST', 'suggestions', { categorie, body: texte.trim() })
  }

  mesSuggestions(): Promise<any[]> {
    return this.cs.lire('suggestions?select=id,categorie,body,statut,reponse,created_at&order=created_at.desc&limit=20').catch(() => [])
  }

  // ---- Tableau de bord du travailleur (section 53.2) ----

  signalerRetard(jalon: string, cause: string, explication: string): Promise<any> {
    return this.cs.rpc('report_delay', { p_milestone: jalon, p_cause: cause, p_explication: explication.trim() })
  }

  contester(indicateur: string, explication: string, avis: string | null = null, jalon: string | null = null): Promise<any> {
    return this.cs.rpc('contest_indicator', { p_indicateur: indicateur, p_explication: explication.trim(), p_review: avis, p_milestone: jalon })
  }
}
