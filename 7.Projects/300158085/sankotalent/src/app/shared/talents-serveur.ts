// Liste des talents lue sur le serveur (fonction talents_visibles, migration 0075).
// Réservée aux personnes connectées (décision de Kevin « Toute personne connectée ») ; le serveur ne renvoie
// que les profils que can_view_profile laisse voir, sans téléphone, courriel ni nom complet.
import type { Texte } from './langue.service'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export interface TalentServeur {
  id: number
  uuid: string
  name: string
  specialite: Texte
  ville: string
  experience: number
  email: string
  description: Texte
  categorie?: string
  badges: Texte[]
}

// Transforme les lignes du serveur en éléments de la liste ; null si la réponse n'a pas la forme attendue.
// nomSpecialite : nom de la spécialité (catalogue) quand le profil n'a pas de titre.
export function lireTalentsServeur(lignes: unknown, nomSpecialite: (cle: string) => Texte | null): TalentServeur[] | null {
  if (!Array.isArray(lignes)) return null
  const talents: TalentServeur[] = []
  for (const r of lignes) {
    if (!r || typeof r.id !== 'string' || !UUID.test(r.id) || typeof r.nom !== 'string' || !r.nom.trim()) return null
    const cle = typeof r.specialite === 'string' ? r.specialite : ''
    const titre = typeof r.titre === 'string' ? r.titre.trim() : ''
    const specialite = titre ? { fr: titre, en: titre } : nomSpecialite(cle) || { fr: cle, en: cle }
    talents.push({
      id: talents.length + 1,
      uuid: r.id.toLowerCase(),
      name: r.nom.trim(),
      specialite,
      ville: [r.ville, r.province].filter((x) => typeof x === 'string' && x.trim()).join(', '),
      experience: 0,
      email: '',
      description: { fr: '', en: '' },
      categorie: cle || undefined,
      badges: (Array.isArray(r.badges) ? r.badges : [])
        .filter((b: any) => typeof b?.nom_fr === 'string')
        .map((b: any) => ({ fr: b.nom_fr, en: typeof b.nom_en === 'string' && b.nom_en ? b.nom_en : b.nom_fr })),
    })
  }
  return talents
}
