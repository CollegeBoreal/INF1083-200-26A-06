import { Injectable } from '@angular/core'
import { CompteService } from './compte.service'
import { Facture, lireFacture } from './factures'

// Factures de mon entreprise (contrat serveur 0069) : le serveur ne renvoie que celles des entreprises
// dont je suis membre ; la facture elle-même est créée par le serveur quand le dernier jalon est validé.
@Injectable({ providedIn: 'root' })
export class FacturesService {
  constructor(private cs: CompteService) {}

  async mesFactures(): Promise<Facture[]> {
    const l = await this.cs.rpc('my_invoices')
    return (Array.isArray(l) ? l : []).map(lireFacture)
  }

  async facture(numero: string): Promise<Facture> {
    return lireFacture(await this.cs.rpc('invoice_detail', { p_numero: numero }))
  }

  demanderAnnulation(numero: string, raison: string): Promise<void> {
    return this.cs.rpc('request_invoice_cancellation', { p_numero: numero, p_raison: raison.trim() })
  }
}
