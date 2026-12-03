import { Component, NgZone, OnInit } from '@angular/core'
import { LangueService } from '../../shared/langue.service'
import { EspaceService, Notification } from '../../shared/espace.service'
import { apparaitre } from '../../shared/animations'

const ICONES: Record<string, string> = {
  candidature: '',
  resultat: '',
  paiement: '',
  badge: '',
  ticket: '',
  entretien: '',
  avis: '',
  accord: '',
  entreprise: '',
}

@Component({
  standalone: false,
  selector: 'Notifications',
  templateUrl: './notifications.component.html',
})
export class NotificationsComponent implements OnInit {
  apparaitre = apparaitre
  liste: Notification[] = []
  chargement = true
  erreur = ''
  langue: string | null = null
  langues = [null, 'ln', 'sw', 'kg', 'lua']
  enFrancais = new Set<number>()

  constructor(public l: LangueService, private es: EspaceService, private zone: NgZone) {}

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
    return cle ? ICONES[cle] : ''
  }

  quand(n: Notification): string {
    return this.l.ilYa(Date.parse(n.date))
  }
}
