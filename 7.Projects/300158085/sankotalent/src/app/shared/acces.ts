import { Injectable } from '@angular/core'
import { ActivatedRouteSnapshot, CanActivate } from '@angular/router'
import { CompteService, MonCompte } from './compte.service'

// Séparation des accès (guide de conception, projet serveur).
// L'application montre à chacun seulement ce qui le concerne ; le serveur, lui, refuse
// de toute façon ce qui ne lui appartient pas (règles d'accès sur chaque table).
export type Profil = 'etudiant' | 'professionnel' | 'entreprise' | 'equipe' | 'admin' | 'proprietaire'

export function profilsDe(c: MonCompte | null): Set<Profil> {
  const p = new Set<Profil>()
  if (!c) return p
  const r = c.roles || []
  if (r.includes('etudiant') || r.includes('stagiaire') || c.typeCompte === 'apprenant') p.add('etudiant')
  if (r.includes('entreprise') || r.includes('recruteur') || c.typeCompte === 'entreprise') p.add('entreprise')
  if (r.includes('evaluateur') || r.includes('surveillant')) p.add('equipe')
  if (r.includes('admin') || r.includes('super_admin')) p.add('admin')
  if (c.proprietaire) p.add('proprietaire')
  if (r.includes('candidat') && c.typeCompte !== 'apprenant' && c.typeCompte !== 'entreprise') p.add('professionnel')
  if (!p.size) p.add(c.typeCompte === 'entreprise' ? 'entreprise' : c.typeCompte === 'apprenant' ? 'etudiant' : 'professionnel')
  return p
}

const TOUS: Profil[] = ['etudiant', 'professionnel', 'entreprise', 'equipe', 'admin', 'proprietaire']

// Qui voit quoi dans Mon espace. « admin » voit tout sauf les finances ;
// les finances ne s'ouvrent qu'au propriétaire.
export const ACCES: Record<string, Profil[]> = {
  'profil-pro': ['etudiant', 'professionnel', 'equipe', 'admin'],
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
  bourses: ['etudiant', 'professionnel', 'entreprise', 'admin'],
  copie: ['entreprise', 'admin'],
  observatoire: TOUS,
  accords: TOUS,
  examens: ['etudiant', 'professionnel', 'admin'],
  examen: ['etudiant', 'professionnel', 'admin'],
  resultat: ['etudiant', 'professionnel', 'admin'],
  badges: ['etudiant', 'professionnel', 'admin'],
  portail: ['etudiant', 'professionnel', 'admin'],
  notifications: TOUS,
  abonnement: ['entreprise', 'admin'],
  offres: TOUS,
  recus: TOUS,
  recu: TOUS,
  fiches: ['professionnel', 'equipe', 'admin'],
  finances: ['proprietaire'],
  assistant: TOUS,
  assistance: TOUS,
  ticket: TOUS,
  incidents: TOUS,
  incident: TOUS,
  'etat-service': TOUS,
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
    if (page === 'etat-service' || page === 'offres' || page === 'assistant') return true // pages publiques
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
