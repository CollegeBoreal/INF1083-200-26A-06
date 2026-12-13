// Présentation au premier lancement (section 23) : trois pages, montrées une seule fois.
export const CLE_PRESENTATION = 'presentation.vue'
export const PAGES_PRESENTATION = ['talents', 'evaluation', 'paiement'] as const

// Page suivante, ou null à la fin de la présentation
export function pageSuivante(i: number): number | null {
  return i + 1 < PAGES_PRESENTATION.length ? i + 1 : null
}
