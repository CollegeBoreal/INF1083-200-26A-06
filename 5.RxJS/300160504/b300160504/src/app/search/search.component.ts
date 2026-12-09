import { ChangeDetectorRef, Component, NgZone, OnInit } from '@angular/core';
import { ApicallService } from '../shared/apicall.service';
import { Country } from '../shared/country';

@Component({
    selector: 'Search',
    standalone: false,
    templateUrl: './search.component.html'
})
export class SearchComponent implements OnInit {

    name: string = '';                    // lié au TextField avec [(ngModel)]
    countries: Array<Country> = [];       // affiché dans le ListView
    message: string = '';
    loading: boolean = false;

    constructor(
        private apiService: ApicallService,
        private cdr: ChangeDetectorRef,
        private zone: NgZone
    ) {}

    ngOnInit(): void {}

    searchCapital() {
        const capital = (this.name || '').trim();
        this.countries = [];

        if (!capital) {
            this.message = 'Entre le nom d\'une capitale.';
            return;
        }

        this.loading = true;
        this.message = 'Recherche de « ' + capital + ' »...';

        // subscribe : on s'abonne à l'Observable pour recevoir les données
        this.apiService
            .searchCountryByName(capital)
            .subscribe({
                next: (data: Country[]) => {
                    this.zone.run(() => {
                        console.log(JSON.stringify(data));
                        this.countries = [...data];
                        this.loading = false;
                        this.message = data.length + ' pays trouvé(s) ✅';
                        this.cdr.detectChanges();
                    });
                },
                error: (err) => {
                    this.zone.run(() => {
                        console.log(err);
                        this.countries = [];
                        this.loading = false;
                        this.message = '❌ Capitale introuvable';
                        this.cdr.detectChanges();
                    });
                }
            });
    }

    resetSearch() {
        this.name = '';
        this.countries = [];
        this.message = '';
        this.loading = false;
    }
}
