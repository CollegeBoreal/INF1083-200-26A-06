// Messagerie de mission (migration 0054) : règles partagées par l'écran et les tests.
// Le serveur revérifie tout (participants, longueur, limite horaire, pièce jointe) ; ces règles évitent
// seulement un aller-retour inutile et donnent un message clair avant l'envoi.

export const LONGUEUR_MAX = 2000

// Motifs de signalement (section 43.3, plus la fraude) : mêmes valeurs que la contrainte du serveur
export const MOTIFS_SIGNALEMENT = ['insultes', 'menaces', 'donnees_personnelles', 'discrimination', 'hors_mission', 'fraude', 'autre'] as const
export type MotifSignalement = (typeof MOTIFS_SIGNALEMENT)[number]

// Seuls un PDF ou une image JPEG / PNG non refusés peuvent être joints (espace privé « documents », 0015)
export const TYPES_JOIGNABLES = ['application/pdf', 'image/jpeg', 'image/png']

export function texteEnvoyable(texte: unknown): boolean {
  const t = typeof texte === 'string' ? texte.trim() : ''
  return t.length >= 1 && t.length <= LONGUEUR_MAX
}

export function documentJoignable(d: { mime?: string; statut?: string } | null | undefined): boolean {
  return !!d && TYPES_JOIGNABLES.includes(d.mime || '') && d.statut !== 'refuse'
}

// Lien de notification « messages/<uuid de la mission> » → identifiant de la mission, sinon null
const LIEN = /^messages\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i
export function missionDuLien(lien: unknown): string | null {
  const m = typeof lien === 'string' ? LIEN.exec(lien) : null
  return m ? m[1].toLowerCase() : null
}
