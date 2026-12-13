import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { ApicallService } from '../shared/apicall.service';
import { Country } from '../shared/country';

@Component({
  selector: 'Search',
  standalone: false,
  templateUrl: './search.component.html',
})
export class SearchComponent {
  private readonly api = inject(ApicallService);
  private readonly destroyRef = inject(DestroyRef);

  readonly countries = signal<Country[]>([]);
  readonly message = signal('');
  readonly loading = signal(false);

  searchCapital(value: string): void {
    if (this.loading()) return;

    const capital = (value ?? '').trim();
    this.countries.set([]);
    if (!capital) {
      this.message.set('Saisis une capitale.');
      return;
    }

    this.message.set('');
    this.loading.set(true);
    this.api.searchByCapital(capital).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: (countries) => {
        this.countries.set(countries);
        if (!countries.length) this.message.set('Aucun pays trouv\u00e9.');
      },
      error: () => this.message.set('La recherche a \u00e9chou\u00e9. R\u00e9essaie.'),
    });
  }
}
