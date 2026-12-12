import {
    Component,
    OnInit,
    OnDestroy,
    ChangeDetectorRef,
    ElementRef,
    ViewChild
} from '@angular/core';
import { TextField } from '@nativescript/core';
import { action } from '@nativescript/core/ui/dialogs';
import { Subscription } from 'rxjs';

import { ApicallService } from '../shared/apicall.service';
import { Canari } from '../shared/canari';
import { NavigationService } from '../shared/navigation.service';

type FiltreRecherche = 'categorie' | 'origine' | 'couleur';

@Component({
    selector: 'Search',
    standalone: false,
    templateUrl: './search.component.html',
    styleUrls: ['./search.component.css']
})
export class SearchComponent implements OnInit, OnDestroy {
    @ViewChild('champRecherche')
    champRecherche?: ElementRef<TextField>;

    nom = '';
    categorie = '';
    origine = '';
    couleur = '';

    categories: string[] = ['Toutes'];
    origines: string[] = ['Tous les pays'];
    couleurs: string[] = ['Toutes les couleurs'];

    canaris: Canari[] = [];
    message = '';
    chargement = false;
    nomScientifique = '';

    private rechercheId = 0;
    private detruit = false;
    private readonly subscriptions = new Subscription();
    private rechercheEnCours = new Subscription();

    constructor(
        private readonly apiService: ApicallService,
        private readonly cd: ChangeDetectorRef,
        public readonly navigation: NavigationService
    ) {}

    ngOnInit(): void {
        this.subscriptions.add(
            this.apiService.getSearchFilterOptions().subscribe(options => {
                this.categories = ['Toutes', ...options.categories];
                this.origines = ['Tous les pays', ...options.origines];
                this.couleurs = ['Toutes les couleurs', ...options.couleurs];
                this.cd.detectChanges();
            })
        );

        this.searchCanari();
    }

    async choisirFiltre(filtre: FiltreRecherche): Promise<void> {
        this.champRecherche?.nativeElement.dismissSoftInput();

        const options = {
            categorie: this.categories,
            origine: this.origines,
            couleur: this.couleurs
        }[filtre];
        const titres = {
            categorie: 'Choisir une catégorie',
            origine: 'Choisir un pays d’origine',
            couleur: 'Choisir une couleur'
        };

        const choix = await action({
            title: titres[filtre],
            cancelButtonText: 'Annuler',
            actions: options,
            cancelable: true
        });

        // Annuler une sélection ne modifie pas les critères en cours.
        if (this.detruit || !options.includes(choix)) {
            return;
        }

        this[filtre] = choix === options[0] ? '' : choix;
        this.cd.detectChanges();
    }

    searchCanari(): void {
        if (this.detruit) {
            return;
        }

        // Conserver la lecture directe du champ, déjà validée sur Android.
        const valeurChamp = this.champRecherche?.nativeElement.text;
        this.nom = String(valeurChamp ?? this.nom).trim();
        this.champRecherche?.nativeElement.dismissSoftInput();

        const id = ++this.rechercheId;
        this.rechercheEnCours.unsubscribe();
        this.rechercheEnCours = new Subscription();

        this.canaris = [];
        this.message = 'Recherche en cours...';
        this.nomScientifique = '';
        this.chargement = true;
        this.cd.detectChanges();

        this.rechercheEnCours.add(
            this.apiService.searchCanaris({
                nom: this.nom,
                categorie: this.categorie,
                origine: this.origine,
                couleur: this.couleur
            }).subscribe({
                next: (resultats: Canari[]) => {
                    if (id !== this.rechercheId) {
                        return;
                    }

                    // Les résultats locaux s'affichent sans attendre GBIF.
                    this.canaris = [...resultats];
                    this.chargement = false;
                    this.message = resultats.length > 0
                        ? ''
                        : 'Aucune race de canari ne correspond à ces critères.';
                    this.cd.detectChanges();

                    if (resultats.length > 0) {
                        this.chargerInformationsScientifiques(id);
                    }
                },
                error: (erreur) => {
                    if (id !== this.rechercheId) {
                        return;
                    }

                    console.log('Erreur de recherche :', erreur);
                    this.chargement = false;
                    this.message = 'Une erreur est survenue pendant la recherche.';
                    this.cd.detectChanges();
                }
            })
        );
    }

    reinitialiser(): void {
        this.nom = '';
        this.categorie = '';
        this.origine = '';
        this.couleur = '';

        // Éviter qu'une ancienne valeur native remplace le nom réinitialisé.
        if (this.champRecherche) {
            this.champRecherche.nativeElement.text = '';
        }

        this.searchCanari();
    }

    ngOnDestroy(): void {
        this.detruit = true;
        ++this.rechercheId;
        this.rechercheEnCours.unsubscribe();
        this.subscriptions.unsubscribe();
    }

    private chargerInformationsScientifiques(id: number): void {
        this.rechercheEnCours.add(
            this.apiService.chargerNomScientifique().subscribe({
                next: (nomScientifique: string) => {
                    if (id !== this.rechercheId) {
                        return;
                    }

                    this.nomScientifique = nomScientifique
                        ? 'Espèce (GBIF) : ' + nomScientifique
                        : '';
                    this.cd.detectChanges();
                },
                error: (erreur) => {
                    // Une erreur HTTP ne doit pas effacer les résultats locaux.
                    console.log('Erreur HTTP :', erreur);
                }
            })
        );
    }
}
