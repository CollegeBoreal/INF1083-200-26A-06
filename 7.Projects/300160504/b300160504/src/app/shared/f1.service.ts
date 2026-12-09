import { HttpClient } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { Observable, throwError } from 'rxjs'
import { catchError, map } from 'rxjs/operators'

export interface Pilote {
  position: number
  nom: string
  code: string
  nationalite: string
  ecurie: string
  points: number
  victoires: number
}

export interface Course {
  manche: number
  nom: string
  circuit: string
  ville: string
  pays: string
  date: string
}

// API publique et gratuite (successeur d'Ergast), sans clé
const API = 'https://api.jolpi.ca/ergast/f1/current'

@Injectable({ providedIn: 'root' })
export class F1Service {
  constructor(private http: HttpClient) {}

  // Classement des pilotes de la saison en cours
  getClassementPilotes(): Observable<{ saison: string; manche: string; pilotes: Pilote[] }> {
    return this.http.get<any>(API + '/driverstandings.json').pipe(
      map((rep) => {
        const liste = rep.MRData.StandingsTable.StandingsLists[0]
        return {
          saison: liste.season,
          manche: liste.round,
          pilotes: liste.DriverStandings.map((d: any) => ({
            position: +d.position,
            nom: d.Driver.givenName + ' ' + d.Driver.familyName,
            code: d.Driver.code || '',
            nationalite: d.Driver.nationality,
            ecurie: d.Constructors && d.Constructors.length ? d.Constructors[0].name : '',
            points: +d.points,
            victoires: +d.wins,
          } as Pilote)),
        }
      }),
      catchError((err) => {
        console.log('Erreur API classement : ' + (err.status || err))
        return throwError(() => 'Impossible de charger le classement')
      })
    )
  }

  // Calendrier des courses de la saison en cours
  getCalendrier(): Observable<Course[]> {
    return this.http.get<any>(API + '.json').pipe(
      map((rep) =>
        rep.MRData.RaceTable.Races.map((r: any) => ({
          manche: +r.round,
          nom: r.raceName,
          circuit: r.Circuit.circuitName,
          ville: r.Circuit.Location.locality,
          pays: r.Circuit.Location.country,
          date: r.date,
        } as Course))
      ),
      catchError((err) => {
        console.log('Erreur API calendrier : ' + (err.status || err))
        return throwError(() => 'Impossible de charger le calendrier')
      })
    )
  }
}
