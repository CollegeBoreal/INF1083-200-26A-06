import { ChangeDetectorRef, Component, NgZone, OnInit } from '@angular/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application } from '@nativescript/core'
import { Course, F1Service } from '../shared/f1.service'

@Component({
  standalone: false,
  selector: 'Search',
  templateUrl: './search.component.html',
})
export class SearchComponent implements OnInit {
  toutes: Course[] = []      // toutes les courses reçues de l'API
  courses: Course[] = []     // courses affichées (après le filtre)
  recherche = ''
  message = ''
  chargement = false

  constructor(private f1: F1Service, private cdr: ChangeDetectorRef, private zone: NgZone) {}

  ngOnInit(): void {
    this.chargement = true
    this.f1.getCalendrier().subscribe({
      next: (data) => {
        this.zone.run(() => {
          this.toutes = data
          this.courses = data
          this.message = data.length + ' Grands Prix'
          this.chargement = false
          this.cdr.detectChanges()
        })
      },
      error: (err) => {
        this.zone.run(() => {
          this.message = '❌ ' + err
          this.chargement = false
          this.cdr.detectChanges()
        })
      },
    })
  }

  // Filtre la liste selon le texte tapé (nom du GP, pays ou ville)
  filtrer(): void {
    const t = (this.recherche || '').toLowerCase().trim()
    this.courses = this.toutes.filter(
      (c) =>
        c.nom.toLowerCase().includes(t) ||
        c.pays.toLowerCase().includes(t) ||
        c.ville.toLowerCase().includes(t)
    )
    this.message = this.courses.length + ' résultat(s)'
    console.log('Recherche « ' + t + ' » : ' + this.courses.length + ' résultat(s)')
  }

  passee(date: string): boolean {
    return new Date(date) < new Date()
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }
}
