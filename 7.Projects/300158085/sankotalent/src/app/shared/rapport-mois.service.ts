import { Injectable } from '@angular/core'
import { CompteService } from './compte.service'
import { lireRapport, RapportMois } from './rapport-mois'

// Rapport du mois (contrat serveur 0073) : l'administration lit le total de la plateforme, une entreprise le sien
@Injectable({ providedIn: 'root' })
export class RapportMoisService {
  constructor(private cs: CompteService) {}

  async rapport(mois: string): Promise<RapportMois> {
    const p_mois = mois + '-01'
    const j = this.cs.estAdmin ? await this.cs.rpc('admin_monthly_report', { p_mois }) : await this.cs.rpc('company_monthly_report', { p_mois, p_company: null })
    return lireRapport(j)
  }
}
