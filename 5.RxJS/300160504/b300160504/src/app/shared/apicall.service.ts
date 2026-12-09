import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Country } from './country';

@Injectable({
    providedIn: 'root'
})
export class ApicallService {

    constructor(private httpClient: HttpClient) {}

    // Retourne un Observable : les données arriveront plus tard (asynchrone)
    searchCountryByName(name: string): Observable<Country[]> {
        return this.httpClient
            .get<any[]>('https://countries.nexperts.nl/capital/' + encodeURIComponent(name))
            .pipe(
                // tap : regarder les données sans les modifier
                tap(data => console.log('Réponse brute : ' + data.length + ' résultat(s)')),

                // map : transformer la réponse de l'API en tableau de Country
                map((data: any[]) => data.map((c, i) => ({
                    id: i,
                    name: c.name && c.name.common ? c.name.common : '',
                    capital: c.capital ? c.capital[0] : '',
                    region: c.region || '',
                    population: c.population || 0,
                    flag: c.flag || '🏳️'
                } as Country))),

                // catchError : gérer l'erreur (ex. capitale introuvable)
                catchError(error => {
                    console.log('Erreur API : ' + (error.status || error));
                    return throwError(() => 'Capital not found!');
                })
            );
    }
}
