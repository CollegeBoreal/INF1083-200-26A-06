import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { Page } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { GRAVITES, Incident, IncidentsService, TYPES_INCIDENT } from '../../shared/incidents.service'
import { apparaitre, pulser } from '../../shared/animations'

// Espace Incidents : déclarer et suivre
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Incidents',
  templateUrl: './incidents.component.html',
})
export class IncidentsComponent implements OnInit {
  apparaitre = apparaitre
  types = TYPES_INCIDENT
  gravites = GRAVITES
  liste: Incident[] = []
  chargement = true
  erreur = ''
  nouveau = false
  envoi = false

  type = 'paiement_non_recu'
  gravite = 'normale'
  titre = ''
  description = ''
  reference = ''
  quand = 0 // 0 : maintenant, 1 : aujourd'hui plus tôt, 2 : hier, 3 : cette semaine

  constructor(
    public l: LangueService,
    private is: IncidentsService,
    private router: RouterExtensions,
    private route: ActivatedRoute,
    private zone: NgZone,
    page: Page,
  ) {
    page.on('navigatedTo', () => {
      if (!this.chargement) this.charger()
    })
  }

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const liste = await this.is.incidents()
      this.zone.run(() => {
        this.liste = liste
        this.nouveau = this.nouveau || !liste.length
      })
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  // Sécurité et fraude passent automatiquement en critique côté serveur
  get graviteForcee(): boolean {
    return this.type === 'securite_compte' || this.type === 'fraude'
  }

  choisirType(args: any, t: string): void {
    pulser(args.object)
    this.type = t
  }

  choisirGravite(args: any, g: string): void {
    pulser(args.object)
    this.gravite = g
  }

  choisirQuand(args: any, q: number): void {
    pulser(args.object)
    this.quand = q
  }

  delai(i: Incident): string {
    return this.l.t('ticket.delai.' + i.gravite)
  }

  async declarer(args: any): Promise<void> {
    pulser(args.object)
    this.erreur = ''
    if (this.titre.trim().length < 3 || this.description.trim().length < 10) {
      this.erreur = this.l.t('incident.erreur.champs')
      return
    }
    const heures = [0, 3, 24, 72][this.quand]
    this.envoi = true
    try {
      const id = await this.is.declarer({
        type: this.type,
        gravite: this.gravite,
        titre: this.titre,
        description: this.description,
        reference: this.reference,
        survenuLe: new Date(Date.now() - heures * 3600 * 1000),
      })
      this.zone.run(() => {
        this.titre = ''
        this.description = ''
        this.reference = ''
        this.nouveau = false
        this.router.navigate(['../incident', id], { relativeTo: this.route })
      })
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.inconnue')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }
}
