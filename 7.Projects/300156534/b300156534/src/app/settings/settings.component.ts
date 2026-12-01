
import { Component, OnInit } from '@angular/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application } from '@nativescript/core'
import * as geolocation from '@nativescript/geolocation'

@Component({
  standalone: false,
  selector: 'Settings',
  templateUrl: './settings.component.html',
})
export class SettingsComponent implements OnInit {

  latitude: number = 0
  longitude: number = 0
  message: string = 'Découvrez votre position'

  constructor() {}

  ngOnInit(): void {}

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }

  async obtenirPosition(): Promise<void> {
    try {
      await geolocation.enableLocationRequest()

      const position = await geolocation.getCurrentLocation({
        maximumAge: 5000,
        timeout: 20000
      })

      this.latitude = position.latitude
      this.longitude = position.longitude
      this.message = 'Position obtenue avec succès'

    } catch (error) {
      this.message = 'Impossible de récupérer la position'
      console.log(error)
    }
  }
}
