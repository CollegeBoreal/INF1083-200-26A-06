import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { Country } from './country';

@Injectable({
    providedIn: 'root'
})
export class ApicallService {

    constructor(private httpClient: HttpClient) {}

    searchCountryByName(name: string): Observable<Country[]> {
        return this.httpClient
            .get<any[]>(
                'https://countries.nexperts.nl/name/' + encodeURIComponent(name.trim())
            )
            .pipe(
                timeout(10000),
                map((data: any[]) => data.map((c, i) => ({
                    id: i,
                    name: c.name.common,
                    capital: c.capital ? c.capital[0] : '',
                    region: c.region,
                    population: c.population,
                    flag: 'https://flagcdn.com/w320/' + c.cca2.toLowerCase() + '.png',
                    currency: Object.keys(c.currencies || {}).join(', ')
                } as Country))),
                catchError(error => {
                    return throwError(
                        () => 'Pays introuvable !'
                    );
                })
            );
    }
}