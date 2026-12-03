import { ChangeDetectorRef, Component } from '@angular/core';
import { finalize } from 'rxjs/operators';
import { ApicallService } from '../shared/apicall.service';
import { Country } from '../shared/country';

@Component({
  standalone: false,
  selector: 'Search',
  templateUrl: './search.component.html',
})
export class SearchComponent {
  name = '';
  countries: Country[] = [];
  message = '';
  searching = false;

  constructor(
    private apiService: ApicallService,
    private changeDetector: ChangeDetectorRef,
  ) {}

  searchCapital(): void {
    const capital = this.name.trim();
    this.countries = [];

    if (!capital) {
      this.message = 'Enter a capital.';
      return;
    }

    this.message = '';
    this.searching = true;
    this.apiService.searchCountryByName(capital)
      .pipe(finalize(() => {
        this.searching = false;
        this.changeDetector.markForCheck();
      }))
      .subscribe({
        next: countries => {
          console.log(JSON.stringify(countries));
          this.countries = countries;
          this.message = countries.length ? '' : 'Capital not found!';
        },
        error: message => {
          this.message = message;
        },
      });
  }
}
