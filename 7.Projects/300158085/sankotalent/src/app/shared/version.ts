// Version de l'application et liste des nouveautés, affichées dans Mon profil → Nouveautés.
// À chaque nouvelle version : changer VERSION_APP (et Info.plist, app.gradle), puis ajouter une entrée EN TÊTE de NOUVEAUTES.
import { ApplicationSettings } from '@nativescript/core'

export const VERSION_APP = '1.9.0'

export interface Nouveaute {
  version: string
  date: string // AAAA-MM
  fr: string[]
  en: string[]
}

export const NOUVEAUTES: Nouveaute[] = [
  {
    version: '1.9.0', date: '2026-12',
    fr: ['Nouvelle icône : l’okapi et le S en relief', 'Fonds inspirés du patrimoine congolais', 'Espace entreprise et inscription des entreprises', 'Examens en trois niveaux : débutant, intermédiaire, avancé', 'Écran « Nouveautés »'],
    en: ['New icon: the okapi and a raised S', 'Backgrounds inspired by Congolese heritage', 'Company space and company sign-up', 'Exams at three levels: beginner, intermediate, advanced', '“What’s new” screen'],
  },
  {
    version: '1.8.0', date: '2026-11',
    fr: ['Stages et opportunités', 'Protection des mineurs', 'Connexion renforcée'],
    en: ['Internships and opportunities', 'Protection of minors', 'Stronger sign-in'],
  },
  {
    version: '1.7.0', date: '2026-11',
    fr: ['Thème clair par défaut, sombre automatique', 'Écran d’ouverture animé', 'Mon espace selon le profil', 'Langues nationales de la RD Congo'],
    en: ['Light theme by default, automatic dark mode', 'Animated opening screen', 'My space adapted to each profile', 'National languages of the DR Congo'],
  },
  {
    version: '1.4.0', date: '2026-11',
    fr: ['Comptes utilisateurs reliés au serveur'],
    en: ['User accounts connected to the server'],
  },
  {
    version: '1.3.0', date: '2026-11',
    fr: ['Onglet Formations et recrutement de formateurs'],
    en: ['Training tab and trainer recruitment'],
  },
  {
    version: '1.0.0', date: '2026-11',
    fr: ['Annuaire des talents, fiche et contact par courriel', 'Profil avec photo et position', 'Français et anglais'],
    en: ['Talent directory, profile page and email contact', 'Profile with photo and location', 'French and English'],
  },
]

const CLE_VUE = 'nouveautes.vue'

// Vrai tant que la personne n'a pas ouvert les nouveautés de la version installée
export function nouveautesNonVues(): boolean {
  return ApplicationSettings.getString(CLE_VUE, '') !== VERSION_APP
}

export function marquerNouveautesVues(): void {
  ApplicationSettings.setString(CLE_VUE, VERSION_APP)
}
