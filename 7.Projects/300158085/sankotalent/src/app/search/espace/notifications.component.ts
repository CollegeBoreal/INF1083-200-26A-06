import { demandeDuLien } from '../../shared/demandes-service'
import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { EspaceService, Notification } from '../../shared/espace.service'
import { apparaitre } from '../../shared/animations'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { ExamensService } from '../../shared/examens.service'

const ICONES: Record<string, string> = {
  candidature: '',
  resultat: '',
  paiement: '',
  badge: '',
  ticket: '',
  entretien: '',
  avis: '',
  accord: '',
  entreprise: '',
  niveau_suivant: '',
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Notifications',
  templateUrl: './notifications.component.html',
})
export class NotificationsComponent implements OnInit {
  demandeDuLien = demandeDuLien
  apparaitre = apparaitre
  liste: Notification[] = []
  chargement = true
  erreur = ''
  langue: string | null = null
  langues = [null, 'ln', 'sw', 'kg', 'lua']
  enFrancais = new Set<number>()

  constructor(
    public l: LangueService,
    private es: EspaceService,
    private zone: NgZone,
    private ex: ExamensService,
    private router: RouterExtensions,
    private route: ActivatedRoute,
  ) {}

  // Liens que l'écran sait ouvrir : 'examens/<numéro public>' (notification « niveau suivant ») et
  // 'messages/<uuid de la mission>' (messagerie de mission, 0054)
  ouvrable(n: Notification): boolean {
    return /^examens(\/|$)/.test(n.lien || '') || !!this.missionDe(n) || !!demandeDuLien(n.lien) || this.equipeDe(n) || !!this.ecranDe(n)
  }

  // Lien simple vers un écran de l'app (liens envoyés par le serveur) : même nom, ou nom du serveur → écran de l'app.
  // « missions » : rapport d'intervention reçu par l'entreprise (0073) ; « profil » : certification non approuvée
  // (0071) ; « garde » : urgence de la liste de garde. Les liens sans écran dans l'app (avis, entreprises-a-verifier)
  // restent sans bouton.
  ecranDe(n: Notification): string | null {
    const l = (n.lien || '').replace(/^\//, '')
    return NotificationsComponent.ECRANS[l] || null
  }

  static readonly ECRANS: Record<string, string> = {
    badges: 'badges', factures: 'factures', abonnement: 'abonnement', accords: 'accords', bourses: 'bourses',
    documents: 'documents', fiches: 'fiches', 'mon-stage': 'mon-stage', 'mon-travail': 'mon-travail', offres: 'offres',
    'offres-entreprise': 'offres-entreprise', opportunites: 'opportunites', progression: 'progression',
    missions: 'demandes', profil: 'profil-pro', garde: 'mon-travail',
  }

  // Libellé du bouton : propre à l'écran quand il existe, sinon « Ouvrir »
  libelleEcran(ecran: string): string {
    return ['badges', 'factures', 'demandes'].includes(ecran) ? 'notif.ouvrir.' + ecran : 'notif.ouvrirEcran'
  }

  // Invitation à rejoindre une entreprise, ou réponse à une invitation (0059) : '/espace/entreprise'
  equipeDe(n: Notification): boolean {
    return /^\/?espace\/entreprise$/.test(n.lien || '')
  }

  missionDe(n: Notification): string | null {
    const m = /^messages\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.exec(n.lien || '')
    return m ? m[1].toLowerCase() : null
  }

  // Ouvre la liste des examens ; si le numéro correspond à un examen, son niveau est présélectionné
  async ouvrir(n: Notification): Promise<void> {
    if (!this.ouvrable(n)) return
    const ecran = this.ecranDe(n)
    if (ecran) {
      this.zone.run(() => this.router.navigate(['../' + ecran], { relativeTo: this.route }))
      return
    }
    if (this.equipeDe(n)) {
      this.zone.run(() => this.router.navigate(['../equipe'], { relativeTo: this.route }))
      return
    }
    const demande = demandeDuLien(n.lien)
    if (demande) {
      this.zone.run(() => this.router.navigate(['../demande-service', demande], { relativeTo: this.route }))
      return
    }
    const mission = this.missionDe(n)
    if (mission) {
      this.zone.run(() => this.router.navigate(['../messages', mission], { relativeTo: this.route }))
      return
    }
    const numero = (n.lien || '').split('/')[1] || ''
    let niveau: string | undefined
    if (numero) {
      try {
        niveau = (await this.ex.examens()).find((e) => e.publicId === numero)?.niveau
      } catch {
        // Sans réseau, la liste s'ouvre simplement sans filtre
      }
    }
    this.zone.run(() =>
      this.router.navigate(['../examens'], { relativeTo: this.route, ...(niveau ? { queryParams: { niveau } } : {}) }),
    )
  }

  async ngOnInit(): Promise<void> {
    try {
      const [liste, langue] = await Promise.all([this.es.notifications(), this.es.langueNotifications().catch(() => null)])
      this.zone.run(() => {
        this.liste = liste
        this.langue = langue
      })
      // Ouvrir la liste vaut lecture : le compteur de Mon profil repasse à zéro
      if (liste.some((n) => !n.lue)) await this.es.toutMarquerLu()
    } catch {
      this.zone.run(() => (this.erreur = this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  async choisirLangue(code: string | null): Promise<void> {
    const avant = this.langue
    this.langue = code
    try {
      await this.es.choisirLangueNotifications(code)
    } catch {
      this.zone.run(() => {
        this.langue = avant
        this.erreur = this.l.t('compte.erreur.reseau')
      })
    }
  }

  nomLangue(code: string | null): string {
    return code ? this.l.t('notif.langue.' + code) : this.l.t('notif.langue.app')
  }

  // Titre et corps affichés : la traduction relue si elle existe, sinon le texte de l'application
  titre(n: Notification): string {
    return n.titreLocal && !this.enFrancais.has(n.id) ? n.titreLocal : this.l.tr(n.titre)
  }

  corps(n: Notification): string {
    return n.titreLocal && !this.enFrancais.has(n.id) ? n.corpsLocal || '' : this.l.tr(n.corps)
  }

  basculer(n: Notification): void {
    if (this.enFrancais.has(n.id)) this.enFrancais.delete(n.id)
    else this.enFrancais.add(n.id)
  }

  icone(n: Notification): string {
    const cle = Object.keys(ICONES).find((k) => n.type.includes(k))
    return cle ? ICONES[cle] : ''
  }

  quand(n: Notification): string {
    return this.l.ilYa(Date.parse(n.date))
  }
}
