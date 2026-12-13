import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Country } from './country';

interface ApiCountry { name: { common: string }; capital?: string[] }

@Injectable({ providedIn: 'root' })
export class ApicallService {
  private http = inject(HttpClient);

  searchCapital(capital: string): Observable<Country[]> {
    const url = 'https://countries.nexperts.nl/capital/' + encodeURIComponent(capital.trim());
    return this.http.get<ApiCountry[]>(url).pipe(
      map(data => data.map((country, id) => ({
        id, name: country.name.common, capital: country.capital?.[0] ?? ''
      })))
    );
  }
}