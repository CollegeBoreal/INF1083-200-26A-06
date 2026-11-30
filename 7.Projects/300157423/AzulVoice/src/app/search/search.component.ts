import { Component } from '@angular/core';

@Component({
  selector: 'Search',
  standalone: false,
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.css']
})
export class SearchComponent {

  mots = [

    {
      francais: 'Bonjour',
      kabyle: 'Azul',
      tifinagh: 'ⴰⵣⵓⵍ'
    },

    {
      francais: 'Merci',
      kabyle: 'Tanemmirt',
      tifinagh: 'ⵜⴰⵏⴻⵎⵎⵉⵔⵜ'
    },

    {
      francais: 'Eau',
      kabyle: 'Aman',
      tifinagh: 'ⴰⵎⴰⵏ'
    },

    {
      francais: 'Maison',
      kabyle: 'Axxam',
      tifinagh: 'ⴰⵅⵅⴰⵎ'
    },

    {
      francais: 'Pain',
      kabyle: 'Aɣrum',
      tifinagh: 'ⴰⵖⵔⵓⵎ'
    },

    {
      francais: 'Soleil',
      kabyle: 'Iṭij',
      tifinagh: 'ⵉⵟⵉⵊ'
    },

    {
      francais: 'Lune',
      kabyle: 'Aggur',
      tifinagh: 'ⴰⴳⴳⵓⵔ'
    },

    {
      francais: 'Oui',
      kabyle: 'Ih',
      tifinagh: 'ⵉⵀ'
    },

    {
      francais: 'Non',
      kabyle: 'Ala',
      tifinagh: 'ⴰⵍⴰ'
    },

    {
      francais: 'Chat',
      kabyle: 'Amcic',
      tifinagh: 'ⴰⵎⵛⵉⵛ'
    },

    {
      francais: 'Chien',
      kabyle: 'Aqjun',
      tifinagh: 'ⴰⵇⵊⵓⵏ'
    }

  ];

  resultats = [...this.mots];

  constructor() {}

  rechercher(texte: string): void {

    const recherche = (texte || '').toLowerCase().trim();

    this.resultats = this.mots.filter(mot =>

      mot.francais.toLowerCase().includes(recherche) ||

      mot.kabyle.toLowerCase().includes(recherche) ||

      mot.tifinagh.includes(recherche)

    );

  }

}