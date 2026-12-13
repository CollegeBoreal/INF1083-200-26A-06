import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { RapportMoisService } from '../../shared/rapport-mois.service'
import { decalerMois, milieuDuMois, moisCourant, RapportMois } from '../../shared/rapport-mois'
import { formatDate, formatNombre, montantDevise } from '../../shared/formats'

// Rapport du mois (0073) : missions publiées, candidatures reçues, missions terminées, dépenses (USD et CDF)
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'RapportMois',
  templateUrl: './rapport-mois.component.html',
})
export class RapportMoisComponent implements OnInit {
  mois = moisCourant()
  r: RapportMois | null = null
  chargement = true
  erreur = ''

  constructor(public l: LangueService, public cs: CompteService, private rs: RapportMoisService, private zone: NgZone) {}

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    this.chargement = true
    this.erreur = ''
    try {
      const r = await this.rs.rapport(this.mois)
      this.zone.run(() => (this.r = r))
    } catch (e: any) {
      this.zone.run(() => {
        this.r = null
        this.erreur = e?.detail || this.l.t('compte.erreur.reseau')
      })
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  changerMois(pas: number): void {
    if (pas > 0 && !this.peutAvancer) return
    this.mois = decalerMois(this.mois, pas)
    this.charger()
  }

  get peutAvancer(): boolean {
    return this.mois < moisCourant()
  }

  get titreMois(): string {
    return formatDate(milieuDuMois(this.mois), this.l.base, 'moisLongAn')
  }

  nombre(n: number): string {
    return formatNombre(n, this.l.base)
  }

  depense(n: number, devise: 'USD' | 'CDF'): string {
    return montantDevise(n, devise, this.l.base)
  }
}
