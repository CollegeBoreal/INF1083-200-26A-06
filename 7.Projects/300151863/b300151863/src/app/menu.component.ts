import { inject } from '@angular/core';
import { Page } from '@nativescript/core';
import { RouterExtensions } from '@nativescript/angular';
import { CarnetService } from './carnet.service';

export abstract class Navigation {
  carnet = inject(CarnetService);
  private router = inject(RouterExtensions);
  constructor() { inject(Page).actionBarHidden = true; }
  ouvrir(page: string) {
    this.router.navigate(['/' + page], { clearHistory: true, animated: false });
  }
  explorer(nom: string) {
    this.carnet.recherche = nom;
    this.ouvrir('explorer');
  }
  planifier(nom: string) {
    this.carnet.destination = nom;
    this.ouvrir('voyages');
  }
}
