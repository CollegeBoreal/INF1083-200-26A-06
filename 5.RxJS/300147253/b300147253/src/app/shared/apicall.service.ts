import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Country } from './country';

interface CountryResponse {
  name: { common: string };
  capital?: string[];
}

@Injectable({ providedIn: 'root' })
export class ApicallService {
  constructor(private httpClient: HttpClient) {}

  searchCountryByName(name: string): Observable<Country[]> {
    // The API recognises the English name of the Algerian capital.
    const capital = name.toLowerCase() === 'alger' ? 'Algiers' : name;
    const url = 'https://countries.nexperts.nl/capital/' + encodeURIComponent(capital);

    return this.httpClient.get<CountryResponse[]>(url).pipe(
      map(data => data.map((country, id) => ({
        id,
        name: country.name.common,
        capital: country.capital?.[0] ?? '',
      }))),
      catchError(() => throwError(() => 'Capital not found!')),
    );
  }
}
