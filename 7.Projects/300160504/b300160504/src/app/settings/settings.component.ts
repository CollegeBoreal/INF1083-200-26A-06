import { Component, OnInit } from '@angular/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application, ApplicationSettings } from '@nativescript/core'

@Component({
  standalone: false,
  selector: 'Settings',
  templateUrl: './settings.component.html',
})
export class SettingsComponent implements OnInit {
  nom = ''
  equipe = ''
  message = ''

  ecuries = ['Ferrari', 'McLaren', 'Mercedes', 'Red Bull', 'Aston Martin', 'Alpine', 'Williams']

  ngOnInit(): void {
    // Relit le profil sauvegardé sur le téléphone
    this.nom = ApplicationSettings.getString('nom', '')
    this.equipe = ApplicationSettings.getString('equipe', '')
  }

  choisirEquipe(e: string): void {
    this.equipe = e
  }

  enregistrer(): void {
    if (!this.nom.trim()) {
      this.message = '❌ Entre ton nom'
      return
    }
    // Sauvegarde locale : les données restent après la fermeture de l'app
    ApplicationSettings.setString('nom', this.nom.trim())
    ApplicationSettings.setString('equipe', this.equipe)
    this.message = '✅ Profil enregistré'
    console.log('Profil enregistré : ' + JSON.stringify({ nom: this.nom, equipe: this.equipe }))
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }
}
