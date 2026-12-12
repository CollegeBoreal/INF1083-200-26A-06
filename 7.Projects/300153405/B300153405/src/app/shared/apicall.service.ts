import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Observable, of } from 'rxjs';
import { map, catchError, timeout } from 'rxjs/operators';

import { Canari } from './canari';

export interface CanariSearchCriteria {
    nom?: string;
    origine?: string;
    categorie?: string;
    couleur?: string;
}

export interface CanariFilterOptions {
    categories: string[];
    origines: string[];
    couleurs: string[];
}

@Injectable({
    providedIn: 'root'
})
export class ApicallService {

    // Les 25 races avec leurs photos locales
    private readonly canaris: Canari[] = [

        {
            id: 1,
            nom: 'Gloster',
            origine: 'Angleterre',
            categorie: 'Posture',
            couleur: 'Jaune, vert, panaché',
            description: 'Petit canari connu pour sa huppe.',
            image: '~/assets/canaris/gloster.jpg'
        },

        {
            id: 2,
            nom: 'Yorkshire',
            origine: 'Angleterre',
            categorie: 'Posture',
            couleur: 'Jaune, blanc, vert',
            description: 'Grand canari élégant au corps allongé.',
            image: '~/assets/canaris/yorkshire.jpg'
        },

        {
            id: 3,
            nom: 'Norwich',
            origine: 'Angleterre',
            categorie: 'Posture',
            couleur: 'Jaune, vert',
            description: 'Canari robuste au corps arrondi.',
            image: '~/assets/canaris/norwich.jpg'
        },

        {
            id: 4,
            nom: 'Lizard',
            origine: 'Angleterre',
            categorie: 'Dessin',
            couleur: 'Doré, argenté',
            description: 'Connu pour les motifs de son plumage.',
            image: '~/assets/canaris/lizard.jpg'
        },

        {
            id: 5,
            nom: 'Harz Roller',
            origine: 'Allemagne',
            categorie: 'Chant',
            couleur: 'Jaune, vert',
            description: 'Apprécié pour son chant doux et mélodieux.',
            image: '~/assets/canaris/harz-roller.jpg'
        },

        {
            id: 6,
            nom: 'Frisé parisien',
            origine: 'France',
            categorie: 'Frisé',
            couleur: 'Jaune, blanc, panaché',
            description: 'Grand canari aux plumes frisées.',
            image: '~/assets/canaris/frise-parisien.jpg'
        },

        {
            id: 7,
            nom: 'Border Fancy',
            origine: 'Royaume-Uni',
            categorie: 'Posture',
            couleur: 'Jaune, vert, blanc',
            description: 'Canari apprécié pour sa silhouette harmonieuse.',
            image: '~/assets/canaris/border-fancy.jpg'
        },

        {
            id: 8,
            nom: 'Fife Fancy',
            origine: 'Écosse',
            categorie: 'Posture',
            couleur: 'Jaune, vert, panaché',
            description: 'Petit canari compact et élégant.',
            image: '~/assets/canaris/fife-fancy.jpg'
        },

        {
            id: 9,
            nom: 'Timbrado espagnol',
            origine: 'Espagne',
            categorie: 'Chant',
            couleur: 'Vert, jaune, panaché',
            description: 'Connu pour son chant varié et métallique.',
            image: '~/assets/canaris/timbrado-espagnol.jpg'
        },

        {
            id: 10,
            nom: 'Malinois Waterslager',
            origine: 'Belgique',
            categorie: 'Chant',
            couleur: 'Principalement jaune',
            description: 'Célèbre pour son chant rappelant le bruit de l’eau.',
            image: '~/assets/canaris/malinois-waterslager.jpg'
        },

        {
            id: 11,
            nom: 'Bossu belge',
            origine: 'Belgique',
            categorie: 'Posture',
            couleur: 'Jaune, vert',
            description: 'Canari reconnaissable à sa posture courbée.',
            image: '~/assets/canaris/bossu-belge.jpg'
        },

        {
            id: 12,
            nom: 'Gibber Italicus',
            origine: 'Italie',
            categorie: 'Frisé',
            couleur: 'Jaune, vert, blanc',
            description: 'Canari frisé au corps élancé.',
            image: '~/assets/canaris/gibber-italicus.jpg'
        },

        {
            id: 13,
            nom: 'Scotch Fancy',
            origine: 'Écosse',
            categorie: 'Posture',
            couleur: 'Jaune, vert',
            description: 'Canari connu pour sa posture en forme de croissant.',
            image: '~/assets/canaris/scotch-fancy.jpg'
        },

        {
            id: 14,
            nom: 'Lancashire',
            origine: 'Angleterre',
            categorie: 'Posture',
            couleur: 'Jaune, blanc',
            description: 'Grand canari pouvant présenter une huppe.',
            image: '~/assets/canaris/lancashire.jpg'
        },

        {
            id: 15,
            nom: 'Irish Fancy',
            origine: 'Irlande',
            categorie: 'Posture',
            couleur: 'Jaune, vert, blanc',
            description: 'Canari de posture au corps fin.',
            image: '~/assets/canaris/irish-fancy.jpg'
        },

        {
            id: 16,
            nom: 'Stafford',
            origine: 'Angleterre',
            categorie: 'Posture',
            couleur: 'Rouge, panaché',
            description: 'Canari sélectionné pour son apparence et ses couleurs.',
            image: '~/assets/canaris/stafford.jpg'
        },

        {
            id: 17,
            nom: 'Fiorino',
            origine: 'Italie',
            categorie: 'Frisé',
            couleur: 'Plusieurs couleurs',
            description: 'Petit canari aux plumes frisées.',
            image: '~/assets/canaris/fiorino.jpg'
        },

        {
            id: 18,
            nom: 'Hoso japonais',
            origine: 'Japon',
            categorie: 'Posture',
            couleur: 'Jaune, vert, panaché',
            description: 'Petit canari à la silhouette courbée.',
            image: '~/assets/canaris/hoso-japonais.jpg'
        },

        {
            id: 19,
            nom: 'Raza Española',
            origine: 'Espagne',
            categorie: 'Posture',
            couleur: 'Jaune, vert, blanc',
            description: 'Canari miniature au corps fin.',
            image: '~/assets/canaris/raza-espanola.jpg'
        },

        {
            id: 20,
            nom: 'Frisé du Nord',
            origine: 'Pays-Bas',
            categorie: 'Frisé',
            couleur: 'Plusieurs couleurs',
            description: 'Canari présentant des plumes frisées caractéristiques.',
            image: '~/assets/canaris/frise-du-nord.jpg'
        },

        {
            id: 21,
            nom: 'Frisé du Sud',
            origine: 'Pays-Bas',
            categorie: 'Frisé',
            couleur: 'Plusieurs couleurs',
            description: 'Canari frisé à la posture particulière.',
            image: '~/assets/canaris/frise-du-sud.jpg'
        },

        {
            id: 22,
            nom: 'Rheinländer',
            origine: 'Allemagne',
            categorie: 'Posture',
            couleur: 'Jaune, blanc',
            description: 'Petit canari de posture pouvant présenter une huppe.',
            image: '~/assets/canaris/rheinlander.jpg'
        },

        {
            id: 23,
            nom: 'Giboso Español',
            origine: 'Espagne',
            categorie: 'Posture',
            couleur: 'Jaune, vert',
            description: 'Canari de posture au cou allongé.',
            image: '~/assets/canaris/giboso-espanol.jpg'
        },

        {
            id: 24,
            nom: 'Berner',
            origine: 'Suisse',
            categorie: 'Posture',
            couleur: 'Jaune, vert, blanc',
            description: 'Canari suisse apprécié pour sa posture élégante.',
            image: '~/assets/canaris/berner.jpg'
        },

        {
            id: 25,
            nom: 'Arlequin portugais',
            origine: 'Portugal',
            categorie: 'Posture',
            couleur: 'Panaché, rouge, blanc',
            description: 'Canari reconnaissable à son plumage panaché.',
            image: '~/assets/canaris/arlequin-portugais.jpg'
        }

    ];

