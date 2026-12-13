import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, timeout } from 'rxjs';
import { indexPays } from '../index-pays';

export interface Pays {
  code: string; nom: string; drapeau: string; capitale: string;
  population: string; langues: string; monnaie: string; continent: string;
}
interface Reponse {
  cca2:string; name:{common:string}; translations?:{fra?:{common:string}};
  flag?:string; capital?:string[]; population?:number; languages?:Record<string,string>;
  currencies?:Record<string,{name:string}>; continents?:string[];
}
const traduction:Record<string,string> = {
  Africa:'Afrique',Asia:'Asie',Europe:'Europe',Oceania:'Océanie',Antarctica:'Antarctique',
  'North America':'Amérique du Nord','South America':'Amérique du Sud',
  French:'français',English:'anglais',Japanese:'japonais',Arabic:'arabe',Spanish:'espagnol',
  German:'allemand',Italian:'italien',Portuguese:'portugais',Chinese:'chinois',Dutch:'néerlandais',
  Korean:'coréen',Russian:'russe',Turkish:'turc',Greek:'grec',Swedish:'suédois'
};
const normaliser = (s:string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-’']/g,' ').trim();
const texte = (liste:string[] = []) => liste.map(v=>traduction[v] || v).join(', ') || 'Non renseigné';

@Injectable({providedIn:'root'})
export class PaysService {
  private http = inject(HttpClient);
  trouver(s:string) {
    const q = normaliser(s);
    if (!q) return [];
    const exact = indexPays.filter(([,noms])=>noms.some(n=>normaliser(n)===q));
    return exact.length ? exact : indexPays.filter(([,noms])=>noms.some(n=>normaliser(n).includes(q)));
  }
  fiche(code:string):Observable<Pays> {
    return this.http.get<Reponse[]>('https://countries.nexperts.nl/'+encodeURIComponent(code)).pipe(
      timeout(12000),
      map(data=>{
        const p=data[0];
        if(!p?.cca2) throw new Error('Réponse vide');
        const monnaies=Object.entries(p.currencies || {}).map(([id,m])=>id+' · '+m.name);
        return {
          code:p.cca2, nom:p.translations?.fra?.common || p.name.common, drapeau:p.flag || p.cca2,
          capitale:p.capital?.join(', ') || 'Non renseignée',
          population:p.population == null ? 'Non renseignée' : String(p.population).replace(/\B(?=(\d{3})+(?!\d))/g,' '),
          langues:texte(Object.values(p.languages || {})), monnaie:monnaies.join(', ') || 'Non renseignée',
          continent:texte(p.continents)
        };
      })
    );
  }
}
