// Vraies factures des missions (décision de Kevin « Vraies factures », 13 déc. 2026 ; contrat serveur 0069,
// fonctions my_invoices, invoice_detail, request_invoice_cancellation). Logique pure, testée.
// Numéro SKV-AAAA-0001 donné par le serveur ; vendeur et client figés sur la facture ; monnaie de la
// mission (USD ou CDF), sans conversion ; une facture ne se supprime jamais : l'administration l'annule
// par une note de crédit, l'entreprise peut seulement le demander. Les paiements restent une SIMULATION.
import { formatNombre, Langue } from './formats'

export interface LigneFacture {
  position: number
  designation: string
  montant: number
}

export interface Facture {
  numero: string
  emiseLe: string
  langue: Langue
  devise: 'USD' | 'CDF'
  statut: 'emise' | 'annulee'
  vendeur: Record<string, string | null>
  client: Record<string, string | null>
  lignes: LigneFacture[]
  mission: string
  titreMission: string
  ht: number
  tauxTaxe: number
  taxe: number
  ttc: number
  vendeurIncomplet: boolean
  noteCredit: { numero: string; emiseLe: string; raison: string; ttc: number } | null
  demande: { statut: 'ouverte' | 'acceptee' | 'refusee'; raison: string; date: string } | null
}

export const RAISON_MIN = 5
export const RAISON_MAX = 1000

export function lireFacture(b: any): Facture {
  const brutes: any[] = Array.isArray(b?.lignes) ? b.lignes : []
  const lignes = brutes
    .filter((l) => l && l.designation !== undefined)
    .map((l) => ({ position: Number(l.position) || 0, designation: String(l.designation || ''), montant: Number(l.montant) || 0 }))
    .sort((a, c) => a.position - c.position)
  const entete = brutes.find((l) => l && l.mission !== undefined) || {}
  const vendeur = b?.vendeur || {}
  const nc = b?.note_credit
  const d = b?.demande_annulation
  return {
    numero: String(b?.numero || ''),
    emiseLe: String(b?.emise_le || ''),
    langue: b?.langue === 'en' ? 'en' : 'fr',
    devise: b?.devise === 'CDF' ? 'CDF' : 'USD',
    statut: b?.statut === 'annulee' ? 'annulee' : 'emise',
    vendeur,
    client: b?.client || {},
    lignes,
    mission: String(b?.mission || entete.mission || ''),
    titreMission: String(entete.titre || ''),
    ht: Number(b?.montant_ht) || 0,
    tauxTaxe: Number(b?.taxe_taux) || 0,
    taxe: Number(b?.montant_taxe) || 0,
    ttc: Number(b?.montant_ttc) || 0,
    // SANKOVEYA pas encore enregistrée : nom officiel ou adresse vides dans les réglages de l'administration
    vendeurIncomplet: !vendeur.nom_officiel || !vendeur.adresse,
    noteCredit: nc ? { numero: String(nc.numero || ''), emiseLe: String(nc.emise_le || ''), raison: String(nc.raison || ''), ttc: Number(nc.montant_ttc) || 0 } : null,
    demande: d ? { statut: d.statut === 'acceptee' || d.statut === 'refusee' ? d.statut : 'ouverte', raison: String(d.raison || ''), date: String(d.date || '') } : null,
  }
}

// Même écriture que les devis (shared/demandes-service.ts) : « 1 500,50 $ US », « US$1,500.50 », « 250 000 FC »
export function montantFacture(n: number, devise: 'USD' | 'CDF', langue: Langue): string {
  const t = formatNombre(n, langue, devise === 'CDF' ? 0 : 2, 2)
  return devise === 'USD' ? (langue === 'fr' ? `${t} $ US` : `US$${t}`) : `${t} FC`
}

export type StatutFacture = 'emise' | 'demandee' | 'refusee' | 'annulee'

export function statutFacture(f: Facture): StatutFacture {
  if (f.statut === 'annulee') return 'annulee'
  if (f.demande?.statut === 'ouverte') return 'demandee'
  if (f.demande?.statut === 'refusee') return 'refusee'
  return 'emise'
}

// Clé de traduction de l'erreur, ou '' si la raison convient (règle du serveur : 5 à 1000 caractères)
export function validerRaison(raison: string): string {
  const n = (raison || '').trim().length
  return n < RAISON_MIN || n > RAISON_MAX ? 'factures.erreur.raison' : ''
}

export function peutDemanderAnnulation(f: Facture): boolean {
  return f.statut === 'emise' && f.demande?.statut !== 'ouverte'
}
