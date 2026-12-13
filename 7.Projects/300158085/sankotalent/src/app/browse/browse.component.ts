import { ChangeDetectionStrategy, Component } from '@angular/core'
import { Page } from '@nativescript/core'
import { RouterExtensions } from '@nativescript/angular'
import { CompteService } from '../shared/compte.service'
import { DataService } from '../shared/data.service'
import { LangueService } from '../shared/langue.service'
import { NavigationService } from '../shared/navigation.service'
import { apparaitre, pulser, zoomer } from '../shared/animations'
import { CATEGORIES, categorieDe, iconeCategorie } from '../shared/categories'
import { OffresService } from '../shared/offres.service'
import { profilsDe } from '../shared/acces'

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  selector: 'Browse',
  templateUrl: './browse.component.html',
  styleUrls: ['./browse.component.css'],
})
export class BrowseComponent {
  apparaitre = apparaitre
  zoomer = zoomer
  // Catégories qui ont au moins un talent (toutes si la liste n'est pas encore chargée)
  get categories() {
    const pleines = CATEGORIES.filter((c) => this.compter(c.cle) > 0)
    return pleines.length ? pleines : CATEGORIES
  }
  floor = Math.floor
  iconeCategorie = iconeCategorie

  get rangeesCategories(): string {
    return Array(Math.ceil(this.categories.length / 2)).fill('auto').join(', ')
  }

  constructor(
    private _data: DataService,
    public l: LangueService,
    private nav: NavigationService,
    private cs: CompteService,
    private router: RouterExtensions,
    public offres: OffresService,
    page: Page,
  ) {
    page.actionBarHidden = true
    // Les offres se rechargent à chaque retour sur l'accueil (au plus toutes les 5 minutes)
    page.on('navigatedTo', () => this.offres.actualiser())
  }

  // Bandeau « Offres » : la plus forte remise en cours, ou le nombre de codes personnels
  get bandeauOffre(): string {
    const o = [...this.offres.offres].sort((a, b) => b.remise - a.remise)[0]
    if (o) return (this.l.base === 'fr' ? o.titreFr : o.titreEn) + (this.offres.nombre > 1 ? ' · +' + (this.offres.nombre - 1) : '')
    return this.l.t('offres.codes').replace('{n}', '' + this.offres.codes.length)
  }

  ouvrirOffres(args: any): void {
    pulser(args.object)
    this.router.navigate([{ outlets: { browseTab: ['browse', 'offres'] } }])
  }

  // Nombre de talents, recalculé après chaque actualisation de la liste en ligne
  get nombreTalents(): number {
    return this._data.getItems().length
  }

  changerLangue(args: any): void {
    pulser(args.object)
    this.l.basculer()
  }

  // Nombre de talents dans une catégorie
  compter(cle: string): number {
    return this._data.getItems().filter((t) => categorieDe(t) === cle).length
  }

  // Ouvre l'onglet Talents filtré sur la catégorie touchée
  ouvrirCategorie(args: any, cle: string): void {
    pulser(args.object)
    setTimeout(() => {
      this.nav.filtre = cle
      this.nav.onglet = 1
    }, 150)
  }

  // Ouvre un onglet depuis une carte de l'accueil (1 = Talents, 2 = Formations, 3 = Mon profil)
  ouvrirOnglet(args: any, onglet: number): void {
    pulser(args.object)
    setTimeout(() => {
      if (onglet === 1) this.nav.filtre = null
      this.nav.onglet = onglet
    }, 150)
  }

  // Raccourcis selon la personne (DESIGN.md, « Simplicité avant tout »). Un raccourci qui ouvre seulement un
  // onglet ferait doublon avec la barre du bas : il est retiré. Sans compte, il n'en reste donc aucun.
  get raccourcis(): { icone: string; cle: string; onglet: number; page?: string }[] {
    return this.tousRaccourcis.filter((r) => r.page)
  }

  get colonnesRaccourcis(): string {
    return this.raccourcis.map(() => '*').join(', 10, ')
  }

  private get tousRaccourcis(): { icone: string; cle: string; onglet: number; page?: string }[] {
    if (!this.cs.connecte) {
      return [
        { icone: '\ue1a4', cle: 'raccourci.talents', onglet: 1 },
        { icone: '\ue234', cle: 'raccourci.formations', onglet: 2 },
        { icone: '\ue19f', cle: 'raccourci.connexion', onglet: 3 },
      ]
    }
    const p = profilsDe(this.cs.compte)
    if (p.has('proprietaire')) {
      return [
        { icone: '\ue2a5', cle: 'raccourci.finances', onglet: 3, page: 'finances' },
        { icone: '\ue1a4', cle: 'raccourci.trouver', onglet: 1 },
        { icone: '\ue193', cle: 'raccourci.probleme', onglet: 3, page: 'incidents' },
      ]
    }
    if (p.has('entreprise')) {
      return [
        { icone: '\ue235', cle: 'raccourci.offres', onglet: 3, page: 'offres-entreprise' },
        { icone: '\ue1b1', cle: 'raccourci.demandes', onglet: 3, page: 'demandes' },
        { icone: '\ue176', cle: 'raccourci.abonnement', onglet: 3, page: 'abonnement' },
      ]
    }
    if (p.has('professionnel') || p.has('equipe')) {
      return [
        { icone: '\ue062', cle: 'raccourci.monTravail', onglet: 3, page: 'mon-travail' },
        { icone: '\ue1ff', cle: 'raccourci.examen', onglet: 3, page: 'examens' },
        { icone: '\ue04f', cle: 'raccourci.badges', onglet: 3, page: 'badges' },
      ]
    }
    // Étudiant
    return [
      { icone: '\ue234', cle: 'raccourci.mesFormations', onglet: 3, page: 'portail' },
      { icone: '\ue54d', cle: 'raccourci.stage', onglet: 3, page: 'mon-stage' },
      { icone: '\ue062', cle: 'raccourci.opportunites', onglet: 3, page: 'opportunites' },
    ]
  }

  ouvrirRaccourci(args: any, r: { onglet: number; page?: string }): void {
    pulser(args.object)
    this.nav.onglet = r.onglet
    if (r.page) setTimeout(() => this.router.navigate([{ outlets: { searchTab: ['search', r.page] } }]), 250)
  }

  ouvrirRecherche(args: any): void {
    pulser(args.object)
    this.router.navigate([{ outlets: { browseTab: ['browse', 'recherche'] } }])
  }
}
