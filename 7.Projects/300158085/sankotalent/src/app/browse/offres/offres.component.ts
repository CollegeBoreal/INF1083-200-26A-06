import { ChangeDetectionStrategy, Component, NgZone, NO_ERRORS_SCHEMA, OnInit } from '@angular/core'
import { NativeScriptCommonModule, RouterExtensions } from '@nativescript/angular'
import { LangueService } from '../../shared/langue.service'
import { NavigationService } from '../../shared/navigation.service'
import { FormationsService } from '../../shared/formations.service'
import { CodePerso, Offre, OffresService } from '../../shared/offres.service'
import { apparaitre, pulser } from '../../shared/animations'

// Offres en cours : promotions lancées par l'équipe ou par le moteur automatique, et codes personnels.
// Composant autonome : ouvert depuis l'accueil (bandeau) et depuis Mon espace.
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
  imports: [NativeScriptCommonModule],
  schemas: [NO_ERRORS_SCHEMA],
  selector: 'Offres',
  templateUrl: './offres.component.html',
})
export class OffresComponent implements OnInit {
  apparaitre = apparaitre
  chargement = true

  constructor(
    public l: LangueService,
    public os: OffresService,
    private fs: FormationsService,
    private nav: NavigationService,
    private router: RouterExtensions,
    private zone: NgZone,
  ) {}

  async ngOnInit(): Promise<void> {
    await this.os.actualiser(true)
    this.zone.run(() => (this.chargement = false))
  }

  // Temps restant lisible : « 3 jours », « 5 h »
  restant(fin: string): string {
    const ms = new Date(fin).getTime() - Date.now()
    const h = Math.max(0, Math.floor(ms / 3600000))
    return h >= 48 ? this.l.t('offres.jours').replace('{n}', '' + Math.floor(h / 24)) : this.l.t('offres.heures').replace('{n}', '' + Math.max(1, h))
  }

  ouvrir(args: any, o: Offre | CodePerso): void {
    pulser(args.object)
    if (o.cible === 'abonnement') {
      this.nav.onglet = 3
      setTimeout(() => this.router.navigate([{ outlets: { searchTab: ['search', 'abonnement'] } }]), 250)
      return
    }
    const code = (o as Offre).formation
    const f = code ? this.fs.getFormations().find((x) => (x.code || '').toUpperCase() === code.toUpperCase()) : null
    this.nav.onglet = 2
    if (f) setTimeout(() => this.router.navigate([{ outlets: { formationsTab: ['formations', 'formation', f.id] } }]), 250)
  }
}
