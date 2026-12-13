import { Component, NO_ERRORS_SCHEMA, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { PageRouterOutlet, RouterExtensions } from '@nativescript/angular';

@Component({
  selector:'ns-app', imports:[PageRouterOutlet], schemas:[NO_ERRORS_SCHEMA],
  templateUrl:'./app.component.html'
})
export class AppComponent {
  active = signal('accueil');
  navigation = inject(RouterExtensions);
  onglets = [
    {id:'accueil', nom:'Accueil', icone:'home'},
    {id:'explorer', nom:'Explorer', icone:'compass'},
    {id:'favoris', nom:'Favoris', icone:'heart'},
    {id:'voyages', nom:'Voyages', icone:'bag'},
    {id:'profil', nom:'Profil', icone:'user'}
  ];
  constructor() {
    inject(Router).events.subscribe(e => {
      if (e instanceof NavigationEnd) this.active.set(e.urlAfterRedirects.slice(1));
    });
  }
  aller(id:string) {
    if (this.active() !== id) this.navigation.navigate(['/'+id], {clearHistory:true, animated:false});
  }
}
