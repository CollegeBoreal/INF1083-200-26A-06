import { Component, OnInit, NO_ERRORS_SCHEMA } from '@angular/core';
import { NativeScriptCommonModule, NativeScriptFormsModule } from '@nativescript/angular';
import { ApicallService } from '../shared/apicall.service';
import { Country } from '../shared/country';

@Component({
    selector: 'Search',
    templateUrl: './search.component.html',
    standalone: true,
    imports: [NativeScriptCommonModule, NativeScriptFormsModule],
    schemas: [NO_ERRORS_SCHEMA]
})
export class SearchComponent implements OnInit {
    nomCapitale: string = 'Ottawa';
    pays: Array<Country> = [];

    constructor(private apiService: ApicallService) {}

    ngOnInit(): void {}

    rechercherCapitale() {
        this.apiService.searchCountryByName(this.nomCapitale).subscribe({
            next: (data: Country[]) => {
                this.pays = data;
            },
            error: () => {
                this.pays = [];
            }
        });
    }
}

