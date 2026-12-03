import { Injectable } from '@angular/core'
import { Dialogs } from '@nativescript/core'
import { CompteService } from './compte.service'
import { LangueService } from './langue.service'

export type SensAvis = 'entreprise_vers_professionnel' | 'professionnel_vers_entreprise'

// Évaluations après mission (sections 40.1, 42 P2 et 43). Les règles sont au serveur (migration 0004) :
// avis possible seulement après un jalon validé, publié quand les deux parties ont répondu ou après 14 jours,
// note publique à partir de 3 avis, et un avis « non satisfait » ouvre un ticket d'assistance.
@Injectable({ providedIn: 'root' })
export class AvisService {
  constructor(private cs: CompteService, private l: LangueService) {}

  // Demandes déjà évaluées par moi, dans un sens donné
  async dejaEvaluees(sens: SensAvis): Promise<Set<string>> {
    const l = await this.cs.lire(`reviews?select=request_id&direction=eq.${sens}&reviewer_id=eq.${this.cs.monId}`).catch(() => [])
    return new Set((l || []).map((x: any) => x.request_id))
  }

  // Trois questions courtes : note, satisfaction, commentaire facultatif. Renvoie vrai si l'avis est enregistré.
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
      comment: (c.text || '').trim().slice(0, 1000) || null,
    })
    return true
  }
}
