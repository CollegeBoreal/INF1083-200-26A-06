import { Injectable } from '@angular/core'
import { ActivatedRouteSnapshot, CanActivate } from '@angular/router'
import { CompteService, MonCompte } from './compte.service'

// Séparation des accès (guide de conception, projet serveur).
// L'application montre à chacun seulement ce qui le concerne ; le serveur, lui, refuse
// de toute façon ce qui ne lui appartient pas (règles d'accès sur chaque table).
// client : particulier qui demande un service à un professionnel (0060)
export type Profil = 'etudiant' | 'professionnel' | 'entreprise' | 'equipe' | 'admin' | 'proprietaire' | 'client'

export function profilsDe(c: MonCompte | null): Set<Profil> {
  const p = new Set<Profil>()
  if (!c) return p
  const r = c.roles || []
  if (r.includes('etudiant') || r.includes('stagiaire') || c.typeCompte === 'apprenant') p.add('etudiant')
  if (r.includes('entreprise') || r.includes('recruteur') || c.typeCompte === 'entreprise') p.add('entreprise')
  if (r.includes('evaluateur') || r.includes('surveillant')) p.add('equipe')
  if (r.includes('admin') || r.includes('super_admin')) p.add('admin')
  if (c.proprietaire) p.add('proprietaire')
  if (r.includes('client') || c.typeCompte === 'client') p.add('client')
  if (r.includes('candidat') && c.typeCompte !== 'apprenant' && c.typeCompte !== 'entreprise' && c.typeCompte !== 'client') p.add('professionnel')
  if (!p.size) p.add(c.typeCompte === 'entreprise' ? 'entreprise' : c.typeCompte === 'apprenant' ? 'etudiant' : 'professionnel')
  return p
}

const TOUS: Profil[] = ['etudiant', 'professionnel', 'entreprise', 'equipe', 'admin', 'proprietaire', 'client']

// Qui voit quoi dans Mon espace. « admin » voit tout sauf les finances ;
// les finances ne s'ouvrent qu'au propriétaire.
export const ACCES: Record<string, Profil[]> = {
  'profil-pro': ['etudiant', 'professionnel', 'equipe', 'admin'],
  // Fiche d'une autre personne (profil-pro/:id) : entreprise, personnel et talents connectés.
  // Le serveur (pro_profile → can_view_profile) refuse ce qui n'est pas permis et enregistre la vue (0046).
  'profil-voir': TOUS,
  'mon-travail': ['professionnel', 'equipe', 'admin'],
  documents: ['etudiant', 'professionnel', 'equipe', 'admin'],
  opportunites: ['etudiant', 'professionnel', 'admin'],
  progression: ['etudiant', 'professionnel', 'admin'],
  simulation: ['etudiant', 'professionnel', 'admin'],
  laboratoires: ['etudiant', 'professionnel', 'admin'],
  mineur: ['etudiant', 'professionnel'],
  'mon-stage': ['etudiant', 'professionnel', 'admin'],
  'offres-entreprise': ['entreprise', 'admin'],
  demandes: ['entreprise', 'admin'],
  contrat: ['entreprise', 'professionnel', 'admin'],
  // Messagerie de mission (0054) : professionnel affecté et entreprise cliente ; l'administration en litige seulement (le serveur décide)
  messages: ['entreprise', 'professionnel', 'admin'],
  bourses: ['etudiant', 'professionnel', 'entreprise', 'admin'],
  copie: ['entreprise', 'admin'],
  observatoire: TOUS,
  accords: TOUS,
  examens: ['etudiant', 'professionnel', 'admin'],
  examen: ['etudiant', 'professionnel', 'admin'],
  resultat: ['etudiant', 'professionnel', 'admin'],
  badges: ['etudiant', 'professionnel', 'admin'],
  // Retirer ou rétablir un badge (0066) : le serveur refuse de toute façon un compte non administrateur
  'admin-badges': ['admin'],
  portail: ['etudiant', 'professionnel', 'admin'],
  notifications: TOUS,
  // Demande de service (0058) : le client envoie (0061 : comptes « client » adultes), le professionnel reçoit
  'demandes-service': TOUS,
  // Équipe d'une entreprise (0061) : un compte entreprise ou talent peut rejoindre une entreprise
  equipe: ['entreprise', 'professionnel', 'admin'],
  // Historique des actions sur mon dossier (section 44.1) : candidats seulement
  historique: ['etudiant', 'professionnel'],
  // Qui a consulté mon profil (section 44.1, migration 0046) : candidats seulement
  vuesProfil: ['etudiant', 'professionnel'],
  abonnement: ['entreprise', 'admin'],
  offres: TOUS,
  recus: TOUS,
  // Factures des missions (0069) : le serveur ne renvoie que celles des entreprises dont on est membre
  factures: ['entreprise', 'admin'],
  // Rapport du mois (0073) : le serveur ne donne que les chiffres de son entreprise, ou le total à l'administration
  'rapport-mois': ['entreprise', 'admin'],
  recu: TOUS,
  fiches: ['professionnel', 'equipe', 'admin'],
  finances: ['proprietaire'],
  assistant: TOUS,
  assistance: TOUS,
  ticket: TOUS,
  incidents: TOUS,
  incident: TOUS,
  'etat-service': TOUS,
  nouveautes: TOUS,
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Lien vers la fiche complète d'un talent (route profil-pro/:id, fonction pro_profile).
// L'identifiant attendu est l'uuid du profil (champ « candidat » d'opportunity_applicants et
// d'opportunity_suggestions) ; jamais le numéro ST-… ni l'identifiant de la candidature.
export function lienFicheTalent(id: unknown, base = '../profil-pro'): string[] | null {
  return typeof id === 'string' && UUID.test(id) ? [base, id.toLowerCase()] : null
}

export function peutVoir(c: MonCompte | null, page: string): boolean {
  const permis = ACCES[page]
  if (!permis) return true
  const p = profilsDe(c)
  return permis.some((x) => p.has(x))
}

// Garde des routes : une page interdite ne s'ouvre pas, même par un lien ou une recherche ST-…
@Injectable({ providedIn: 'root' })
export class AccesGuard implements CanActivate {
  constructor(private cs: CompteService) {}

  async canActivate(route: ActivatedRouteSnapshot): Promise<boolean> {
    const page = route.data?.['acces'] as string
    if (!page) return true
    if (page === 'etat-service' || page === 'nouveautes' || page === 'offres' || page === 'assistant') return true // pages publiques
    if (!this.cs.connecte) return false
    if (!this.cs.compte) {
      try {
        await this.cs.chargerCompte()
      } catch {
        return false
      }
    }
    return peutVoir(this.cs.compte, page)
  }
}
