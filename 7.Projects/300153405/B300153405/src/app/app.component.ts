import { Component } from '@angular/core'
import { FavoritesService } from './shared/favorites.service'
import { NavigationService } from './shared/navigation.service'

@Component({
  standalone: false,
  selector: 'ns-app',
  templateUrl: 'app.component.html',
})
export class AppComponent {
  constructor(
    private readonly favoritesService: FavoritesService,
    public readonly navigation: NavigationService
  ) {
    // Charger les favoris dès le démarrage, avant l'ouverture de leur onglet.
  }

  onTabChanged(event: unknown): void {
    // Angular type les événements natifs comme des événements DOM dans le template.
    if (event && typeof event === 'object' && 'newIndex' in event &&
        typeof event.newIndex === 'number') {
      this.navigation.selectIndex(event.newIndex)
    }
  }
}
