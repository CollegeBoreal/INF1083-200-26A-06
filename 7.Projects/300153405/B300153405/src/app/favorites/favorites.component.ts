import { Component } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { ApicallService } from '../shared/apicall.service';
import { Canari } from '../shared/canari';
import { FavoritesService } from '../shared/favorites.service';

@Component({
  standalone: false,
  selector: 'Favorites',
  templateUrl: './favorites.component.html',
  styleUrls: ['./favorites.component.css'],
})
export class FavoritesComponent {
  readonly canarisFavoris$: Observable<Canari[]>;

  constructor(
    apiService: ApicallService,
    private readonly favoritesService: FavoritesService
  ) {
    this.canarisFavoris$ = combineLatest([
      apiService.getCanaris(),
      this.favoritesService.favoriteIds$,
    ]).pipe(
      map(([canaris, ids]) => canaris.filter(canari => ids.includes(canari.id)))
    );
  }

  retirerFavori(id: number): void {
    this.favoritesService.removeFavorite(id);
  }
}
