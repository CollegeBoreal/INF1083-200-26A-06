import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { Page } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CATEGORIES_TICKET, EspaceService, Ticket } from '../../shared/espace.service'
import { apparaitre, pulser } from '../../shared/animations'
import { AvisService, CATEGORIES_SUGGESTION, categorieNps, suggestionValide } from '../../shared/avis.service'

import { HorsLigneService, erreurTemporaire } from '../../shared/hors-ligne.service'
import { formatDateHeure } from '../../shared/formats'

const BROUILLON_TICKET = 'assistance.ticket'
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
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

  // Votre avis sur SankoTalent (section 43, migration 0051) : recommandation de 0 à 10 et boîte à suggestions
  notesNps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  categoriesSuggestion = CATEGORIES_SUGGESTION
  nps: { peut_repondre: boolean; prochaine_date: string | null } | null = null
  noteNps: number | null = null
  commentaireNps = ''
  categorieSuggestion = 'fonctionnalite'
  suggestion = ''
  suggestions: any[] = []
  infoAvis = ''
  infoBrouillon = ''
  erreurAvis = ''

  constructor(
    public l: LangueService,
    private es: EspaceService,
    private router: RouterExtensions,
    private route: ActivatedRoute,
    private zone: NgZone,
    page: Page,
    private avis: AvisService,
    private hl: HorsLigneService,
  ) {
    page.on('navigatedTo', () => {
      if (!this.chargement) this.charger()
    })
  }

  ngOnInit(): void {
    // Demande commencée sans réseau ou interrompue : on reprend le brouillon
    const b = this.hl.lireBrouillon<{ sujet: string; categorie: string; message: string }>(BROUILLON_TICKET)
    if (b?.valeur) {
      this.sujet = b.valeur.sujet || ''
      this.categorie = b.valeur.categorie || this.categorie
      this.message = b.valeur.message || ''
      this.nouveau = true
      this.infoBrouillon = this.l.t('hl.brouillonRepris').replace('{date}', formatDateHeure(new Date(b.date), this.l.base, 'court'))
    }
    this.charger()
  }

  // Appelé à chaque frappe : la demande en cours reste sur le téléphone
  garderTicket(): void {
    if (this.sujet || this.message) this.hl.garderBrouillon(BROUILLON_TICKET, { sujet: this.sujet, categorie: this.categorie, message: this.message })
    else this.hl.effacerBrouillon(BROUILLON_TICKET)
  }

  async charger(): Promise<void> {
    try {
      this.chargerAvis()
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

  async chargerAvis(): Promise<void> {
    const [nps, suggestions] = await Promise.all([this.avis.npsStatut().catch(() => null), this.avis.mesSuggestions()])
    this.zone.run(() => {
      this.nps = nps
      this.suggestions = suggestions || []
    })
  }

  classeNps(n: number): string {
    return categorieNps(n) || ''
  }

  async envoyerNps(args: any): Promise<void> {
    pulser(args.object)
    this.erreurAvis = ''
    if (this.noteNps === null) {
      this.erreurAvis = this.l.t('nps.choisir')
      return
    }
    try {
      await this.avis.donnerNps(this.noteNps, this.commentaireNps)
      this.zone.run(() => {
        this.infoAvis = this.l.t('nps.merci')
        this.noteNps = null
        this.commentaireNps = ''
      })
      await this.chargerAvis()
    } catch (e: any) {
      this.zone.run(() => (this.erreurAvis = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }

  async envoyerSuggestion(args: any): Promise<void> {
    pulser(args.object)
    this.erreurAvis = ''
    if (!suggestionValide(this.suggestion)) {
      this.erreurAvis = this.l.t('suggestion.longueur')
      return
    }
    // Hors ligne avant l'envoi : rien n'est parti, la suggestion attend dans la file (pas de doublon possible)
    if (!this.hl.enLigne) {
      this.hl.mettreEnFile('suggestion', 'suggestion-' + Date.now(), { categorie: this.categorieSuggestion, texte: this.suggestion })
      this.infoAvis = this.l.t('hl.suggestionEnFile')
      this.suggestion = ''
      return
    }
    try {
      await this.avis.suggerer(this.categorieSuggestion, this.suggestion)
      this.zone.run(() => {
        this.infoAvis = this.l.t('suggestion.merci')
        this.suggestion = ''
      })
      await this.chargerAvis()
    } catch (e: any) {
      this.zone.run(() => (this.erreurAvis = e?.detail || this.l.t('compte.erreur.reseau')))
    }
  }

  choisir(args: any, c: string): void {
    pulser(args.object)
    this.categorie = c
    this.garderTicket()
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
      this.hl.effacerBrouillon(BROUILLON_TICKET)
      this.zone.run(() => {
        this.infoBrouillon = ''
        this.sujet = ''
        this.message = ''
        this.nouveau = false
      })
      this.zone.run(() => this.router.navigate(['../ticket', id], { relativeTo: this.route }))
    } catch (e) {
      // Pas de file pour une demande : on ne sait pas si elle est partie. Le texte reste en brouillon.
      this.garderTicket()
      this.zone.run(() => (this.erreur = this.l.t(erreurTemporaire(e) || !this.hl.enLigne ? 'hl.brouillonGarde' : 'compte.erreur.inconnue')))
    } finally {
      this.zone.run(() => (this.envoi = false))
    }
  }
}
