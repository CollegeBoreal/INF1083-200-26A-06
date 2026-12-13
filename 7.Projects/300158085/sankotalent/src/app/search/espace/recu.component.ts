import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { Dialogs, ImageSource, Utils } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { Recu, RecusService } from '../../shared/recus.service'
import { pulser, zoomer } from '../../shared/animations'
import { formatDateHeure, formatNombre } from '../../shared/formats'

// Reçu normalisé : présentation inspirée de la facture normalisée de la RD Congo
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'RecuNormalise',
  templateUrl: './recu.component.html',
})
export class RecuComponent implements OnInit {
  zoomer = zoomer
  id = ''
  recu: Recu = null
  qr: ImageSource = null
  erreur = ''

  constructor(public l: LangueService, private rs: RecusService, route: ActivatedRoute, private zone: NgZone) {
    this.id = route.snapshot.params['id']
  }

  async ngOnInit(): Promise<void> {
    try {
      const r = await this.rs.recu(this.id)
      this.zone.run(() => {
        this.recu = r
        this.qr = r ? this.rs.qr(r) : null
      })
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  montant(n: number): string {
    return `${formatNombre(n, this.l.base, 2)} ${this.recu.devise}`
  }

  date(): string {
    return formatDateHeure(new Date(this.recu.date), this.l.base, 'long')
  }

  valeur(v: string): string {
    return v || this.l.t('recus.aCompleter')
  }

  async verifier(args: any): Promise<void> {
    pulser(args.object)
    try {
      const r = await this.rs.verifier(this.recu.jeton)
      Utils.copyToClipboard(this.recu.code)
      await Dialogs.alert({
        title: r?.authentique ? this.l.t('recus.authentique') : this.l.t('recus.inconnu'),
        message: r?.authentique
          ? this.l.t('recus.preuve').replace('{n}', r.recu).replace('{d}', r.emis_le).replace('{t}', `${r.total} ${r.devise}`).replace('{c}', r.code)
          : '',
        okButtonText: 'OK',
      })
    } catch {
      await Dialogs.alert({ title: this.l.t('compte.erreur.reseau'), okButtonText: 'OK' })
    }
  }
}
