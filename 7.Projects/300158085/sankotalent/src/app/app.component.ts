import { ChangeDetectionStrategy, Component, NgZone } from '@angular/core'
import { ApplicationSettings, CoreTypes, isAndroid, isIOS, TabView, View } from '@nativescript/core'
import { CLE_PRESENTATION, PAGES_PRESENTATION, pageSuivante } from './shared/presentation'
import { DataService } from './shared/data.service'
import { LangueService } from './shared/langue.service'
import { NavigationService } from './shared/navigation.service'
import { MaintenanceService } from './shared/maintenance.service'
import { EtatServiceService } from './shared/etat-service.service'
import { OffresService } from './shared/offres.service'
import { DELAI_ECONOMIE_MS, EconomieService } from './shared/economie.service'
import { HorsLigneService } from './shared/hors-ligne.service'
import { CompteService, ErreurCompte } from './shared/compte.service'
import { AvisService } from './shared/avis.service'
import { DECALAGE_KINSHASA, formatHeure } from './shared/formats'

// Icônes des onglets : Lucide (licence ISC, src/fonts/lucide.ttf), les mêmes sur iOS et Android.
// Ni SF Symbols (licence Apple) ni images 3D : un seul jeu d'icônes au trait fin (design system SankoTalent).
const ICONES: Record<string, string> = {
  accueil: '\ue0f5', // house
  talents: '\ue1a4', // users
  formations: '\ue234', // graduation-cap
  profil: '\ue461', // circle-user
}

declare const UIAccessibilityIsReduceMotionEnabled: () => boolean

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'ns-app',
  templateUrl: 'app.component.html',
})
export class AppComponent {
  ouverture = true
  // Présentation au premier lancement, après l'écran d'ouverture
  presentation = !ApplicationSettings.getBoolean(CLE_PRESENTATION, false)
  pagePresentation = 0
  pagesPresentation = PAGES_PRESENTATION

  constructor(
    public l: LangueService,
    public nav: NavigationService,
    public maintenance: MaintenanceService,
    private zone: NgZone,
    data: DataService,
    etat: EtatServiceService,
    offres: OffresService,
    economie: EconomieService,
    public hl: HorsLigneService,
    compte: CompteService,
    avis: AvisService,
  ) {
    // Erreurs non interceptées : remontée anonyme pour la qualité de service (QUALITE_DE_SERVICE.md)
    etat.brancher()
    offres.actualiser()
    // Récupère la dernière liste de talents au démarrage ; en mode économie, seulement si elle date de plus de 6 h
    if (!economie.actif || !data.derniereMiseAJour || Date.now() - data.derniereMiseAJour > DELAI_ECONOMIE_MS) data.actualiser()
    // File hors ligne : chaque type d'opération et la façon de l'envoyer, puis envoi de ce qui attend
    // Sans session, on garde l'opération (erreur temporaire) au lieu de la perdre
    hl.gerer('dossier', (d) => (compte.connecte ? compte.synchroniserDossier(d) : Promise.reject(new ErreurCompte('compte.erreur.session'))))
    hl.gerer('suggestion', (d) => avis.suggerer(d.categorie, d.texte))
    hl.synchroniser()
    maintenance.demarrer()
  }




























  icone(onglet: string): string {
    return 'font://' + ICONES[onglet]
  }

  // Les icônes des onglets sont dessinées avant que la feuille de style ne s'applique aux onglets :
  // on leur donne la police Lucide au chargement de la barre, puis on les redessine.
  iconesOnglets(args: any): void {
    const barre = args.object as TabView
    ;(barre as any)._iconsCache = {}
    for (const item of barre.items || []) {
      ;(item as any).iconFontFamily = 'lucide'
      item.style.fontSize = 24
      ;(item as any)._update?.()
      // Android : la taille 24 sert à dessiner l'icône, mais s'appliquait aussi au texte de l'onglet
      // (« Formations » coupé, « Mon profil » hors de l'écran). Texte remis à 12 sur la vue native seulement.
      if (isAndroid) (item as any).nativeViewProtected?.setTextSize(12)
    }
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

  suivantPresentation(): void {
    const p = pageSuivante(this.pagePresentation)
    if (p === null) return this.terminerPresentation()
    this.pagePresentation = p
  }

  terminerPresentation(): void {
    ApplicationSettings.setBoolean(CLE_PRESENTATION, true)
    this.presentation = false
  }

  // Écran de maintenance
  get messageMaintenance(): string {
    const m = this.l.base === 'fr' ? this.maintenance.messageFr : this.maintenance.messageEn
    return m || this.l.t('maintenance.texte')
  }

  get retourMaintenance(): string {
    if (!this.maintenance.retour) return ''
    const d = new Date(this.maintenance.retour)
    const kin = formatHeure(d, this.l.base, DECALAGE_KINSHASA)
    const ici = formatHeure(d, this.l.base)
    return this.l.t('maintenance.retour').replace('{k}', kin).replace('{l}', ici)
  }

  reessayer(): void {
    this.maintenance.verifier()
  }
}