    constructor(private readonly httpClient: HttpClient) {}

    // Identifiants fixes : ils restent associés aux races même si la liste est réordonnée.
    // Chaque lecture retourne des copies pour protéger les données du catalogue.
    getCanaris(): Observable<Canari[]> {
        return of(this.canaris).pipe(
            map(liste => liste.map(canari => ({ ...canari })))
        );
    }

    // Un identifiant inconnu produit undefined, sans modifier les données locales.
    getCanariById(id: number): Observable<Canari | undefined> {
        return this.getCanaris().pipe(
            map(liste => liste.find(canari => canari.id === id))
        );
    }

    // Construire les sélecteurs à partir du catalogue, sans modifier ses données.
    getSearchFilterOptions(): Observable<CanariFilterOptions> {
        const valeursUniques = (valeurs: string[]): string[] =>
            [...new Map(valeurs.map(valeur => [this.normaliser(valeur), valeur])).values()]
                .sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));

        return this.getCanaris().pipe(
            map(canaris => ({
                categories: valeursUniques(canaris.map(canari => canari.categorie)),
                origines: valeursUniques(canaris.map(canari => canari.origine)),
                couleurs: valeursUniques(canaris.flatMap(canari =>
                    canari.couleur.split(',').map(couleur => {
                        const valeur = couleur.trim().replace(/^principalement\s+/i, '');
                        return valeur.charAt(0).toUpperCase() + valeur.slice(1);
                    }).filter(Boolean)
                )),
            }))
        );
    }

    // Tous les critères renseignés doivent correspondre à la même race.
    searchCanaris(criteres: CanariSearchCriteria = {}): Observable<Canari[]> {
        const nom = this.normaliser(criteres.nom ?? '');
        const origine = this.normaliser(criteres.origine ?? '');
        const categorie = this.normaliser(criteres.categorie ?? '');
        const couleur = this.normaliser(criteres.couleur ?? '');

        return this.getCanaris().pipe(
            map(canaris => canaris.filter(canari =>
                (!nom || this.normaliser(canari.nom).includes(nom)) &&
                (!origine || this.normaliser(canari.origine) === origine) &&
                (!categorie || this.normaliser(canari.categorie) === categorie) &&
                (!couleur || this.normaliser(canari.couleur).includes(couleur))
            ))
        );
    }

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
