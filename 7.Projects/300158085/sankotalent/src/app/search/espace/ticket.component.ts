import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { LangueService } from '../../shared/langue.service'
import { EspaceService, MessageTicket, Ticket } from '../../shared/espace.service'
import { apparaitre, pulser } from '../../shared/animations'
import { formatDateHeure } from '../../shared/formats'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'TicketDetail',
  templateUrl: './ticket.component.html',
})
export class TicketComponent implements OnInit {
  apparaitre = apparaitre
  id = ''
  ticket: Ticket = null
  messages: MessageTicket[] = []
  reponse = ''
  erreur = ''
  envoi = false
  etoiles = [1, 2, 3, 4, 5]

  constructor(public l: LangueService, private es: EspaceService, route: ActivatedRoute, private zone: NgZone) {
    this.id = route.snapshot.params['id']
  }

  ngOnInit(): void {
    this.charger()
  }

  async charger(): Promise<void> {
    try {
      const [t, m] = await Promise.all([this.es.ticket(this.id), this.es.messages(this.id)])
      this.zone.run(() => {
        this.ticket = t
        this.messages = m
      })
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    }
  }

  get ouvert(): boolean {
    return !!this.ticket && this.ticket.statut !== 'ferme'
  }

  echeance(): string {
    return formatDateHeure(new Date(this.ticket.echeance), this.l.base, 'court')
  }

  quand(m: MessageTicket): string {
    return this.l.ilYa(Date.parse(m.date))
  }

  async envoyer(args: any): Promise<void> {
    pulser(args.object)
    if (!this.reponse.trim() || this.envoi) return
    this.envoi = true
    try {
      await this.es.repondre(this.id, this.reponse)
      this.zone.run(() => (this.reponse = ''))
      await this.charger()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.inconnue')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }

  // Seul le demandeur ferme un ticket résolu, en notant le service
  async noter(args: any, note: number): Promise<void> {
    pulser(args.object)
    try {
      await this.es.fermerTicket(this.id, note)
      await this.charger()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.inconnue')))
    }
  }
}
