import { Component, OnInit } from '@angular/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application, ApplicationSettings } from '@nativescript/core'
import { RouterExtensions } from '@nativescript/angular'

@Component({
  standalone: false,
  selector: 'Home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  nom = 'pilote'
  equipe = ''

  constructor(private routerExtensions: RouterExtensions) {}

  ngOnInit(): void {
    // Lit le profil enregistré dans la page « Mon profil »
    this.nom = ApplicationSettings.getString('nom', 'pilote')
    this.equipe = ApplicationSettings.getString('equipe', '')
  }

  aller(page: string): void {
    this.routerExtensions.navigate([page], { transition: { name: 'slideLeft' } })
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }
}
