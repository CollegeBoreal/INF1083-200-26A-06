// Rapport d'intervention (serveur 0073, décision de Kevin « Oui, ajouter le rapport », 13 déc. 2026) :
// le professionnel affecté décrit le travail fait, les pièces utilisées et joint des photos ; un rapport par jalon,
// modifiable jusqu'à la validation du jalon ; l'entreprise cliente est prévenue. Ne bloque pas la livraison.

export const TRAVAIL_MIN = 20
export const TRAVAIL_MAX = 4000
export const PIECES_MAX = 50
export const PHOTOS_MAX = 10
export const ESPACE_PHOTOS = 'interventions'

export interface Piece {
  designation: string
  quantite: number
}

export interface RapportIntervention {
  jalon: number
  titreJalon: string
  statutJalon: string
  travail: string
  pieces: Piece[]
  photos: string[] // chemins dans l'espace privé « interventions », dossier = id de la mission
  envoyeLe: string
  modifieLe: string | null
  auteur: string
}

// Jalon où le rapport peut être écrit ou modifié (mêmes statuts que submit_intervention_report)
export function rapportModifiable(statutJalon: string): boolean {
  return statutJalon === 'fonds_reserves' || statutJalon === 'livre'
}

// Lignes saisies → pièces : lignes vides ignorées, quantité avec virgule ou point
export function lirePieces(lignes: { designation?: string; quantite?: string | number }[]): Piece[] {
  return lignes
    .map((x) => ({ designation: String(x.designation || '').trim(), quantite: Number(String(x.quantite ?? '').trim().replace(',', '.')) }))
    .filter((x) => x.designation || x.quantite)
}

// Mêmes règles que le serveur ; renvoie la clé de traduction de l'erreur, ou ''
export function validerRapport(travail: string, pieces: Piece[], photos: number): string {
  const t = (travail || '').trim()
  if (t.length < TRAVAIL_MIN || t.length > TRAVAIL_MAX) return 'interv.erreur.travail'
  if (pieces.length > PIECES_MAX) return 'interv.erreur.pieces'
  if (pieces.some((p) => p.designation.length < 2 || p.designation.length > 200 || !(p.quantite > 0))) return 'interv.erreur.piece'
  if (photos > PHOTOS_MAX) return 'interv.erreur.photos'
  return ''
}

// Le serveur exige que chaque photo soit dans le dossier de la mission
export function cheminPhoto(mission: string, horodatage: number, i: number): string {
  return `${mission}/${horodatage}-${i}.jpg`
}

export function lireRapports(l: any): RapportIntervention[] {
  return (Array.isArray(l) ? l : []).map((r: any) => ({
    jalon: Number(r.jalon) || 0,
    titreJalon: String(r.titre_jalon || ''),
    statutJalon: String(r.statut_jalon || ''),
    travail: String(r.travail || ''),
    pieces: (Array.isArray(r.pieces) ? r.pieces : []).map((p: any) => ({ designation: String(p?.designation || ''), quantite: Number(p?.quantite) || 0 })),
    photos: Array.isArray(r.photos) ? r.photos.map(String) : [],
    envoyeLe: String(r.envoye_le || ''),
    modifieLe: r.modifie_le || null,
    auteur: String(r.auteur || ''),
  }))
}
