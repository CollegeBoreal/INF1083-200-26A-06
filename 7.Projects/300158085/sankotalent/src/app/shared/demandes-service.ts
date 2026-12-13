// Demande de service d'un particulier (migration 0058 du serveur de test) : logique pure, testée.
// Parcours : soumise → (professionnel) devis_envoye | acceptee | refusee → (client) reservee → (professionnel) terminee.
// annulee possible avant la fin. Aucun paiement réel n'est rattaché : le paiement affiché est une SIMULATION.
import { formatNombre } from './formats'

export type Cote = 'client' | 'professionnel'
export type Statut = 'soumise' | 'devis_envoye' | 'acceptee' | 'refusee' | 'reservee' | 'terminee' | 'annulee'
export type Urgence = 'urgente' | 'normale' | 'planifiee'
export type Action = 'repondre' | 'reserver' | 'terminer' | 'annuler' | 'payerSimulation'

export const URGENCES: Urgence[] = ['urgente', 'normale', 'planifiee']
export const DEVISES = ['USD', 'CDF'] as const
export const PHOTOS_MAX = 5

export interface DemandeService {
  id: string
  numero: string
  statut: Statut
  titre: string
  description: string
  specialite: string | null
  ville: string
  adresse: string | null
  urgence: Urgence
  devis_demande: boolean
  creneau_souhaite: string | null
  devis: { montant: number; devise: string } | null
  reponse_note: string | null
  creneau_propose: string | null
  rdv_le: string | null
  annulee_par: Cote | null
  annulation_raison: string | null
  date: string
  autre: { id: string; numero: string; prenom: string | null; nom: string | null }
  photos: string[]
}

export const CLOSES: Statut[] = ['refusee', 'terminee', 'annulee']

// Ce que chaque côté peut faire selon le statut (le serveur vérifie de toute façon)
export function actions(d: Pick<DemandeService, 'statut' | 'devis'>, cote: Cote): Action[] {
  const a: Action[] = []
  if (cote === 'professionnel') {
    if (d.statut === 'soumise') a.push('repondre')
    if (d.statut === 'reservee') a.push('terminer')
  } else {
    if (d.statut === 'devis_envoye' || d.statut === 'acceptee') a.push('reserver')
    if ((d.statut === 'reservee' || d.statut === 'terminee') && d.devis) a.push('payerSimulation')
  }
  if (!CLOSES.includes(d.statut)) a.push('annuler')
  return a
}

// « 2026-12-20 14:30 » (heure du téléphone) → Date ; lance une clé de traduction si la date ne convient pas
export function lireDateHeure(texte: string, maintenant = new Date(), joursMax?: number): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?$/.exec((texte || '').trim())
  if (!m) throw new Error('srv.dateFormat')
  const [, a, mo, j, h = '9', mi = '00'] = m
  const d = new Date(+a, +mo - 1, +j, +h, +mi)
  if (d.getFullYear() !== +a || d.getMonth() !== +mo - 1 || d.getDate() !== +j || +h > 23 || +mi > 59) throw new Error('srv.dateFormat')
  if (d.getTime() <= maintenant.getTime()) throw new Error('srv.dateFuture')
  if (joursMax && d.getTime() > maintenant.getTime() + joursMax * 86400000) throw new Error('srv.date180')
  return d
}

export interface DemandeSaisie {
  titre: string
  description: string
  ville: string
  adresse?: string
  urgence: Urgence
  devis: boolean
  creneau?: string
}

// Mêmes limites que la table client_requests
export function validerDemande(f: DemandeSaisie, maintenant = new Date()) {
  const titre = (f.titre || '').trim()
  const description = (f.description || '').trim()
  const ville = (f.ville || '').trim()
  const adresse = (f.adresse || '').trim()
  if (titre.length < 5 || titre.length > 150) throw new Error('srv.titreLongueur')
  if (description.length < 20 || description.length > 4000) throw new Error('srv.descriptionLongueur')
  if (ville.length < 2 || ville.length > 80) throw new Error('srv.villeRequise')
  if (adresse.length > 300) throw new Error('srv.adresseLongue')
  if (!URGENCES.includes(f.urgence)) throw new Error('srv.urgenceRequise')
  const creneau = (f.creneau || '').trim() ? lireDateHeure(f.creneau as string, maintenant).toISOString() : null
  return { p_titre: titre, p_description: description, p_ville: ville, p_adresse: adresse || null, p_urgence: f.urgence, p_devis: !!f.devis, p_creneau: creneau }
}

// Réponse du professionnel : un devis demande un montant positif et une devise connue
export function validerReponse(accepter: boolean, devisDemande: boolean, montant: string, devise: string, note: string, creneau: string, maintenant = new Date()) {
  const n = (note || '').trim()
  if (n.length > 2000) throw new Error('srv.noteLongue')
  let p_montant: number | null = null
  if (accepter && devisDemande) {
    p_montant = Number(String(montant || '').replace(',', '.').replace(/\s/g, ''))
    if (!Number.isFinite(p_montant) || p_montant <= 0) throw new Error('srv.montantRequis')
    if (!(DEVISES as readonly string[]).includes(devise)) throw new Error('srv.deviseInconnue')
    p_montant = Math.round(p_montant * 100) / 100
  }
  const p_creneau = accepter && (creneau || '').trim() ? lireDateHeure(creneau, maintenant).toISOString() : null
  return { p_accepter: accepter, p_montant, p_devise: devise, p_note: n || null, p_creneau }
}

export function montant(devis: { montant: number; devise: string } | null, langue: string): string {
  if (!devis) return ''
  const n = formatNombre(Number(devis.montant), langue === 'fr' ? 'fr' : 'en', devis.devise === 'CDF' ? 0 : 2, 2)
  return devis.devise === 'USD' ? (langue === 'fr' ? `${n} $ US` : `US$${n}`) : `${n} FC`
}

// Lien d'une notification : '/espace/demandes/<uuid>' → uuid de la demande
export function demandeDuLien(lien: string | null | undefined): string | null {
  const m = /^\/?espace\/demandes\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.exec(lien || '')
  return m ? m[1].toLowerCase() : null
}
