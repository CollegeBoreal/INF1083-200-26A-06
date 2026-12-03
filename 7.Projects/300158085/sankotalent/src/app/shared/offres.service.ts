import { Injectable } from '@angular/core'
import { CompteService } from './compte.service'
import { DELAI_ECONOMIE_MS, EconomieService } from './economie.service'

export interface Offre {
  id: string
  titreFr: string
  titreEn: string
  remise: number
  fin: string
  cible: 'formation' | 'abonnement' | 'tout'
  formation: string | null
  prix: number | null
  prixPromo: number | null
}

export interface CodePerso {
  code: string
  remise: number
  fin: string
  cible: string
}

// Offres en cours (migration 0010). L'onglet « Offres » n'apparaît que s'il y a quelque chose à montrer.
@Injectable({ providedIn: 'root' })
export class OffresService {
  offres: Offre[] = []
  codes: CodePerso[] = []
  private derniere = 0

  constructor(private cs: CompteService, private economie: EconomieService) {}

  get nombre(): number {
    return this.offres.length + this.codes.length
  }

  async actualiser(force = false): Promise<void> {
    if (!force && Date.now() - this.derniere < (this.economie.actif ? DELAI_ECONOMIE_MS : 5 * 60 * 1000)) return
    try {
      const r = await this.cs.rpcPublic('current_offers')
      this.offres = (r?.promotions || []).map((p: any) => ({
        id: p.id,
        titreFr: p.titre_fr,
        titreEn: p.titre_en,
        remise: p.remise,
        fin: p.fin,
        cible: p.cible,
        formation: p.formation,
        prix: p.prix == null ? null : Number(p.prix),
        prixPromo: p.prix_promo == null ? null : Number(p.prix_promo),
      }))
      this.codes = (r?.mes_codes || []).map((c: any) => ({ code: c.code, remise: c.remise, fin: c.fin, cible: c.cible }))
      this.derniere = Date.now()
    } catch {
      // Hors ligne ou migration 0010 pas encore installée : aucune offre affichée
      this.offres = []
      this.codes = []
    }
  }
}
