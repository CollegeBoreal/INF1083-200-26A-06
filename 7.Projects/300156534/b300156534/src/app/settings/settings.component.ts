
import { Component, OnInit } from '@angular/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application, Http, Utils } from '@nativescript/core'
import * as geolocation from '@nativescript/geolocation'

@Component({
  standalone: false,
  selector: 'Settings',
  templateUrl: './settings.component.html',
})
export class SettingsComponent implements OnInit {

  busy = false
  hasPosition = false
  weather = 'Choisissez une ville ou votre position.'
  weatherBusy = false
  cities = [{name:'Toronto',lat:43.6532,lon:-79.3832},{name:'Paris',lat:48.8566,lon:2.3522},{name:'Alger',lat:36.7538,lon:3.0588},{name:'Tokyo',lat:35.6762,lon:139.6503}]
  latitude: number = 0
  longitude: number = 0
  message: string = 'Découvrez votre position'

  constructor() {}

  ngOnInit(): void {}

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }

  openMap(): void { if (this.hasPosition) Utils.openUrl(`https://www.openstreetmap.org/?mlat=${this.latitude}&mlon=${this.longitude}#map=14/${this.latitude}/${this.longitude}`) }
  async loadWeather(name: string, lat: number, lon: number): Promise<void> {
    if (this.weatherBusy) return
    this.weatherBusy = true; this.weather = 'Chargement météo…'
    try {
      const r = await Http.getJSON<any>(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3`)
      this.weather = `${name} : ${r.current.temperature_2m} °C • Humidité ${r.current.relative_humidity_2m}% • Vent ${r.current.wind_speed_10m} km/h\n` + r.daily.time.map((d: string,i: number) => `${d} : ${r.daily.temperature_2m_min[i]} / ${r.daily.temperature_2m_max[i]} °C`).join('\n')
    } catch { this.weather = 'Météo indisponible. Vérifiez Internet.' } finally { this.weatherBusy = false }
  }
  async obtenirPosition(): Promise<void> {
    if (this.busy) return
    this.busy = true
    this.message = 'Recherche GPS…'
    try {
      await geolocation.enableLocationRequest()

      const position = await geolocation.getCurrentLocation({
        maximumAge: 5000,
        timeout: 20000
      })

      this.hasPosition = true
      this.latitude = position.latitude
      this.longitude = position.longitude
      this.message = 'Position obtenue avec succès'

    } catch (error) {
      this.message = 'Impossible de récupérer la position'
      console.log(error)
    } finally { this.busy = false }
  }
}
