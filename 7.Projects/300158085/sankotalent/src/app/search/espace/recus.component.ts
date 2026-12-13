import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { Recu, RecusService } from '../../shared/recus.service'
import { apparaitre } from '../../shared/animations'
import { formatDate, formatNombre } from '../../shared/formats'

// Liste de mes reçus normalisés
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Recus',
  templateUrl: './recus.component.html',
})
export class RecusComponent implements OnInit {
  apparaitre = apparaitre
  liste: Recu[] = []
  chargement = true
  erreur = ''

  constructor(public l: LangueService, private rs: RecusService, private zone: NgZone) {}

  async ngOnInit(): Promise<void> {
    try {
      const liste = await this.rs.recus()
      this.zone.run(() => (this.liste = liste))
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  // Montant ou nombre dans la langue de l'app (sans Intl sur iOS : voir shared/formats.ts)
  nombre(n: number, decimales = 2): string {
    return formatNombre(Number(n) || 0, this.l.base, decimales)
  }

  date(r: Recu): string {
    return formatDate(new Date(r.date), this.l.base, 'court')
  }
}
