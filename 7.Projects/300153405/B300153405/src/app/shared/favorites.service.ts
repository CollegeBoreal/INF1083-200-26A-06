import { Injectable } from '@angular/core';
import { ApplicationSettings } from '@nativescript/core';
import { BehaviorSubject } from 'rxjs';
import { take } from 'rxjs/operators';

import { ApicallService } from './apicall.service';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private readonly storageKey = 'canaripassion.favoriteIds';
  private readonly idsSubject = new BehaviorSubject<readonly number[]>(Object.freeze([]));
  private validIds = new Set<number>();

  readonly favoriteIds$ = this.idsSubject.asObservable();

  constructor(apiService: ApicallService) {
    // Le catalogue est local : son chargement ne nécessite aucun accès HTTP.
    apiService.getCanaris().pipe(take(1)).subscribe(canaris => {
      this.validIds = new Set(canaris.map(canari => canari.id));
      this.saveFavorites(this.loadFavorites());
    });
  }

  isFavorite(id: number): boolean {
    return this.idsSubject.value.includes(id);
  }

  addFavorite(id: number): void {
    if (!this.validIds.has(id) || this.isFavorite(id)) {
      return;
    }

    this.saveFavorites([...this.idsSubject.value, id]);
  }

  removeFavorite(id: number): void {
    if (!this.isFavorite(id)) {
      return;
    }

    this.saveFavorites(this.idsSubject.value.filter(favoriteId => favoriteId !== id));
  }

  toggleFavorite(id: number): void {
    if (this.isFavorite(id)) {
      this.removeFavorite(id);
    } else {
      this.addFavorite(id);
    }
  }

  private loadFavorites(): number[] {
    try {
      const saved: unknown = JSON.parse(ApplicationSettings.getString(this.storageKey, '[]'));

      if (!Array.isArray(saved)) {
        return [];
      }

      // Écarter les doublons, les types incorrects et les identifiants inconnus.
      return [...new Set(saved.filter((id): id is number =>
        typeof id === 'number' && Number.isSafeInteger(id) && this.validIds.has(id)
      ))];
    } catch (error) {
      console.warn('Données des favoris invalides : réinitialisation.', error);
      return [];
    }
  }

  private saveFavorites(ids: readonly number[]): void {
    const favorites = Object.freeze([...ids]);

    // Enregistrer également les données nettoyées lors du démarrage.
    ApplicationSettings.setString(this.storageKey, JSON.stringify(favorites));
    this.idsSubject.next(favorites);
  }
}
