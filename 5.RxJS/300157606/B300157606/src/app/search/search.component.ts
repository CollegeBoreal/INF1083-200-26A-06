import { Component, OnInit } from '@angular/core';
import { ApicallService } from '../shared/apicall.service';
import { Country } from '../shared/country';

@Component({
    selector: 'Search',
    templateUrl: './search.component.html',
    standalone: false
})
export class SearchComponent implements OnInit {

    name: string = '';
    countries: Country[] = [];
    message: string = '';
    loading: boolean = false;

    constructor(private apiService: ApicallService) {}

    ngOnInit(): void {}

    searchCapital(): void {

        this.message = '';
        this.countries = [];

        if (!this.name.trim()) {
            this.message = 'Veuillez saisir une capitale.';
            return;
        }

        this.loading = true;

        this.apiService.searchCountryByName(this.name)
            .subscribe({
                next: (data: Country[]) => {
                    console.log('Capitale recherchée :', this.name);
                    console.log('Résultats :', JSON.stringify(data));

                    this.countries = data;
                    this.loading = false;

                    if (data.length === 0) {
                        this.message = 'Aucun pays trouvé.';
                    }
                },
                error: (error) => {
                    console.log('Erreur :', error);
                    this.message = 'Recherche impossible. Vérifiez la capitale ou la connexion.';
                    this.loading = false;
                }
            });
    }
}