// Administration des badges (décision de Kevin « Site et app », 13 déc. 2026 ; contrat serveur 0066 :
// revoke_badge, reinstate_badge, table badge_revocations lisible par l'administration). Logique pure, testée.
// Numéro : ST-BDG-AAAA-NNNNNN-C (C : chiffre de Luhn, 0001 noyau).
// Le serveur n'exige une note que pour le motif « autre » ; l'app l'exige toujours (raison obligatoire).
export const NOTE_MIN = 5
export const NOTE_MAX = 1000

export function normaliserNumero(s: string): string {
  return (s || '').trim().toUpperCase().replace(/\s+/g, '')
}

export function numeroValide(s: string): boolean {
  return /^ST-BDG-\d{4}-\d{6}-\d$/.test(normaliserNumero(s))
}

export function validerNote(note: string): string {
  const n = (note || '').trim().length
  return n < NOTE_MIN || n > NOTE_MAX ? 'adminBadges.erreur.note' : ''
}

export interface Revocation {
  motif: string
  note: string
  revoqueLe: string
  active: boolean
  retabliLe: string | null
  noteRetablissement: string
}

export function lireHistorique(lignes: any[]): Revocation[] {
  return (lignes || [])
    .map((r) => ({
      motif: String(r.motif || 'autre'),
      note: String(r.note || ''),
      revoqueLe: String(r.revoque_le || ''),
      active: !r.reintegre_le,
      retabliLe: r.reintegre_le || null,
      noteRetablissement: String(r.reintegration_note || ''),
    }))
    .sort((a, b) => (a.revoqueLe < b.revoqueLe ? 1 : -1))
}
