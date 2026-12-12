import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RouterExtensions } from '@nativescript/angular';
import { combineLatest, Observable, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

import { ApicallService } from '../../shared/apicall.service';
import { Canari } from '../../shared/canari';
import { FavoritesService } from '../../shared/favorites.service';

@Component({
  standalone: false,
  selector: 'CanariDetail',
  templateUrl: './canari-detail.component.html',
  styleUrls: ['./canari-detail.component.css'],
})
export class CanariDetailComponent {
  readonly canari$: Observable<Canari | undefined>;
  readonly detail$: Observable<{ canari: Canari | undefined; isFavorite: boolean }>;

  constructor(
    private readonly apiService: ApicallService,
    private readonly route: ActivatedRoute,
    private readonly routerExtensions: RouterExtensions,
    private readonly favoritesService: FavoritesService
  ) {
    this.canari$ = this.route.paramMap.pipe(
      switchMap(params => {
        const id = Number(params.get('id'));

        if (!Number.isSafeInteger(id) || id <= 0) {
          return of(undefined);
        }

        return this.apiService.getCanariById(id);
      })
    );

    this.detail$ = combineLatest([
      this.canari$,
      this.favoritesService.favoriteIds$,
    ]).pipe(
      map(([canari, ids]) => ({
        canari,
        isFavorite: !!canari && ids.includes(canari.id),
      }))
    );
  }

  onToggleFavorite(id: number): void {
    this.favoritesService.toggleFavorite(id);
  }

  onRetourCatalogue(): void {
    // Le TabView possède plusieurs historiques : revenir uniquement dans browseTab.
    const options = { outlets: ['browseTab'] };

    if (this.routerExtensions.canGoBack(options)) {
      this.routerExtensions.back(options);
      return;
    }

    // Une fiche ouverte directement peut ne pas avoir de page précédente.
    // Mettre à jour cet outlet seulement pour conserver les autres onglets.
    void this.routerExtensions.navigate(
      [{ outlets: { browseTab: ['browse', 'default'] } }],
      { relativeTo: this.route.root, clearHistory: true }
    );
  }
}
