import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-accueil',
  templateUrl: './accueil.html',
  styleUrl: './accueil.css'
})
export class Accueil {
  // Data binding : ces valeurs sont affichées dans le HTML avec {{ }}
  titre = 'Bienvenue INF1083';
  nom = 'Mounir - 300160504';

  // Évènements : le compteur change quand on clique sur le bouton
  compteur = signal(0);

  // Condition (@if) : connecté ou non
  connecte = signal(false);

  // Liste (@for)
  technologies = ['Angular', 'TypeScript', 'NativeScript', 'RxJS', 'Git et GitHub'];

  saluer() {
    this.compteur.update(n => n + 1);
  }

  basculerConnexion() {
    this.connecte.update(c => !c);
  }
}
