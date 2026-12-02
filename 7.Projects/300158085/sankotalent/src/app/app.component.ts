import { Component, NgZone } from '@angular/core'
import { CoreTypes, isIOS, View } from '@nativescript/core'
import { DataService } from './shared/data.service'
import { LangueService } from './shared/langue.service'
import { NavigationService } from './shared/navigation.service'
import { MaintenanceService } from './shared/maintenance.service'
import { EtatServiceService } from './shared/etat-service.service'
import { OffresService } from './shared/offres.service'
import { DELAI_ECONOMIE_MS, EconomieService } from './shared/economie.service'

// Symboles SF Symbols d'Apple, les mêmes que dans les applications de l'iPhone
const SF_SYMBOLS: Record<string, string> = {
  accueil: 'house.fill',
  talents: 'person.3.fill',
  formations: 'graduationcap.fill',
  profil: 'person.crop.circle.fill',
}

declare const UIAccessibilityIsReduceMotionEnabled: () => boolean

@Component({
  standalone: false,
  selector: 'ns-app',
  templateUrl: 'app.component.html',
})
export class AppComponent {
  ios = isIOS
  ouverture = true

  constructor(
    public l: LangueService,
    public nav: NavigationService,
    public maintenance: MaintenanceService,
    private zone: NgZone,
    data: DataService,
    etat: EtatServiceService,
    offres: OffresService,
    economie: EconomieService,
  ) {
    // Erreurs non interceptées : remontée anonyme pour la qualité de service (QUALITE_DE_SERVICE.md)
    etat.brancher()
    offres.actualiser()
    // Récupère la dernière liste de talents au démarrage ; en mode économie, seulement si elle date de plus de 6 h
    if (!economie.actif || !data.derniereMiseAJour || Date.now() - data.derniereMiseAJour > DELAI_ECONOMIE_MS) data.actualiser()
    maintenance.demarrer()
  }

  icone(onglet: string): string {
    return isIOS ? 'sys://' + SF_SYMBOLS[onglet] : 'res://onglet_' + onglet
  }

  // Garde l'onglet en mémoire quand l'utilisateur touche la barre d'onglets
  ongletChange(args: any): void {
    this.nav.onglet = args.newIndex
  }

  // Écran d'ouverture : le S chromé apparaît, l'okapi le traverse, le slogan monte, puis l'Accueil
  async animerOuverture(args: any): Promise<void> {
    const racine = args.object as View
    const s = racine.getViewById<View>('s')
    const okapi = racine.getViewById<View>('okapi')
    const slogan = racine.getViewById<View>('slogan')
    const sansMouvement = isIOS && typeof UIAccessibilityIsReduceMotionEnabled === 'function' && UIAccessibilityIsReduceMotionEnabled()
    try {
      if (!sansMouvement) {
        // État de départ posé dans le gabarit (opacité 0), pour qu'aucune image n'apparaisse avant l'animation
        // Laisser l'écran s'afficher et les images se décoder : sinon l'animation se joue hors de la vue
        // et on ne voit qu'un éclair. Durée totale : environ 3,3 s ; un toucher passe directement à l'Accueil.
        await this.pause(300)
        await s.animate({ opacity: 1, scale: { x: 1, y: 1 }, duration: 600, curve: CoreTypes.AnimationCurve.easeOut })
        await okapi.animate({ opacity: 1, translate: { x: 0, y: 0 }, duration: 900, curve: CoreTypes.AnimationCurve.easeOut })
        await slogan.animate({ opacity: 1, translate: { x: 0, y: 0 }, duration: 450, curve: CoreTypes.AnimationCurve.easeOut })
        await this.pause(800)
        await racine.animate({ opacity: 0, duration: 400 })
      } else {
        s.opacity = okapi.opacity = slogan.opacity = 1
        s.scaleX = s.scaleY = 1
        okapi.translateX = slogan.translateY = 0
        await this.pause(1500)
      }
    } catch {
      // Animation interrompue : on passe directement à l'Accueil
    }
    this.zone.run(() => (this.ouverture = false))
  }

  private pause(ms: number): Promise<void> {
    return new Promise((r) => setTimeout(r, this.ouverturePassee ? 0 : ms))
  }

  // Un toucher sur l'écran d'ouverture l'écourte
  private ouverturePassee = false
  passerOuverture(): void {
    this.ouverturePassee = true
    this.zone.run(() => (this.ouverture = false))
  }

  // Écran de maintenance
  get messageMaintenance(): string {
    const m = this.l.base === 'fr' ? this.maintenance.messageFr : this.maintenance.messageEn
    return m || this.l.t('maintenance.texte')
  }

  get retourMaintenance(): string {
    if (!this.maintenance.retour) return ''
    const d = new Date(this.maintenance.retour)
    const opts: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' }
    const loc = this.l.base === 'fr' ? 'fr-CA' : 'en-CA'
    const kin = d.toLocaleTimeString(loc, { ...opts, timeZone: 'Africa/Kinshasa' })
    const ici = d.toLocaleTimeString(loc, opts)
    return this.l.t('maintenance.retour').replace('{k}', kin).replace('{l}', ici)
  }

  reessayer(): void {
    this.maintenance.verifier()
  }
}
