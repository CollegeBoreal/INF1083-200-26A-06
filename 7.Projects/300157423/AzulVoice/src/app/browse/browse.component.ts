import { Component } from '@angular/core';

@Component({
  selector: 'Browse',
  standalone: false,
  templateUrl: './browse.component.html',
  styleUrls: ['./browse.component.css']
})
export class BrowseComponent {

  texte = '';
  resultat = '';
  tifinagh = '';
  message = '';

  dictionnaire: Record<string, string[]> = {
    'bonjour': ['Azul', 'ⴰⵣⵓⵍ'],
    'hello': ['Azul', 'ⴰⵣⵓⵍ'],

    'merci': ['Tanemmirt', 'ⵜⴰⵏⴻⵎⵎⵉⵔⵜ'],
    'thank you': ['Tanemmirt', 'ⵜⴰⵏⴻⵎⵎⵉⵔⵜ'],

    'eau': ['Aman', 'ⴰⵎⴰⵏ'],
    'water': ['Aman', 'ⴰⵎⴰⵏ'],

    'maison': ['Axxam', 'ⴰⵅⵅⴰⵎ'],
    'house': ['Axxam', 'ⴰⵅⵅⴰⵎ'],

    'pain': ['Aɣrum', 'ⴰⵖⵔⵓⵎ'],
    'bread': ['Aɣrum', 'ⴰⵖⵔⵓⵎ'],

    'soleil': ['Iṭij', 'ⵉⵟⵉⵊ'],
    'sun': ['Iṭij', 'ⵉⵟⵉⵊ'],

    'lune': ['Aggur', 'ⴰⴳⴳⵓⵔ'],
    'moon': ['Aggur', 'ⴰⴳⴳⵓⵔ'],

    'oui': ['Ih', 'ⵉⵀ'],
    'yes': ['Ih', 'ⵉⵀ'],

    'non': ['Ala', 'ⴰⵍⴰ'],
    'no': ['Ala', 'ⴰⵍⴰ'],

    'chat': ['Amcic', 'ⴰⵎⵛⵉⵛ'],
    'cat': ['Amcic', 'ⴰⵎⵛⵉⵛ'],

    'chien': ['Aqjun', 'ⴰⵇⵊⵓⵏ'],
    'dog': ['Aqjun', 'ⴰⵇⵊⵓⵏ']
  };

  constructor() {}

  traduire(): void {

    const mot = this.texte.trim().toLowerCase();

    this.resultat = '';
    this.tifinagh = '';
    this.message = '';

    if (!mot) {
      this.message = 'Veuillez saisir un mot.';
      return;
    }

    if (Object.prototype.hasOwnProperty.call(this.dictionnaire, mot)) {

      const traduction = this.dictionnaire[mot];

      this.resultat = traduction[0];
      this.tifinagh = traduction[1];
      this.message = 'Traduction réussie !';

    } else {

      this.message = 'Mot absent du dictionnaire.';

    }
  }

  effacer(): void {

    this.texte = '';
    this.resultat = '';
    this.tifinagh = '';
    this.message = '';

  }

}