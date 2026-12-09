import { Component } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { HttpClient } from '@angular/common/http';
@Component({
  selector: 'app-accueil',
  templateUrl: './accueil.html',
  styleUrl: './accueil.css',
  imports: [NgIf, NgFor],
})
export class AccueilComponent {
  constructor(private http: HttpClient) {
  this.http
    .get('https://jsonplaceholder.typicode.com/users')
    .subscribe(data => {
      console.log(data);
    });
}
  titre = 'Bienvenue INF1083';
  nom = "Prof";
  connecte = true;
  noms = [
  "ouahiba",
  "yamna",
  "maimouna"
];
  saluer() {
    alert("Bonjour !");
    
}
}