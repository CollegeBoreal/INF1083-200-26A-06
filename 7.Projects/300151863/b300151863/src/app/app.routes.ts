import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { RechercheComponent } from './recherche.component';
import { FavorisComponent } from './fiche.component';
import { VoyagesComponent } from './voyages.component';
import { ProfilComponent } from './profil.component';

export const routes: Routes = [
  {path:'', redirectTo:'accueil', pathMatch:'full'},
  {path:'accueil', component:HomeComponent},
  {path:'explorer', component:RechercheComponent},
  {path:'favoris', component:FavorisComponent},
  {path:'voyages', component:VoyagesComponent},
  {path:'profil', component:ProfilComponent}
];
