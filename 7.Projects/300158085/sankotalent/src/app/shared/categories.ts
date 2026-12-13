import type { Texte } from './langue.service'

// Vraies photos du métier, publiées dans le dépôt sankotalent-data (dossier photos/)
const URL_PHOTOS = 'https://raw.githubusercontent.com/kevinmayele/sankotalent-data/main/photos/'

export interface Categorie {
  cle: string
  nom: Texte
  image: string
  photo: string
  motsCles: string[]
}

// Catalogue intégré au premier lancement, utilisable sans réseau.
export const CATEGORIES: Categorie[] = [
  { cle: 'reseau', nom: { fr: 'Réseaux informatiques', en: 'Network Engineering' }, image: '~/assets/categories/reseau.png', photo: URL_PHOTOS + 'reseau.jpg', motsCles: ['réseau', 'network'] },
  { cle: 'securite', nom: { fr: 'Cybersécurité', en: 'Cybersecurity' }, image: '~/assets/categories/securite.png', photo: URL_PHOTOS + 'securite.jpg', motsCles: ['sécurité', 'security'] },
  { cle: 'support', nom: { fr: 'Assistance informatique', en: 'IT Support' }, image: '~/assets/categories/support.png', photo: URL_PHOTOS + 'support.jpg', motsCles: ['support', 'assistance'] },
  { cle: 'systemes', nom: { fr: 'Administration des systèmes', en: 'Systems Administration' }, image: '~/assets/categories/systemes.png', photo: URL_PHOTOS + 'systemes.jpg', motsCles: ['système', 'systems'] },
  { cle: 'developpement', nom: { fr: 'Développement logiciel', en: 'Software Development' }, image: '~/assets/categories/developpement.png', photo: URL_PHOTOS + 'developpement.jpg', motsCles: ['développeu', 'developer', 'développement', 'developpement', 'development'] },
  { cle: 'cloud', nom: { fr: 'Informatique en nuage', en: 'Cloud Computing' }, image: '~/assets/categories/cloud.png', photo: URL_PHOTOS + 'cloud.jpg', motsCles: ['infonuagique', 'cloud', 'nuage'] },
  { cle: 'projets', nom: { fr: 'Gestion de projets TI', en: 'IT Project Management' }, image: '~/assets/categories/projets.png', photo: '', motsCles: ['projet', 'project'] },
  { cle: 'videosurveillance', nom: { fr: 'Vidéosurveillance et réseaux IP', en: 'Video Surveillance and IP Networks' }, image: '~/assets/categories/videosurveillance.png', photo: '', motsCles: ['vidéosurveillance', 'caméra', 'camera', 'cctv', 'surveillance'] },
  { cle: 'telephonie', nom: { fr: 'Téléphonie IP', en: 'IP Telephony' }, image: '~/assets/categories/telephonie.png', photo: '', motsCles: ['téléphonie', 'voip', 'telephony', 'ip-pbx', 'asterisk'] },
]

// Mots sans ambiguïté évalués avant le catalogue : « Vidéosurveillance et réseaux IP » contient aussi « réseau »
const MOTS_PRIORITAIRES: { cle: string; mots: string[] }[] = [
  { cle: 'videosurveillance', mots: ['vidéosurveillance', 'videosurveillance', 'video surveillance', 'vidéo surveillance', 'cctv'] },
]

// Valider toute la réponse avant de modifier les objets déjà utilisés par les écrans.
export function appliquerSpecialites(lignes: unknown): boolean {
  if (!Array.isArray(lignes) || lignes.length !== CATEGORIES.length) return false
  const ordre: Categorie[] = []
  for (const ligne of lignes) {
    const categorie = CATEGORIES.find(c => c.cle === ligne?.key)
    if (!categorie || ordre.includes(categorie) ||
        typeof ligne.name_fr !== 'string' || !ligne.name_fr.trim() ||
        typeof ligne.name_en !== 'string' || !ligne.name_en.trim()) return false
    ordre.push(categorie)
  }
  ordre.forEach((categorie, index) => {
    categorie.nom = { fr: lignes[index].name_fr, en: lignes[index].name_en }
  })
  CATEGORIES.splice(0, CATEGORIES.length, ...ordre)
  return true
}

// Catégorie d'un talent : le champ "categorie" s'il existe,
// sinon déduite de sa spécialité (utile pour les profils ajoutés sur GitHub)
export function categorieDe(talent: { categorie?: string; specialite: Texte }): string {
  if (talent.categorie) return talent.categorie
  const texte = `${talent.specialite.fr} ${talent.specialite.en}`.toLowerCase()
  const prioritaire = MOTS_PRIORITAIRES.find((p) => p.mots.some((mot) => texte.includes(mot)))
  if (prioritaire) return prioritaire.cle
  const trouvee = CATEGORIES.find((c) => c.motsCles.some((mot) => texte.includes(mot)))
  return trouvee ? trouvee.cle : ''
}

export function categorieParCle(cle: string): Categorie {
  return CATEGORIES.find((c) => c.cle === cle)
}

// Icône Lucide de chaque domaine (police « lucide », licence ISC), affichée dans une pastille bleue
// à la place des anciennes images 3D (gardées dans assets/categories)
const ICONES_CATEGORIES: Record<string, string> = {
  reseau: '\ue125', // network
  securite: '\ue1ff', // shield-check
  support: '\ue5bd', // headset
  systemes: '\ue153', // server
  developpement: '\ue206', // code-xml
  cloud: '\ue088', // cloud
  projets: '\ue4c6', // folder-kanban
  videosurveillance: '\ue57d', // cctv
  telephonie: '\ue133', // phone
}

export function iconeCategorie(cle: string): string {
  return ICONES_CATEGORIES[cle] || '\ue234' // graduation-cap
}
