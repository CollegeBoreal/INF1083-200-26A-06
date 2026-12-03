import { Component, NgZone, OnInit } from '@angular/core'
import { Dialogs, Utils } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { EspaceService, Badge } from '../../shared/espace.service'
import { apparaitre, pulser, zoomer } from '../../shared/animations'

const COULEURS: Record<string, string> = { niveau: '#22E39A', mission: '#FBBF24', formation: '#A78BFA', verification: '#22D3EE' }

@Component({
  standalone: false,
  selector: 'Badges',
  templateUrl: './badges.component.html',
})
export class BadgesComponent implements OnInit {
  apparaitre = apparaitre
  zoomer = zoomer
  liste: Badge[] = []
  chargement = true
  erreur = ''

  constructor(public l: LangueService, private es: EspaceService, private zone: NgZone) {}

  async ngOnInit(): Promise<void> {
    try {
      const liste = await this.es.badges()
      this.zone.run(() => (this.liste = liste))
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  couleur(b: Badge): string {
    return COULEURS[b.famille] || '#22E39A'
  }

  date(b: Badge): string {
    return new Date(b.date).toLocaleDateString(this.l.base === 'fr' ? 'fr-CA' : 'en-CA')
  }

  code(b: Badge): string {
    return b.jeton.slice(0, 12).toUpperCase()
  }

  // Interroge le serveur comme le ferait un employeur, puis copie le code de vérification
  async verifier(args: any, b: Badge): Promise<void> {
    pulser(args.object)
    try {
      const r = await this.es.verifierBadge(b.jeton)
      Utils.copyToClipboard(b.jeton)
      await Dialogs.alert({
        title: r?.authentique ? this.l.t('badges.authentique') : this.l.t('badges.inconnu'),
        message: r?.authentique
          ? this.l
              .t('badges.preuve')
              .replace('{b}', this.l.base === 'fr' ? r.badge_fr : r.badge_en)
              .replace('{t}', r.titulaire)
              .replace('{d}', r.obtenu_le)
          : '',
        okButtonText: 'OK',
      })
    } catch {
      await Dialogs.alert({ title: this.l.t('compte.erreur.reseau'), okButtonText: 'OK' })
    }
  }
}
