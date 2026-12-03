import { Component, OnInit } from '@angular/core'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application } from '@nativescript/core'

export interface CatalogDestination {
  id: number
  name: string
  country: string
  region: 'Amérique du Nord' | 'Europe' | 'Asie' | 'Afrique'
  category: string
  duration: string
  budget: string
  coords: string
  timezone: string
  summary: string
  tip: string
}

@Component({
  standalone: false,
  selector: 'Browse',
  templateUrl: './browse.component.html',
  styleUrls: ['./browse.component.scss']
})
export class BrowseComponent implements OnInit {
  regions = ['Tout', 'Amérique du Nord', 'Europe', 'Asie', 'Afrique']
  selectedRegion = 'Tout'
  expandedId: number | null = null

  destinations: CatalogDestination[] = [
    {
      id: 1,
      name: 'Toronto',
      country: 'Canada',
      region: 'Amérique du Nord',
      category: 'Urbain',
      duration: '3–4 jours',
      budget: '$$',
      coords: '43.6532° N, 79.3832° W',
      timezone: 'EST (UTC-5)',
      summary: 'Quartiers animés, front de mer, musées et scènes gastronomiques variées.',
      tip: 'Balade en traversier vers les îles de Toronto au coucher du soleil.'
    },
    {
      id: 2,
      name: 'Kyoto',
      country: 'Japon',
      region: 'Asie',
      category: 'Culture',
      duration: '5 jours',
      budget: '$$$',
      coords: '35.0116° N, 135.7681° E',
      timezone: 'JST (UTC+9)',
      summary: 'Temples centenaires, ruelles traditionnelles et jardins paisibles.',
      tip: 'Visiter les sanctuaires tôt le matin pour éviter la foule.'
    },
    {
      id: 3,
      name: 'Reykjavik',
      country: 'Islande',
      region: 'Europe',
      category: 'Nature',
      duration: '6 jours',
      budget: '$$$$',
      coords: '64.1466° N, 21.9426° W',
      timezone: 'GMT (UTC+0)',
      summary: 'Porte d’entrée vers les volcans, cascades, geysers et bains chauds.',
      tip: 'Prévoir des couches thermiques même en mi-saison.'
    },
    {
      id: 4,
      name: 'Marrakech',
      country: 'Maroc',
      region: 'Afrique',
      category: 'Histoire',
      duration: '4 jours',
      budget: '$$',
      coords: '31.6295° N, 7.9811° W',
      timezone: 'CET (UTC+1)',
      summary: 'Médina vibrante, architecture traditionnelle, souks et jardins.',
      tip: 'Explorer les ruelles de la médina à pied en fin d’après-midi.'
    }
  ]

  visibleDestinations: CatalogDestination[] = []

  constructor() {}

  ngOnInit(): void {
    this.applyFilter()
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }

  onSelectRegion(region: string): void {
    this.selectedRegion = region
    this.applyFilter()
  }

  onToggleDetails(id: number): void {
    this.expandedId = this.expandedId === id ? null : id
  }

  private applyFilter(): void {
    this.visibleDestinations =
      this.selectedRegion === 'Tout'
        ? [...this.destinations]
        : this.destinations.filter((d) => d.region === this.selectedRegion)
  }
}