// Rapport du mois (serveur 0073, décision de Kevin du 13 déc. 2026) : 4 chiffres. Chaque entreprise voit les
// siens (company_monthly_report) ; l'administration voit le total de la plateforme (admin_monthly_report).
// Mois au fuseau de Kinshasa ; dépenses par monnaie, sans conversion ; paiements simulés.
import { DECALAGE_KINSHASA } from './formats'

export interface RapportMois {
  mois: string // AAAA-MM
  missionsPubliees: number
  candidatures: number
  missionsTerminees: number
  depensesUsd: number
  depensesCdf: number
  entreprise: string // nom de l'entreprise ; vide pour le total de la plateforme
}

// Mois en cours à Kinshasa (UTC+1), AAAA-MM
export function moisCourant(maintenant: Date = new Date()): string {
  return new Date(maintenant.getTime() + DECALAGE_KINSHASA * 60000).toISOString().slice(0, 7)
}

// Mois précédent ou suivant (pas = -1 ou +1), AAAA-MM
export function decalerMois(mois: string, pas: number): string {
  const [a, m] = mois.split('-').map(Number)
  const d = new Date(Date.UTC(a, m - 1 + pas, 1))
  return d.toISOString().slice(0, 7)
}

// Date du 15 du mois (UTC) : pour écrire le nom du mois sans risque de glisser sur le mois voisin
export function milieuDuMois(mois: string): Date {
  const [a, m] = mois.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, 15, 12))
}

export function lireRapport(j: any): RapportMois {
  const n = (v: unknown) => Number(v) || 0
  return {
    mois: String(j?.mois || ''),
    missionsPubliees: n(j?.missions_publiees),
    candidatures: n(j?.candidatures_recues),
    missionsTerminees: n(j?.missions_terminees),
    depensesUsd: n(j?.depenses?.USD),
    depensesCdf: n(j?.depenses?.CDF),
    entreprise: String(j?.entreprise?.nom || ''),
  }
}
