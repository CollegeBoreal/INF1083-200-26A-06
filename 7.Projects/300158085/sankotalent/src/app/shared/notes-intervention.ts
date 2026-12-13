// Notes d'intervention (section 19) : notes privées sur une demande de service, gardées sur le téléphone
// seulement (jamais envoyées), utilisables sans réseau. Clé par compte : un autre compte ne les voit pas.
export const NOTE_MAX = 4000

export function cleNote(compte: string, demande: string): string {
  return `note-intervention:${compte}:${demande}`
}

export function borner(texte: string | null | undefined): string {
  return (texte || '').slice(0, NOTE_MAX)
}
