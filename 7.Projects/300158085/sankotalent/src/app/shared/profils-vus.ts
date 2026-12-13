// Consultation hors ligne des profils déjà vus (section 19) : les dernières fiches lues, par compte connecté.
// Effacées à la déconnexion (téléphone parfois partagé). Les fiches n'exposent ni téléphone ni courriel.
export const CLE_PROFILS_VUS = 'profils.vus'
export const MAX_PROFILS_VUS = 20

export interface ProfilVu<T> {
  cle: string
  date: string
  profil: T
}

// Compte connecté + fiche consultée (sans identifiant : le profil personnel)
export function cleProfil(compte: string, utilisateur?: string): string {
  return `${compte}:${utilisateur || 'moi'}`
}

// La fiche lue passe en tête, sans doublon, et la liste garde au plus « max » fiches
export function memoriser<T>(liste: ProfilVu<T>[], cle: string, profil: T, date: string, max = MAX_PROFILS_VUS): ProfilVu<T>[] {
  return [{ cle, date, profil }, ...(liste || []).filter((x) => x.cle !== cle)].slice(0, max)
}

export function retrouver<T>(liste: ProfilVu<T>[] | null, cle: string): ProfilVu<T> | null {
  return (liste || []).find((x) => x.cle === cle) || null
}
