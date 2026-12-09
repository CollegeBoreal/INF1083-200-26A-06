import { ChangeDetectorRef, Component, NgZone, OnInit } from '@angular/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application } from '@nativescript/core'
import { F1Service, Pilote } from '../shared/f1.service'

@Component({
  standalone: false,
  selector: 'Browse',
  templateUrl: './browse.component.html',
})
export class BrowseComponent implements OnInit {
  pilotes: Pilote[] = []
  titre = 'Classement des pilotes'
  message = ''
  chargement = false

  constructor(private f1: F1Service, private cdr: ChangeDetectorRef, private zone: NgZone) {}

  ngOnInit(): void {
    this.charger()
  }

  charger(): void {
    this.chargement = true
    this.message = 'Chargement...'
    this.f1.getClassementPilotes().subscribe({
      next: (data) => {
        this.zone.run(() => {
          this.pilotes = data.pilotes
          this.titre = 'Saison ' + data.saison + ' – après la manche ' + data.manche
          this.message = ''
          this.chargement = false
          console.log('Classement reçu : ' + data.pilotes.length + ' pilotes')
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

  couleur(position: number): string {
    if (position === 1) return '#FFD700'
    if (position === 2) return '#C0C0C0'
    if (position === 3) return '#CD7F32'
    return '#2A2A38'
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }
}
