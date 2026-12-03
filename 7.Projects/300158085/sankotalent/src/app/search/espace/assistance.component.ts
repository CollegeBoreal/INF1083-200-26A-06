import { Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { Page } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CATEGORIES_TICKET, EspaceService, Ticket } from '../../shared/espace.service'
import { apparaitre, pulser } from '../../shared/animations'

@Component({
  standalone: false,
  selector: 'Assistance',
  templateUrl: './assistance.component.html',
})
export class AssistanceComponent implements OnInit {
  apparaitre = apparaitre
  categories = CATEGORIES_TICKET
  liste: Ticket[] = []
  chargement = true
  erreur = ''
  nouveau = false
  sujet = ''
  categorie = 'compte'
  message = ''
  envoi = false

  constructor(
    public l: LangueService,
    private es: EspaceService,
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
      const liste = await this.es.tickets()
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

  choisir(args: any, c: string): void {
    pulser(args.object)
    this.categorie = c
  }

  // Délai de première réponse promis selon la gravité fixée par le serveur
  delai(t: Ticket): string {
    return this.l.t('ticket.delai.' + t.gravite)
  }

  async envoyer(args: any): Promise<void> {
    pulser(args.object)
    this.erreur = ''
    if (this.sujet.trim().length < 3 || !this.message.trim()) {
      this.erreur = this.l.t('ticket.erreur.champs')
      return
    }
    this.envoi = true
    try {
      const id = await this.es.ouvrirTicket(this.sujet, this.categorie, this.message)
      this.zone.run(() => {
        this.sujet = ''
        this.message = ''
        this.nouveau = false
      })
      this.zone.run(() => this.router.navigate(['../ticket', id], { relativeTo: this.route }))
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.inconnue')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }
}
