import { Component, NgZone, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { Recu, RecusService } from '../../shared/recus.service'
import { apparaitre } from '../../shared/animations'

// Liste de mes reçus normalisés
@Component({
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

  date(r: Recu): string {
    return new Date(r.date).toLocaleDateString(this.l.base === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short', year: 'numeric' })
  }
}
