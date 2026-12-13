import { Component, inject, signal } from '@angular/core';
import { ApicallService } from '../shared/apicall.service';
import { Country } from '../shared/country';

@Component({
  standalone: false,
  selector: 'Search',
  templateUrl: './search.component.html'
})
export class SearchComponent {
  name = '';
  countries = signal<Country[]>([]);
  message = signal('');
  busy = signal(false);
  private api = inject(ApicallService);

  searchCapital() {
    this.countries.set([]);
    if (!this.name.trim()) {
      this.message.set('Saisissez une capitale.');
      return;
    }
    this.message.set('Recherche…');
    this.busy.set(true);
    this.api.searchCapital(this.name).subscribe({
      next: data => {
        this.countries.set(data);
        console.log(JSON.stringify(data));
        this.message.set(data.length ? '' : 'Aucun résultat');
        this.busy.set(false);
      },
      error: error => {
        console.log('HTTP', error.status);
        this.message.set(error.status === 404 ? 'Capitale introuvable' : 'Service indisponible');
        this.busy.set(false);
      }
    });
  }
}