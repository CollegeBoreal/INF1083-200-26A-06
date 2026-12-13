// Badges révoqués et expirés (serveur 0066, docs/APP_SERVEUR.md) : un badge révoqué ou expiré
// n'a ni code de vérification ni export Open Badges 3.0 ; l'app affiche « Révoqué le … » ou « Expiré ».
export type EtatBadge = 'valide' | 'expire' | 'revoque'

export const MOTIFS_REVOCATION = ['fraude_examen', 'erreur_attribution', 'usurpation', 'demande_titulaire', 'autre']

export function etatBadge(b: { revoque_le?: string | null; expire_le?: string | null }, maintenant = new Date()): EtatBadge {
  if (b.revoque_le) return 'revoque'
  if (b.expire_le && new Date(b.expire_le).getTime() <= maintenant.getTime()) return 'expire'
  return 'valide'
}

// Clé de traduction du motif ; un motif inconnu retombe sur « autre »
export function cleMotif(motif: string | null | undefined): string {
  return 'badges.motif.' + (MOTIFS_REVOCATION.includes(motif || '') ? motif : 'autre')
}

// JJ/MM/AAAA, comme la page de vérification du serveur (toLocaleDateString ne traduit pas sur iOS)
export function jourBadge(d: string): string {
  const x = new Date(d)
  if (isNaN(x.getTime())) return d
  return `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}/${x.getFullYear()}`
}

// Serveur 0067 : le serveur envoie les rappels 90 puis 30 jours avant l'expiration ; l'app propose de
// repasser l'examen dès 90 jours avant, et après l'expiration.
export const JOURS_RAPPEL = 90

export function aRenouveler(expireLe: string | null | undefined, maintenant = new Date()): boolean {
  if (!expireLe) return false
  const t = new Date(expireLe).getTime()
  return !isNaN(t) && t - maintenant.getTime() <= JOURS_RAPPEL * 86400000
}

// Une vraie certification saisie sur la fiche garde sa propre date d'expiration
export function certificationExpiree(c: { expire_le?: string | null }, maintenant = new Date()): boolean {
  if (!c.expire_le) return false
  const t = new Date(c.expire_le.length === 10 ? c.expire_le + 'T23:59:59' : c.expire_le).getTime()
  return !isNaN(t) && t < maintenant.getTime()
}
