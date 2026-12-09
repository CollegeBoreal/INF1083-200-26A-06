import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Utilisateur {
  id: number;
  name: string;
  email: string;
}

@Component({
  selector: 'app-accueil',
  imports: [],
  templateUrl: './accueil.html',
  styleUrl: './accueil.css'
})
export class Accueil implements OnInit {

  titre = 'Bienvenue INF1083';
  nom = 'Ouahiba Bouzidi';
  matricule = '300157606';

  connecte = true;

  noms = [
    'Djida',
    'Yamna',
    'Yanis',
    'Islem'
  ];

  utilisateurs = signal<Utilisateur[]>([]);
  erreur = signal('');

  private http = inject(HttpClient);

  saluer() {
    alert('Bonjour !');
  }

  ngOnInit() {

    const nouveauxNoms = [
      'Djida',
      'Yamna',
      'Islam',
      'Nidal',
      'Islem',
      'Khaled',
      'Yanis',
      'Monir',
      'Tina',
      'Adem'
    ];

    this.http
      .get<Utilisateur[]>('https://jsonplaceholder.typicode.com/users')
      .subscribe({
        next: data => {
          this.utilisateurs.set(
            data.map((user, index) => ({
              ...user,
              name: nouveauxNoms[index] ?? user.name
            }))
          );
        },
        error: () => {
          this.erreur.set('Impossible de charger les utilisateurs.');
        }
      });
  }
}