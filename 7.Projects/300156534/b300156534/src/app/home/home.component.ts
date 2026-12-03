import { Component, OnInit } from '@angular/core'
import { RouterExtensions } from '@nativescript/angular'
import { RadSideDrawer } from 'nativescript-ui-sidedrawer'
import { Application } from '@nativescript/core'

interface Destination {
  name: string
  country: string
  category: 'Culture' | 'Nature' | 'Ville' | 'Histoire'
  duration: string
  budget: string
  description: string
  highlight: string
}

interface BaseCity {
  name: string
  country: string
  category: 'Culture' | 'Nature' | 'Ville' | 'Histoire'
}

@Component({
  standalone: false,
  selector: 'Home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  private readonly baseCities: BaseCity[] = [
    { name: 'Kyoto', country: 'Japon', category: 'Culture' },
    { name: 'Reykjavik', country: 'Islande', category: 'Nature' },
    { name: 'Montréal', country: 'Canada', category: 'Ville' },
    { name: 'Marrakech', country: 'Maroc', category: 'Histoire' },
    { name: 'Toronto', country: 'Canada', category: 'Ville' },
    { name: 'Rome', country: 'Italie', category: 'Histoire' },
    { name: 'Banff', country: 'Canada', category: 'Nature' },
    { name: 'Paris', country: 'France', category: 'Culture' },
    { name: 'Le Caire', country: 'Égypte', category: 'Histoire' },
    { name: 'Séoul', country: 'Corée du Sud', category: 'Ville' },
    { name: 'Cusco', country: 'Pérou', category: 'Histoire' },
    { name: 'Queenstown', country: 'Nouvelle-Zélande', category: 'Nature' },
    { name: 'Lisbonne', country: 'Portugal', category: 'Ville' },
    { name: 'Athènes', country: 'Grèce', category: 'Histoire' },
    { name: 'Bali', country: 'Indonésie', category: 'Nature' },
    { name: 'Vienne', country: 'Autriche', category: 'Culture' },
    { name: 'Vancouver', country: 'Canada', category: 'Nature' },
    { name: 'Istanbul', country: 'Turquie', category: 'Histoire' },
    { name: 'Tokyo', country: 'Japon', category: 'Ville' },
    { name: 'Florence', country: 'Italie', category: 'Culture' }
  ]

  private readonly budgets = ['$$', '$$$', '$$$$']
  private readonly durations = ['3 jours', '4 jours', '5 jours', '6 jours', '7 jours']

  allDestinations: Destination[] = this.buildDestinations(60)

  categories: string[] = ['Tout', 'Culture', 'Nature', 'Ville', 'Histoire']
  selectedCategory = 'Tout'
  showOnlyFavorites = false
  favorites: string[] = ['Kyoto #1']

  filteredDestinations: Destination[] = []
  currentIndex = 0
  selectedDestination: Destination | null = null
  isAnimating = true

  constructor(private routerExtensions: RouterExtensions) {}

  ngOnInit(): void {
    this.refreshList(false)
  }

  onDrawerButtonTap(): void {
    const sideDrawer = <RadSideDrawer>Application.getRootView()
    sideDrawer.showDrawer()
  }

  onAnimateGlobe(): void {
    this.isAnimating = false
    setTimeout(() => {
      this.isAnimating = true
    }, 30)
  }

  onSelectCategory(category: string): void {
    this.selectedCategory = category
    this.refreshList(true)
  }

  onToggleShowOnlyFavorites(): void {
    this.showOnlyFavorites = !this.showOnlyFavorites
    this.refreshList(true)
  }

  onResetFilter(): void {
    this.selectedCategory = 'Tout'
    this.showOnlyFavorites = false
    this.refreshList(true)
  }

  isFavorite(name: string): boolean {
    return this.favorites.includes(name)
  }

  onToggleFavorite(name: string): void {
    if (this.isFavorite(name)) {
      this.favorites = this.favorites.filter((item) => item !== name)
    } else {
      this.favorites = [...this.favorites, name]
    }

    if (this.showOnlyFavorites) {
      this.refreshList(false)
    }
  }

  onNextDestination(): void {
    if (!this.filteredDestinations.length) return
    this.currentIndex = (this.currentIndex + 1) % this.filteredDestinations.length
    this.selectedDestination = this.filteredDestinations[this.currentIndex]
    this.onAnimateGlobe()
  }

  onPrevDestination(): void {
    if (!this.filteredDestinations.length) return
    this.currentIndex =
      (this.currentIndex - 1 + this.filteredDestinations.length) % this.filteredDestinations.length
    this.selectedDestination = this.filteredDestinations[this.currentIndex]
    this.onAnimateGlobe()
  }

  onDiscoverTap(): void {
    this.routerExtensions.navigate(['/browse'], {
      transition: {
        name: 'slideLeft'
      }
    })
  }

  private buildDestinations(count: number): Destination[] {
    const list: Destination[] = []
    for (let i = 0; i < count; i++) {
      const base = this.baseCities[i % this.baseCities.length]
      const cycle = Math.floor(i / this.baseCities.length) + 1
      const label = cycle === 1 ? base.name : `${base.name} (Circuit ${cycle})`
      list.push({
        name: label,
        country: base.country,
        category: base.category,
        duration: this.durations[i % this.durations.length],
        budget: this.budgets[i % this.budgets.length],
        description: `Séjour axé « ${base.category} » à ${base.name} (${base.country}), idéal pour découvrir l'ambiance locale, la gastronomie et les sites incontournables.`,
        highlight: `Exploration du centre emblématique de ${base.name} et balade au coucher du soleil.`
      })
    }
    return list
  }

  private refreshList(triggerSpin: boolean): void {
    this.filteredDestinations = this.allDestinations.filter((dest) => {
      const matchesCategory =
        this.selectedCategory === 'Tout' || dest.category === this.selectedCategory
      const matchesFav = !this.showOnlyFavorites || this.isFavorite(dest.name)
      return matchesCategory && matchesFav
    })

    this.currentIndex = 0
    this.selectedDestination =
      this.filteredDestinations.length > 0 ? this.filteredDestinations[0] : null

    if (triggerSpin) {
      this.onAnimateGlobe()
    }
  }
}