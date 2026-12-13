import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { FacturesService } from '../../shared/factures.service'
import { Facture, montantFacture, statutFacture } from '../../shared/factures'
import { apparaitre } from '../../shared/animations'
import { formatDate } from '../../shared/formats'

// Factures des missions de mon entreprise (0069), de la plus récente à la plus ancienne
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Factures',
  templateUrl: './factures.component.html',
})
export class FacturesComponent implements OnInit {
  apparaitre = apparaitre
  liste: Facture[] = []
  chargement = true
  erreur = ''

  constructor(public l: LangueService, private fs: FacturesService, private zone: NgZone) {}

  async ngOnInit(): Promise<void> {
    try {
      const liste = await this.fs.mesFactures()
      this.zone.run(() => (this.liste = liste))
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  date(f: Facture): string {
    return formatDate(new Date(f.emiseLe), this.l.base, 'court')
  }

  montant(f: Facture): string {
    return montantFacture(f.ttc, f.devise, this.l.base)
  }

  statut(f: Facture): string {
    return statutFacture(f)
  }
}
