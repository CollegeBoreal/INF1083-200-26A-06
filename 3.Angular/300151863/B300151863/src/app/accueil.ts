import {Component, inject, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
@Component({
 selector:'app-accueil',
 templateUrl:'./accueil.html',
 styleUrl:'./accueil.css'
})
export class Accueil {
 titre='Bienvenue au Collège Boréal';
 cours=['Angular','NativeScript','RxJS'];
 visible=signal(false);
 personnes=signal<{name:string}[]>([]);
 erreur=signal(false);
 http=inject(HttpClient);
 charger(){
  this.erreur.set(false);
  this.http.get<{name:string}[]>('https://jsonplaceholder.typicode.com/users')
   .subscribe({next: p=>this.personnes.set(p),error:()=>this.erreur.set(true)});
 }
}
