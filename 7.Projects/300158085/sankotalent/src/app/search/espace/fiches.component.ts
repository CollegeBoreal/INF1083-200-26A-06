import { URL_VERIFICATION } from '../../shared/recus.service'
import { Component, NgZone, OnInit } from '@angular/core'
import { Dialogs, ImageSource } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { FichePaie, PaiementsService } from '../../shared/paiements.service'
import { apparaitre, pulser, zoomer } from '../../shared/animations'

// Fiches de paie : émises automatiquement à chaque versement approuvé (quatre yeux),
// impossibles à modifier, et vérifiables par code QR sans dévoiler les montants.
@Component({
  standalone: false,
  selector: 'Fiches',
  templateUrl: './fiches.component.html',
})
export class FichesComponent implements OnInit {
  apparaitre = apparaitre
  zoomer = zoomer
  liste: FichePaie[] = []
  ouverte = ''
  qr: ImageSource = null
  chargement = true
  erreur = ''

  constructor(public l: LangueService, private ps: PaiementsService, private zone: NgZone) {}

  async ngOnInit(): Promise<void> {
    try {
      const liste = await this.ps.fiches()
      this.zone.run(() => (this.liste = liste))
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  get totalNet(): string {
    return this.liste.reduce((s, f) => s + f.net, 0).toFixed(2)
  }

  montant(n: number, f: FichePaie): string {
    return `${n.toFixed(2)} ${f.devise}`
  }

  date(f: FichePaie): string {
    return new Date(f.date).toLocaleDateString(this.l.base === 'fr' ? 'fr-CA' : 'en-CA', { dateStyle: 'long' } as any)
  }

  // Ouvre la fiche et dessine son code QR de vérification
  basculer(args: any, f: FichePaie): void {
    pulser(args.object)
    if (this.ouverte === f.id) {
      this.ouverte = ''
      return
    }
    this.ouverte = f.id
    this.qr = this.ps.qr(`${URL_VERIFICATION}/paie/${f.jeton}`)
  }

  async verifier(args: any, f: FichePaie): Promise<void> {
    pulser(args.object)
    try {
      const r = await this.ps.verifierFiche(f.jeton)
      await Dialogs.alert({
        title: r?.authentique ? this.l.t('fiches.authentique') : this.l.t('fiches.inconnue'),
        message: r?.authentique ? this.l.t('fiches.preuve').replace('{n}', r.document).replace('{d}', r.emis_le) : '',
        okButtonText: 'OK',
      })
    } catch {
      await Dialogs.alert({ title: this.l.t('compte.erreur.reseau'), okButtonText: 'OK' })
    }
  }
}
