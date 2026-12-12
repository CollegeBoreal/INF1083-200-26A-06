import { Component } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { ApicallService } from '../shared/apicall.service';
import { Canari } from '../shared/canari';
import { FavoritesService } from '../shared/favorites.service';
import { NavigationService } from '../shared/navigation.service';

interface AccueilViewModel {
  totalRaces: number;
  totalFavoris: number;
  raceDecouverte: Canari | undefined;
  imageBienvenue: string | undefined;
}

@Component({
  standalone: false,
  selector: 'Home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent {
  readonly accueil$: Observable<AccueilViewModel>;

  constructor(
    apiService: ApicallService,
    favoritesService: FavoritesService,
    public readonly navigation: NavigationService
  ) {
    this.accueil$ = combineLatest([
      apiService.getCanaris(),
      favoritesService.favoriteIds$,
    ]).pipe(
      map(([canaris, ids]) => ({
        totalRaces: canaris.length,
        totalFavoris: canaris.filter(canari => ids.includes(canari.id)).length,
        raceDecouverte: canaris[0],
        imageBienvenue: (canaris[1] || canaris[0])?.image,
      }))
    );
  }
}
