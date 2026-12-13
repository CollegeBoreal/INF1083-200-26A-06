import { Injectable, signal } from '@angular/core';
import { ApplicationSettings } from '@nativescript/core';
import type { Pays } from './home/pays.service';

export interface Profil { prenom: string; nom: string; courriel: string; residence: string }
export interface Voyage { id: number; destination: string; depart: string; retour: string; budget: number }

function lire<T>(cle: string, initial: T): T {
  try { return JSON.parse(ApplicationSettings.getString('travelmate.' + cle, 'null')) ?? initial; }
  catch { return initial; }
}

@Injectable({providedIn:'root'})
export class CarnetService {
  profil = signal(lire<Profil>('profil', {prenom:'', nom:'', courriel:'', residence:''}));
  favoris = signal(lire<Pays[]>('favoris', []));
  voyages = signal(lire<Voyage[]>('voyages', []));
  destination = '';
  recherche = '';

  private sauver<T>(cle: string, valeur: T) {
    ApplicationSettings.setString('travelmate.' + cle, JSON.stringify(valeur));
    return valeur;
  }

  changerProfil(p: Profil) { this.profil.set(this.sauver('profil', p)); }
  aime(code: string) { return this.favoris().some(p => p.code === code); }
  basculer(p: Pays) {
    const liste = this.aime(p.code) ? this.favoris().filter(f => f.code !== p.code) : [p, ...this.favoris()];
    this.favoris.set(this.sauver('favoris', liste));
  }
  enregistrer(v: Voyage) {
    const liste = [...this.voyages().filter(t => t.id !== v.id), v];
    liste.sort((a,b) => a.depart.localeCompare(b.depart));
    this.voyages.set(this.sauver('voyages', liste));
  }
  supprimer(id: number) {
    this.voyages.set(this.sauver('voyages', this.voyages().filter(t => t.id !== id)));
  }
}
