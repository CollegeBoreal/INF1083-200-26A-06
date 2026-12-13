// Liens professionnels, langues et projets du profil (migration 0057 du serveur de test).
// Logique pure, testée : mêmes règles que les contraintes de candidate_profiles et portfolio_projects.

export type TypeLien = 'github' | 'linkedin' | 'portfolio' | 'video'

const REGLES: Record<TypeLien, RegExp> = {
  github: /^https:\/\/github\.com\/[^\s]+$/,
  linkedin: /^https:\/\/([a-z]+\.)?linkedin\.com\/[^\s]+$/,
  portfolio: /^https:\/\/[^\s]+\.[^\s]+$/,
  // Présentation vidéo (0064) : YouTube ou Vimeo seulement, 300 caractères au plus
  video: /^https:\/\/((www|m)\.)?(youtube\.com\/|youtu\.be\/|vimeo\.com\/|player\.vimeo\.com\/)[^\s]*$/,
}

// Accepte aussi « kevin », « @kevin », « github.com/kevin », « linkedin.com/in/kevin ».
// Renvoie null pour un champ vide ; lance 'profilPro.lienInvalide' si le lien reste refusé.
export function normaliserLien(type: TypeLien, saisie: string): string | null {
  let v = (saisie || '').trim()
  if (!v) return null
  if (type === 'github' && /^@?[A-Za-z0-9-]{1,39}$/.test(v)) v = 'github.com/' + v.replace(/^@/, '')
  v = v.replace(/^http:\/\//i, 'https://')
  if (!/^https:\/\//i.test(v)) v = 'https://' + v
  v = v.replace(/^https:\/\/www\.github\.com\//i, 'https://github.com/')
  v = v.replace(/^https:\/\/linkedin\.com\//i, 'https://www.linkedin.com/')
  v = v.replace(/^https:\/\/([^/]+)/, (_m, hote: string) => 'https://' + hote.toLowerCase())
  if (!REGLES[type].test(v) || v.length > (type === 'video' ? 300 : 500)) throw new Error('profilPro.lienInvalide')
  return v
}

// « Français, lingala ; anglais » → ['Français', 'Lingala', 'Anglais'] (sans doublon, 10 au plus)
export function lireLangues(saisie: string): string[] {
  const vues = new Set<string>()
  const langues: string[] = []
  for (const brut of (saisie || '').split(/[,;\n]/)) {
    const l = brut.trim().replace(/\s+/g, ' ').slice(0, 40)
    if (!l || vues.has(l.toLowerCase())) continue
    vues.add(l.toLowerCase())
    langues.push(l.charAt(0).toUpperCase() + l.slice(1))
    if (langues.length === 10) break
  }
  return langues
}

export interface ProjetSaisi {
  titre: string
  description?: string
  lien?: string
  annee?: string
}

export const MAX_PROJETS = 20

// Projet prêt pour portfolio_projects ; lance une clé de traduction si une règle n'est pas respectée
export function validerProjet(f: ProjetSaisi, anneeCourante = new Date().getFullYear()): { titre: string; description: string | null; lien: string | null; annee: number | null } {
  const titre = (f.titre || '').trim()
  if (titre.length < 3 || titre.length > 120) throw new Error('profilPro.projet.titreInvalide')
  const description = (f.description || '').trim()
  if (description.length > 2000) throw new Error('profilPro.projet.descriptionLongue')
  const lien = normaliserLien('portfolio', f.lien || '')
  const a = (f.annee || '').trim()
  let annee: number | null = null
  if (a) {
    annee = Number(a)
    if (!/^\d{4}$/.test(a) || annee < 1980 || annee > anneeCourante + 1) throw new Error('profilPro.projet.anneeInvalide')
  }
  return { titre, description: description || null, lien, annee }
}

// Image d'un projet : espace privé « portfolio », dossier de l'utilisateur, 5 Mo au plus
export const IMAGE_PROJET_MAX = 5 * 1024 * 1024
export function cheminImageProjet(utilisateur: string, horodatage: number): string {
  if (!/^[0-9a-f-]{36}$/i.test(utilisateur)) throw new Error('profilPro.projet.imageInvalide')
  return `${utilisateur}/projet-${horodatage}.jpg`
}

// Signaler un profil (report_profile) : mêmes motifs et limites que le serveur
export const MOTIFS_SIGNALEMENT = ['faux_profil', 'usurpation', 'faux_diplome', 'contenu_inapproprie', 'arnaque', 'autre'] as const
export function validerSignalement(motif: string, details: string): { motif: string; details: string } {
  if (!(MOTIFS_SIGNALEMENT as readonly string[]).includes(motif)) throw new Error('signaler.motifRequis')
  const d = (details || '').trim()
  if (d.length < 10 || d.length > 2000) throw new Error('signaler.detailsLongueur')
  return { motif, details: d }
}
