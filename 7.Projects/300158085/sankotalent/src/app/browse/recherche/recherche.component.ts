import { Component } from '@angular/core'
import { RouterExtensions } from '@nativescript/angular'
import { LangueService } from '../../shared/langue.service'
import { DataService, DataItem } from '../../shared/data.service'
import { FormationsService } from '../../shared/formations.service'
import { Formation, symboleFormation } from '../../shared/formations'
import { CATEGORIES, Categorie } from '../../shared/categories'
import { NavigationService } from '../../shared/navigation.service'
import { apparaitre, pulser } from '../../shared/animations'

// Où mène un numéro ST-… : onglet Mon profil, page de Mon espace
const NUMEROS: Record<string, string> = {
  FAC: 'recus', PAI: 'recus', INC: 'incidents', TKT: 'assistance', INS: 'portail', TEN: 'examens', EXA: 'examens', PAY: 'fiches',
}

function normaliser(t: string): string {
  return (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

// Recherche unique : talents, formations, services et numéros ST-…, au même endroit
@Component({
  standalone: false,
  selector: 'Recherche',
  templateUrl: './recherche.component.html',
})
export class RechercheComponent {
  apparaitre = apparaitre
  symbole = symboleFormation
  texte = ''
  talents: DataItem[] = []
  formations: Formation[] = []
  services: Categorie[] = []
  numero = ''

  constructor(
    public l: LangueService,
    private data: DataService,
    private fs: FormationsService,
    private nav: NavigationService,
    private router: RouterExtensions,
  ) {}

  chercher(valeur: string): void {
    this.texte = valeur
    const q = normaliser(valeur.trim())
    const numero = valeur.trim().toUpperCase().match(/^ST-([A-Z]{3})-/)
    this.numero = numero && NUMEROS[numero[1]] ? numero[1] : ''
    if (q.length < 2) {
      this.talents = []
      this.formations = []
      this.services = []
      return
    }
    const contient = (...champs: string[]) => champs.some((c) => normaliser(c).includes(q))
    this.services = CATEGORIES.filter((c) => contient(c.nom.fr, c.nom.en, ...c.motsCles))
    this.talents = this.data.getItems().filter((t) => contient(t.name, t.specialite.fr, t.specialite.en, t.ville)).slice(0, 8)
    this.formations = this.fs.getFormations().filter((f) => contient(f.code, f.titre.fr, f.titre.en, f.description.fr, f.description.en)).slice(0, 8)
  }

  get rien(): boolean {
    return this.texte.trim().length >= 2 && !this.numero && !this.talents.length && !this.formations.length && !this.services.length
  }

  // Chaque résultat mène directement à son écran
  ouvrirNumero(args: any): void {
    pulser(args.object)
    this.allerDans(3, 'searchTab', ['search', NUMEROS[this.numero]])
  }

  ouvrirTalent(args: any, t: DataItem): void {
    pulser(args.object)
    this.allerDans(1, 'homeTab', ['home', 'item', String(t.id)])
  }

  ouvrirFormation(args: any, f: Formation): void {
    pulser(args.object)
    this.allerDans(2, 'formationsTab', ['formations', 'formation', String(f.id)])
  }

  ouvrirService(args: any, c: Categorie): void {
    pulser(args.object)
    this.nav.filtre = c.cle
    setTimeout(() => (this.nav.onglet = 1), 150)
  }

  private allerDans(onglet: number, sortie: string, chemin: string[]): void {
    this.nav.onglet = onglet
    setTimeout(() => this.router.navigate([{ outlets: { [sortie]: chemin } }]), 250)
  }
}
