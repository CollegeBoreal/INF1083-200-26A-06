import { ChangeDetectionStrategy, Component } from '@angular/core'
import { ApplicationSettings } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { apparaitre, pulser } from '../../shared/animations'
import {
  EVENEMENTS_WHATSAPP,
  EvenementWhatsApp,
  ReglagesWhatsApp,
  apercus,
  lireReglages,
  normaliserNumero,
  numeroMasque,
  numeroValide,
} from '../../shared/whatsapp'

const CLE = 'whatsapp.reglages'

// Notifications WhatsApp — SIMULATION : aucun message n'est envoyé (voir shared/whatsapp.ts)
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'WhatsApp',
  templateUrl: './whatsapp.component.html',
})
export class WhatsAppComponent {
  apparaitre = apparaitre
  evenements = EVENEMENTS_WHATSAPP
  reglages: ReglagesWhatsApp = lireReglages(ApplicationSettings.getString(CLE, ''))
  saisie = this.reglages.numero
  erreur = ''
  info = ''

  constructor(public l: LangueService) {}

  get apercus() {
    return apercus(this.reglages, this.l.base === 'en' ? 'en' : 'fr')
  }

  get masque(): string {
    return numeroMasque(this.reglages.numero)
  }

  basculerConsentement(args: any): void {
    pulser(args.object)
    this.erreur = ''
    this.info = ''
    if (!this.reglages.consentement && !numeroValide(this.saisie)) {
      this.erreur = this.l.t('wa.erreur.numero')
      return
    }
    this.reglages = { ...this.reglages, consentement: !this.reglages.consentement, numero: normaliserNumero(this.saisie) }
    this.enregistrer()
    this.info = this.l.t(this.reglages.consentement ? 'wa.active' : 'wa.desactive')
  }

  enregistrerNumero(args: any): void {
    pulser(args.object)
    this.erreur = ''
    if (!numeroValide(this.saisie)) {
      this.erreur = this.l.t('wa.erreur.numero')
      return
    }
    this.reglages = { ...this.reglages, numero: normaliserNumero(this.saisie) }
    this.saisie = this.reglages.numero
    this.enregistrer()
    this.info = this.l.t('wa.numeroEnregistre')
  }

  basculer(args: any, e: EvenementWhatsApp): void {
    pulser(args.object)
    const liste = this.reglages.evenements.includes(e) ? this.reglages.evenements.filter((x) => x !== e) : [...this.reglages.evenements, e]
    this.reglages = { ...this.reglages, evenements: liste }
    this.enregistrer()
  }

  actif(e: EvenementWhatsApp): boolean {
    return this.reglages.evenements.includes(e)
  }

  private enregistrer(): void {
    ApplicationSettings.setString(CLE, JSON.stringify(this.reglages))
  }
}
