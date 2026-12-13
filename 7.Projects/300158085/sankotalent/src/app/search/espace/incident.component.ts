import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { Dialogs } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { EtapeIncident, Incident, IncidentsService } from '../../shared/incidents.service'
import { apparaitre, pulser } from '../../shared/animations'
import { formatDateHeure } from '../../shared/formats'

const ORDRE = ['declare', 'pris_en_charge', 'en_enquete', 'resolu', 'ferme']

// Suivi d'un incident : frise des étapes, échanges, réouverture, fermeture
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'IncidentDetail',
  templateUrl: './incident.component.html',
})
export class IncidentComponent implements OnInit {
  apparaitre = apparaitre
  ordre = ORDRE
  id = ''
  incident: Incident = null
  etapes: EtapeIncident[] = []
  message = ''
  erreur = ''
  envoi = false
  etoiles = [1, 2, 3, 4, 5]

  constructor(public l: LangueService, private is: IncidentsService, route: ActivatedRoute, private zone: NgZone) {
    this.id = route.snapshot.params['id']
  }

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const [i, e] = await Promise.all([this.is.incident(this.id), this.is.etapes(this.id)])
      this.zone.run(() => {
        this.incident = i
        this.etapes = e
      })
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  // Étape atteinte dans la frise
  atteinte(s: string): boolean {
    return !!this.incident && ORDRE.indexOf(this.incident.statut) >= ORDRE.indexOf(s)
  }

  date(d: string): string {
    return formatDateHeure(new Date(d), this.l.base, 'court')
  }

  get ouvert(): boolean {
    return !!this.incident && this.incident.statut !== 'ferme'
  }

  async envoyer(args: any): Promise<void> {
    pulser(args.object)
    if (!this.message.trim() || this.envoi) return
    this.envoi = true
    try {
      await this.is.commenter(this.id, this.message)
      this.zone.run(() => (this.message = ''))
      await this.charger()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.inconnue')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  async rouvrir(args: any): Promise<void> {
    pulser(args.object)
    const r = await Dialogs.prompt({
      title: this.l.t('incident.rouvrir'),
      message: this.l.t('incident.rouvrir.texte'),
      okButtonText: this.l.t('incident.rouvrir'),
      cancelButtonText: this.l.t('examen.annuler'),
      defaultText: '',
    })
    if (!r.result || !r.text.trim()) return
    try {
      await this.is.rouvrir(this.id, r.text)
      await this.charger()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('incident.erreur.rouvrir')))
    }
  }

  async noter(args: any, note: number): Promise<void> {
    pulser(args.object)
    try {
      await this.is.fermer(this.id, note)
      await this.charger()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.inconnue')))
    }
  }
}
