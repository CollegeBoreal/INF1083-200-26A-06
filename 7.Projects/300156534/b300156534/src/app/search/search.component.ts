import { Component, OnInit } from '@angular/core';
import { RadSideDrawer } from 'nativescript-ui-sidedrawer';
import { Application } from '@nativescript/core';
import { ApicallService } from '../shared/apicall.service';
import { Country } from '../shared/country';

@Component({
    selector: 'Search',
    templateUrl: './search.component.html',
    standalone: false
})
export class SearchComponent implements OnInit {

    name: string = '';
    countries: Array<Country> = [];
    loading: boolean = false;
    message: string = '';

    constructor(
        private apiService: ApicallService
    ) {}

    ngOnInit(): void {}

    onDrawerButtonTap(): void {
        const sideDrawer = <RadSideDrawer>Application.getRootView();
        sideDrawer.showDrawer();
    }

    searchCountry() {

        if (!this.name.trim()) {
            this.message = 'Veuillez saisir un pays.';
            return;
        }

        this.loading = true;
        this.message = '';
        this.countries = [];

        this.apiService
            .searchCountryByName(this.name)
            .subscribe({
                next: (data: Country[]) => {
                    console.log(data);
                    this.countries = data;
                    this.loading = false;
                },
                error: (error) => {
                    this.message = 'Pays introuvable ou erreur réseau.';
                    this.loading = false;
                }
            });
    }
}