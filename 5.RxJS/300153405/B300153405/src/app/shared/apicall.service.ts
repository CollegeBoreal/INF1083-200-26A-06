import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Observable, of } from 'rxjs';
import { map, catchError, timeout } from 'rxjs/operators';

import { Canari } from './canari';

@Injectable({
    providedIn: 'root'
})
export class ApicallService {

    // Les 25 races avec leurs photos locales
    private readonly canaris: Canari[] = [

        {
            nom: 'Gloster',
            origine: 'Angleterre',
            categorie: 'Posture',
            couleur: 'Jaune, vert, panaché',
            description: 'Petit canari connu pour sa huppe.',
            image: '~/assets/canaris/gloster.jpg'
        },

        {
            nom: 'Yorkshire',
            origine: 'Angleterre',
            categorie: 'Posture',
            couleur: 'Jaune, blanc, vert',
            description: 'Grand canari élégant au corps allongé.',
            image: '~/assets/canaris/yorkshire.jpg'
        },

        {
            nom: 'Norwich',
            origine: 'Angleterre',
            categorie: 'Posture',
            couleur: 'Jaune, vert',
            description: 'Canari robuste au corps arrondi.',
            image: '~/assets/canaris/norwich.jpg'
        },

        {
            nom: 'Lizard',
            origine: 'Angleterre',
            categorie: 'Dessin',
            couleur: 'Doré, argenté',
            description: 'Connu pour les motifs de son plumage.',
            image: '~/assets/canaris/lizard.jpg'
        },

        {
            nom: 'Harz Roller',
            origine: 'Allemagne',
            categorie: 'Chant',
            couleur: 'Jaune, vert',
            description: 'Apprécié pour son chant doux et mélodieux.',
            image: '~/assets/canaris/harz-roller.jpg'
        },

        {
            nom: 'Frisé parisien',
            origine: 'France',
            categorie: 'Frisé',
            couleur: 'Jaune, blanc, panaché',
            description: 'Grand canari aux plumes frisées.',
            image: '~/assets/canaris/frise-parisien.jpg'
        },

        {
            nom: 'Border Fancy',
            origine: 'Royaume-Uni',
            categorie: 'Posture',
            couleur: 'Jaune, vert, blanc',
            description: 'Canari apprécié pour sa silhouette harmonieuse.',
            image: '~/assets/canaris/border-fancy.jpg'
        },

        {
            nom: 'Fife Fancy',
            origine: 'Écosse',
            categorie: 'Posture',
            couleur: 'Jaune, vert, panaché',
            description: 'Petit canari compact et élégant.',
            image: '~/assets/canaris/fife-fancy.jpg'
        },

        {
            nom: 'Timbrado espagnol',
            origine: 'Espagne',
            categorie: 'Chant',
            couleur: 'Vert, jaune, panaché',
            description: 'Connu pour son chant varié et métallique.',
            image: '~/assets/canaris/timbrado-espagnol.jpg'
        },

        {
            nom: 'Malinois Waterslager',
            origine: 'Belgique',
            categorie: 'Chant',
            couleur: 'Principalement jaune',
            description: 'Célèbre pour son chant rappelant le bruit de l’eau.',
            image: '~/assets/canaris/malinois-waterslager.jpg'
        },

        {
            nom: 'Bossu belge',
            origine: 'Belgique',
            categorie: 'Posture',
            couleur: 'Jaune, vert',
            description: 'Canari reconnaissable à sa posture courbée.',
            image: '~/assets/canaris/bossu-belge.jpg'
        },

        {
            nom: 'Gibber Italicus',
            origine: 'Italie',
            categorie: 'Frisé',
            couleur: 'Jaune, vert, blanc',
            description: 'Canari frisé au corps élancé.',
            image: '~/assets/canaris/gibber-italicus.jpg'
        },

        {
            nom: 'Scotch Fancy',
            origine: 'Écosse',
            categorie: 'Posture',
            couleur: 'Jaune, vert',
            description: 'Canari connu pour sa posture en forme de croissant.',
            image: '~/assets/canaris/scotch-fancy.jpg'
        },

        {
            nom: 'Lancashire',
            origine: 'Angleterre',
            categorie: 'Posture',
            couleur: 'Jaune, blanc',
            description: 'Grand canari pouvant présenter une huppe.',
            image: '~/assets/canaris/lancashire.jpg'
        },

        {
            nom: 'Irish Fancy',
            origine: 'Irlande',
            categorie: 'Posture',
            couleur: 'Jaune, vert, blanc',
            description: 'Canari de posture au corps fin.',
            image: '~/assets/canaris/irish-fancy.jpg'
        },

        {
            nom: 'Stafford',
            origine: 'Angleterre',
            categorie: 'Posture',
            couleur: 'Rouge, panaché',
            description: 'Canari sélectionné pour son apparence et ses couleurs.',
            image: '~/assets/canaris/stafford.jpg'
        },

        {
            nom: 'Fiorino',
            origine: 'Italie',
            categorie: 'Frisé',
            couleur: 'Plusieurs couleurs',
            description: 'Petit canari aux plumes frisées.',
            image: '~/assets/canaris/fiorino.jpg'
        },

        {
            nom: 'Hoso japonais',
            origine: 'Japon',
            categorie: 'Posture',
            couleur: 'Jaune, vert, panaché',
            description: 'Petit canari à la silhouette courbée.',
            image: '~/assets/canaris/hoso-japonais.jpg'
        },

        {
            nom: 'Raza Española',
            origine: 'Espagne',
            categorie: 'Posture',
            couleur: 'Jaune, vert, blanc',
            description: 'Canari miniature au corps fin.',
            image: '~/assets/canaris/raza-espanola.jpg'
        },

        {
            nom: 'Frisé du Nord',
            origine: 'Pays-Bas',
            categorie: 'Frisé',
            couleur: 'Plusieurs couleurs',
            description: 'Canari présentant des plumes frisées caractéristiques.',
            image: '~/assets/canaris/frise-du-nord.jpg'
        },

        {
            nom: 'Frisé du Sud',
            origine: 'Pays-Bas',
            categorie: 'Frisé',
            couleur: 'Plusieurs couleurs',
            description: 'Canari frisé à la posture particulière.',
            image: '~/assets/canaris/frise-du-sud.jpg'
        },

        {
            nom: 'Rheinländer',
            origine: 'Allemagne',
            categorie: 'Posture',
            couleur: 'Jaune, blanc',
            description: 'Petit canari de posture pouvant présenter une huppe.',
            image: '~/assets/canaris/rheinlander.jpg'
        },

        {
            nom: 'Giboso Español',
            origine: 'Espagne',
            categorie: 'Posture',
            couleur: 'Jaune, vert',
            description: 'Canari de posture au cou allongé.',
            image: '~/assets/canaris/giboso-espanol.jpg'
        },

        {
            nom: 'Berner',
            origine: 'Suisse',
            categorie: 'Posture',
            couleur: 'Jaune, vert, blanc',
            description: 'Canari suisse apprécié pour sa posture élégante.',
            image: '~/assets/canaris/berner.jpg'
        },

        {
            nom: 'Arlequin portugais',
            origine: 'Portugal',
            categorie: 'Posture',
            couleur: 'Panaché, rouge, blanc',
            description: 'Canari reconnaissable à son plumage panaché.',
            image: '~/assets/canaris/arlequin-portugais.jpg'
        }

    ];

