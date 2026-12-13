import { ChangeDetectionStrategy, Component, NgZone, OnInit } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { Page } from '@nativescript/core'
import { LangueService } from '../../shared/langue.service'
import { CompteService } from '../../shared/compte.service'
import { apparaitre } from '../../shared/animations'

// Liste des laboratoires pratiques (migration 0021) avec mon meilleur résultat
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Laboratoires',
  templateUrl: './laboratoires.component.html',
})
export class LaboratoiresComponent implements OnInit {
  apparaitre = apparaitre
  labos: any[] = []
  chargement = true
  erreur = ''

  constructor(public l: LangueService, private cs: CompteService, private zone: NgZone, private router: RouterExtensions, private route: ActivatedRoute, private page: Page) {}

  ngOnInit(): void {
    // Rechargé à chaque retour sur l'écran (après un laboratoire)
    this.page.on('navigatedTo', () => this.charger())
  }


  async charger(): Promise<void> {
    try {
      const r = await this.cs.rpc('my_labs')
      this.zone.run(() => {
        this.labos = r || []
        this.erreur = ''
      })
    } catch (e: any) {
      this.zone.run(() => (this.erreur = e?.detail || this.l.t('compte.erreur.reseau')))
    } finally {
      this.zone.run(() => (this.chargement = false))
    }
  }

  ouvrir(lab: any): void {
    this.router.navigate(['../labo', lab.id], { relativeTo: this.route })
  }
}
