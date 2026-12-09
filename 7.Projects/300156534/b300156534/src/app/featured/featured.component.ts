import { Component, OnInit } from '@angular/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application } from '@nativescript/core'

interface NearbySpot {
  name: string
  type: string
  distanceKm: number
  walkTime: string
}

interface CityLocation {
  short: string
  name: string
  coords: string
  spots: NearbySpot[]
}

@Component({
  standalone: false,
  selector: 'Featured',
  templateUrl: './featured.component.html',
  styleUrls: ['./featured.component.scss']
})
export class FeaturedComponent implements OnInit {
  cities: CityLocation[] = [
    {
      short: 'Toronto',
      name: 'Toronto, Ontario',
      coords: '43.6532° N, 79.3832° W',
      spots: [
        { name: 'Distillery District', type: 'Quartier historique', distanceKm: 1.4, walkTime: '17 min à pied' },
        { name: 'Tour CN & Harbourfront', type: 'Panorama', distanceKm: 2.8, walkTime: '12 min tramway' },
        { name: 'High Park', type: 'Parc & Nature', distanceKm: 8.5, walkTime: '25 min métro' }
      ]
    },
    {
      short: 'Montréal',
      name: 'Montréal, Québec',
      coords: '45.5017° N, 73.5673° W',
      spots: [
        { name: 'Vieux-Port', type: 'Promenade', distanceKm: 1.2, walkTime: '15 min à pied' },
        { name: 'Belvédère Kondiaronk', type: 'Vue panoramique', distanceKm: 3.6, walkTime: '20 min bus' },
        { name: 'Jardin botanique', type: 'Nature', distanceKm: 7.4, walkTime: '22 min métro' }
      ]
    },
    {
      short: 'Québec',
      name: 'Ville de Québec, QC',
      coords: '46.8139° N, 71.2080° W',
      spots: [
        { name: 'Château Frontenac', type: 'Monument', distanceKm: 0.9, walkTime: '11 min à pied' },
        { name: 'Plaines d’Abraham', type: 'Parc historique', distanceKm: 1.8, walkTime: '22 min à pied' },
        { name: 'Chute Montmorency', type: 'Nature', distanceKm: 12.2, walkTime: '18 min auto' }
      ]
    }
  ]

  selectedCity: CityLocation = this.cities[0]
  maxRadius = 5
  nearbyPlaces: NearbySpot[] = []

  constructor() {}

  ngOnInit(): void {
    this.filterPlaces()
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }

  onSelectCity(city: CityLocation): void {
    this.selectedCity = city
    this.filterPlaces()
  }

  onSelectRadius(radius: number): void {
    this.maxRadius = radius
    this.filterPlaces()
  }

  private filterPlaces(): void {
    this.nearbyPlaces = this.selectedCity.spots.filter((s) => s.distanceKm <= this.maxRadius)
  }
}