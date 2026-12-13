import { ChangeDetectionStrategy, Component } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { Page, View } from '@nativescript/core'
import { DataService, DataItem } from '../shared/data.service'
import { LangueService } from '../shared/langue.service'
import { apparaitre, pulser } from '../shared/animations'
import { NavigationService } from '../shared/navigation.service'
import { categorieDe, categorieParCle } from '../shared/categories'
import { EconomieService } from '../shared/economie.service'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Home',
  templateUrl: './home.component.html',
})
export class HomeComponent {
  apparaitre = apparaitre

  constructor(public data: DataService, public l: LangueService, public nav: NavigationService, public eco: EconomieService, page: Page,
    private router: RouterExtensions, private route: ActivatedRoute) {
    page.actionBarHidden = true
  }

  // Lu directement dans le service : la liste se met à jour après une actualisation.
  // Si une catégorie a été choisie sur l'Accueil, seuls ses talents sont affichés.
  get items(): Array<DataItem> {
    const tous = this.data.getItems()
    return this.nav.filtre ? tous.filter((t) => categorieDe(t) === this.nav.filtre) : tous
  }

  // Nom de la catégorie active, dans la langue choisie
  get categorieActive() {
    return this.nav.filtre ? categorieParCle(this.nav.filtre) : null
  }

  get nomFiltre(): string {
    const categorie = this.nav.filtre ? categorieParCle(this.nav.filtre) : null
    return categorie ? this.l.tr(categorie.nom) : ''
  }

  retirerFiltre(args: any): void {
    pulser(args.object)
    this.nav.filtre = null
  }

  // Texte sous le titre : date de mise à jour ou état de la liste
  get etat(): string {
    // Liste intégrée = profils fictifs : marquée « démonstration » (décision de Kevin du 13 déc.), en ligne ou non
    if (this.data.derniereMiseAJour === null) {
      return this.data.horsLigne ? `${this.l.t('talents.horsLigneCourt')} · ${this.l.t('talents.integree')}` : this.l.t('talents.integree')
    }
    const texte = `${this.l.t('talents.maj')} ${this.l.ilYa(this.data.derniereMiseAJour)}`
    return this.data.horsLigne ? `${this.l.t('talents.horsLigne')} · ${texte}` : texte
  }

  // Profil du serveur : fiche complète (pro_profile) dans Mon profil ; profil de démonstration : fiche intégrée
  ouvrir(args: any, item: DataItem): void {
    pulser(args.object)
    if (item.uuid) {
      this.nav.onglet = 3
      setTimeout(() => this.router.navigate([{ outlets: { searchTab: ['search', 'profil-pro', item.uuid] } }]), 250)
    } else {
      this.router.navigate(['../item', item.id], { relativeTo: this.route })
    }
  }

  // Badges valides d'un profil du serveur, dans la langue choisie (deux au plus sur la carte)
  badges(item: DataItem): string {
    const b = item.badges || []
    if (!b.length) return ''
    const noms = b.slice(0, 2).map((x) => this.l.tr(x)).join(' · ')
    return b.length > 2 ? `${noms} +${b.length - 2}` : noms
  }

  initiales(nom: string): string {
    return nom
      .split(' ')
      .map((mot) => mot.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase()
  }

  changerLangue(args: any): void {
    pulser(args.object)
    this.l.basculer()
  }

  // Bouton d'actualisation : l'icône tourne pendant le téléchargement
  async actualiser(args: any): Promise<void> {
    const icone = args.object as View
    icone.rotate = 0
    icone.animate({ rotate: 360, duration: 700 }).catch(() => {})
    await this.data.actualiser()
  }
}
