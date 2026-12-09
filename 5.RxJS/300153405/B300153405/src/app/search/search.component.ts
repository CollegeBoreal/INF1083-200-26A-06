import {
    Component,
    OnInit,
    ChangeDetectorRef,
    ElementRef,
    ViewChild
} from '@angular/core';

import { TextField } from '@nativescript/core';

import { ApicallService } from '../shared/apicall.service';
import { Canari } from '../shared/canari';

@Component({
    selector: 'Search',
    standalone: false,
    templateUrl: './search.component.html'
})
export class SearchComponent implements OnInit {

    @ViewChild('champRecherche')
    champRecherche?: ElementRef<TextField>;

    // Recherche
    nom = '';

    // Résultats
    canaris: Canari[] = [];

    // Messages
    message = '';

    // Chargement
    chargement = false;

    // Information scientifique
    nomScientifique = '';

    // Identifiant pour éviter les anciens résultats
    private rechercheId = 0;

    constructor(
        private readonly apiService: ApicallService,
        private readonly cd: ChangeDetectorRef
    ) {}

    ngOnInit(): void {}

    searchCanari(): void {

        // Lire directement le champ NativeScript
        const valeurChamp =
            this.champRecherche?.nativeElement.text;

        const recherche = String(
            valeurChamp ?? this.nom
        ).trim();

        this.nom = recherche;

        // Fermer le clavier
        this.champRecherche?.nativeElement.dismissSoftInput();

        // Nouvelle recherche
        const id = ++this.rechercheId;

        // Réinitialiser
        this.canaris = [];
        this.message = '';
        this.nomScientifique = '';
        this.chargement = false;

        // Champ vide
        if (!recherche) {

            this.message =
                'Veuillez entrer une race de canari.';

            this.cd.detectChanges();

            return;
        }

        // Commencer la recherche
        this.chargement = true;

        this.message = 'Recherche en cours...';

        this.cd.detectChanges();

        // Recherche RxJS
        this.apiService
            .searchCanariByName(recherche)
            .subscribe({

                next: (resultats: Canari[]) => {

                    if (id !== this.rechercheId) {
                        return;
                    }

                    // Affichage immédiat des résultats
                    this.canaris = [...resultats];

                    this.chargement = false;

                    if (resultats.length > 0) {

                        this.message =
                            resultats.length +
                            ' résultat(s) trouvé(s)';

                    } else {

                        this.message =
                            'Aucune race de canari trouvée !';
                    }

                    this.cd.detectChanges();

                    // Informations complémentaires HTTP
                    if (resultats.length > 0) {

                        this.apiService
                            .chargerNomScientifique()
                            .subscribe({

                                next: (nomScientifique: string) => {

                                    if (id !== this.rechercheId) {
                                        return;
                                    }

                                    this.nomScientifique =
                                        nomScientifique
                                            ? 'Espèce (GBIF) : ' +
                                              nomScientifique
                                            : '';

                                    this.cd.detectChanges();
                                },

                                error: (erreur) => {

                                    console.log(
                                        'Erreur HTTP :',
                                        erreur
                                    );
                                }
                            });
                    }

                },

                error: (erreur) => {

                    if (id !== this.rechercheId) {
                        return;
                    }

                    console.log(
                        'Erreur de recherche :',
                        erreur
                    );

                    this.chargement = false;

                    this.message =
                        'Une erreur est survenue pendant la recherche.';

                    this.cd.detectChanges();
                }

            });
    }
}