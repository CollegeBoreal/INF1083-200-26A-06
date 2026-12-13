// Vraies certifications vérifiées par l'administration (serveur 0071, décision de Kevin du 13 déc. 2026).
// Une certification de la liste officielle (certification_referentiel), approuvée par un administrateur sur le
// site officiel, donne le badge de niveau correspondant, qui expire avec elle. Rien n'est automatique.

export interface Referentiel {
  code: string
  nom: string
  organisme: string
  specialite: string
  niveau: string
}

export type StatutCertification = 'verifiee' | 'refusee' | 'attente' | null

// Ce que la fiche renvoie d'une certification (pro_profile, sans approuvee_par ni motif_refus)
export interface EtatCertification {
  referentiel?: string | null
  verifiee?: boolean | null
  motif_refus?: string | null
}

// Statut affiché : vérifiée ; refusée (motif lu par le titulaire seulement) ; en attente pour une certification
// de la liste pas encore décidée. Une certification hors liste non vérifiée n'a pas de statut (aucun badge).
export function statutCertification(c: EtatCertification): StatutCertification {
  if (c.verifiee) return 'verifiee'
  if (c.motif_refus) return 'refusee'
  if (c.referentiel) return 'attente'
  return null
}

// Mêmes exigences que approve_certification : sans elles, l'administration ne peut pas approuver.
// Renvoie la clé de traduction de l'erreur, ou '' si la fiche est complète.
export function validerCertification(f: { nom?: string; organisme?: string; numero?: string; url?: string; obtenue?: string; expire?: string; referentiel?: string }): string {
  if (!(f.nom || '').trim() || !(f.organisme || '').trim()) return 'profilPro.champsRequis'
  if (!f.referentiel) return ''
  if (!(f.numero || '').trim() && !(f.url || '').trim()) return 'profilPro.cert.erreur.preuve'
  if (!(f.obtenue || '').trim() || !(f.expire || '').trim()) return 'profilPro.cert.erreur.dates'
  return ''
}
