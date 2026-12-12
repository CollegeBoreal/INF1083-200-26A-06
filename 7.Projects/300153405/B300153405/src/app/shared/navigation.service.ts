import { Injectable } from '@angular/core';
import { RouterExtensions } from '@nativescript/angular';
import { BehaviorSubject } from 'rxjs';

export type AppTab = 'accueil' | 'catalogue' | 'recherche' | 'favoris';

@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly tabs: AppTab[] = ['accueil', 'catalogue', 'recherche', 'favoris'];
  private readonly routes = {
    accueil: { outlet: 'homeTab', path: 'home' },
    catalogue: { outlet: 'browseTab', path: 'browse' },
    recherche: { outlet: 'searchTab', path: 'search' },
    favoris: { outlet: 'favoritesTab', path: 'favorites' },
  };
  private readonly indexSubject = new BehaviorSubject<number>(0);

  readonly selectedIndex$ = this.indexSubject.asObservable();

  constructor(private readonly routerExtensions: RouterExtensions) {}

  selectIndex(index: number): void {
    if (Number.isInteger(index) && index >= 0 && index < this.tabs.length &&
        index !== this.indexSubject.value) {
      this.indexSubject.next(index);
    }
  }

  openTab(tab: AppTab): Promise<boolean> {
    const target = this.routes[tab];
    this.selectIndex(this.tabs.indexOf(tab));

    return this.routerExtensions.navigate(
      [{ outlets: { [target.outlet]: [target.path, 'default'] } }],
      {
        relativeTo: this.routerExtensions.router.routerState.root,
        clearHistory: tab === 'catalogue',
      }
    );
  }

  async openCanari(id: number): Promise<boolean> {
    if (!Number.isSafeInteger(id) || id <= 0) {
      return false;
    }

    // Le catalogue devient la page précédente de la fiche dans browseTab.
    // Une navigation vers la route déjà active peut retourner false sans erreur.
    await this.openTab('catalogue');

    return this.routerExtensions.navigate(
      [{ outlets: { browseTab: ['browse', 'canari', id] } }],
      { relativeTo: this.routerExtensions.router.routerState.root }
    );
  }
}
