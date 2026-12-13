import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { Country } from './country';

interface CountryResponse {
  name: { common: string };
  capital?: string[];
}

@Injectable({ providedIn: 'root' })
export class ApicallService {
  constructor(private httpClient: HttpClient) {}

  searchByCapital(value: string): Observable<Country[]> {
    const capital = value.trim().toLowerCase();

    return this.httpClient
      .get<CountryResponse[]>(`https://countries.nexperts.nl/capital/${encodeURIComponent(capital)}`)
      .pipe(
        timeout(8000),
        map((data) =>
          data.map((country) => ({
            name: country.name.common,
            capital: country.capital?.find((city) => city.toLowerCase() === capital) ?? country.capital?.[0] ?? '',
          }))
        ),
        catchError((error) => {
          if (error.status === 404) {
            return of<Country[]>([]);
          }

          return throwError(() => error);
        })
      );
  }
}