    constructor(private readonly httpClient: HttpClient) {}

    // Recherche sans accents ni majuscules
    private normaliser(texte: string): string {

        return String(texte || '')
            .toLowerCase()
            .replace(/[àáâãäå]/g, 'a')
            .replace(/[èéêë]/g, 'e')
            .replace(/[ìíîï]/g, 'i')
            .replace(/[òóôõö]/g, 'o')
            .replace(/[ùúûü]/g, 'u')
            .replace(/ç/g, 'c')
            .replace(/ñ/g, 'n')
            .replace(/æ/g, 'ae')
            .replace(/œ/g, 'oe')
            .normalize('NFKD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]/g, '');
    }

    // Recherche des races avec RxJS
    searchCanariByName(nom: string): Observable<Canari[]> {

        const recherche = this.normaliser(nom);

        return of(this.canaris).pipe(

            map((liste: Canari[]) => {

                if (!recherche) {
                    return [];
                }

                return liste.filter(canari =>
                    this.normaliser(canari.nom).includes(recherche)
                );
            }),

            map((liste: Canari[]) =>
                liste.map(canari => ({ ...canari }))
            ),

            catchError((erreur) => {

                console.log('Erreur de recherche :', erreur);

                return of([] as Canari[]);
            })

        );
    }

    // Appel HTTP réel avec HttpClient et RxJS
    // Informations scientifiques sur l'espèce des canaris
    chargerNomScientifique(): Observable<string> {

        const url =
            'https://api.gbif.org/v1/species/match?name=Serinus%20canaria';

        return this.httpClient.get<{
            canonicalName?: string;
            scientificName?: string;
            matchType?: string;
        }>(url).pipe(

            timeout(6000),

            map(reponse => {

                if (reponse.matchType === 'NONE') {
                    return '';
                }

                return String(
                    reponse.canonicalName ||
                    reponse.scientificName ||
                    ''
                );
            }),

            catchError((erreur) => {

                console.log(
                    'Données GBIF indisponibles :',
                    erreur
                );

                return of('');
            })

        );
    }
}