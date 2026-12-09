# 300160504 – RxJS : appel d'API avec HttpClient et Observables

## 🎯 Objectif

Dans ce laboratoire, j'ai créé une application mobile **NativeScript + Angular à onglets**. Dans l'onglet **Search**, l'utilisateur tape le nom d'une **capitale** :

1. le composant appelle un **service Angular** (`ApicallService`) ;
2. le service envoie une requête **HTTP GET** à une API avec `HttpClient` ;
3. la réponse arrive sous forme d'**`Observable<Country[]>`** (RxJS) ;
4. des **opérateurs RxJS** (`tap`, `map`, `catchError`) transforment la réponse et gèrent les erreurs ;
5. les pays trouvés s'affichent dans un **`ListView`**.

▶️ Le code à exécuter se trouve dans le dossier [`b300160504`](b300160504).

| Fichier | Rôle |
|---|---|
| [`shared/country.ts`](b300160504/src/app/shared/country.ts) | Modèle de données `Country` |
| [`shared/apicall.service.ts`](b300160504/src/app/shared/apicall.service.ts) | Service qui appelle l'API et retourne un Observable |
| [`app.module.ts`](b300160504/src/app/app.module.ts) | Ajout de `NativeScriptHttpClientModule` |
| [`search/search.module.ts`](b300160504/src/app/search/search.module.ts) | Ajout de `NativeScriptFormsModule` (pour `ngModel`) |
| [`search/search.component.ts`](b300160504/src/app/search/search.component.ts) | Appel du service avec `subscribe` |
| [`search/search.component.html`](b300160504/src/app/search/search.component.html) | Champ de recherche, boutons et `ListView` |

---

## 1. Création du projet (patron à onglets)

```powershell
ns create b300160504 --template @nativescript/template-tab-navigation-ng
cd b300160504
ns run android
```

![ns create](images/01-ns-create.png)

Après la compilation (`Project successfully built`), l'application s'installe sur l'émulateur `emulator-5554`. Elle a **3 onglets** en bas : **Home** (liste d'items), **Browse** et **Search**.

![Compilation et onglet Home](images/02-build-home.png)

---

## 2. Le modèle `Country`

```typescript
export class Country {
    id: number;
    name: string;
    capital: string;
    region?: string;
    population?: number;
    flag?: string;
}
```

---

## 3. Le service `ApicallService` (HttpClient + RxJS)

Le service est **injectable** partout (`providedIn: 'root'`). La méthode `searchCountryByName()` ne retourne pas directement les données, mais un **Observable** : les données arriveront plus tard, quand le serveur aura répondu (programmation **asynchrone**).

```typescript
searchCountryByName(name: string): Observable<Country[]> {
    return this.httpClient
        .get<any[]>('https://countries.nexperts.nl/capital/' + encodeURIComponent(name))
        .pipe(
            tap(data => console.log('Réponse brute : ' + data.length + ' résultat(s)')),
            map((data: any[]) => data.map((c, i) => ({
                id: i,
                name: c.name.common,
                capital: c.capital ? c.capital[0] : '',
                region: c.region || '',
                population: c.population || 0,
                flag: c.flag || '🏳️'
            } as Country))),
            catchError(error => {
                console.log('Erreur API : ' + (error.status || error));
                return throwError(() => 'Capital not found!');
            })
        );
}
```

| Opérateur RxJS | Rôle dans mon service |
|---|---|
| `pipe()` | Enchaîne les opérateurs sur l'Observable |
| `tap()` | Regarde les données **sans les modifier** (ici : écrire le nombre de résultats dans la console) |
| `map()` | **Transforme** la réponse brute de l'API en tableau de `Country` |
| `catchError()` | **Attrape l'erreur** (ex. HTTP 404) et renvoie un message clair avec `throwError()` |

Pour que `HttpClient` fonctionne dans NativeScript, j'ai ajouté **`NativeScriptHttpClientModule`** dans `app.module.ts` :

```typescript
imports: [
  NativeScriptModule,
  NativeScriptHttpClientModule,
  AppRoutingModule
]
```

---

## 4. Le composant Search

Dans `search.module.ts`, j'ai ajouté **`NativeScriptFormsModule`** pour pouvoir utiliser `[(ngModel)]` sur le champ texte.

Dans `search.component.ts`, la méthode `searchCapital()` **s'abonne** (`subscribe`) à l'Observable du service. `next` reçoit les pays, et `error` reçoit l'erreur envoyée par `catchError` :

```typescript
this.apiService
    .searchCountryByName(capital)
    .subscribe({
        next: (data: Country[]) => {
            this.zone.run(() => {
                console.log(JSON.stringify(data));
                this.countries = [...data];
                this.message = data.length + ' pays trouvé(s) ✅';
                this.cdr.detectChanges();
            });
        },
        error: (err) => {
            this.zone.run(() => {
                this.countries = [];
                this.message = '❌ Capitale introuvable';
                this.cdr.detectChanges();
            });
        }
    });
```

`NgZone` et `ChangeDetectorRef` forcent Angular à **rafraîchir l'écran** quand la réponse asynchrone arrive.

Dans `search.component.html` :
- `[(ngModel)]="name"` relie le `TextField` à la propriété `name` (liaison **bidirectionnelle**) ;
- `(tap)="searchCapital()"` lance la recherche ;
- `[items]="countries"` affiche les résultats dans le `ListView`, avec le drapeau, le nom, la capitale, la région et la population ;
- un `ActivityIndicator` tourne pendant le chargement.

![Onglet Search](images/03-search-vide.png)

---

## 5. Tests

### ✅ Recherche « Paris »

L'API retourne **1 pays** : 🇫🇷 **France**, capitale Paris, région Europe.

![Recherche Paris](images/04-paris.png)

### ✅ Recherche « Ottawa »

L'API retourne 🇨🇦 **Canada**, capitale Ottawa, région Americas.

![Recherche Ottawa](images/05-ottawa.png)

### ❌ Recherche « xyz » (capitale inexistante)

L'API répond avec une erreur **404**. L'opérateur `catchError` l'attrape et l'application affiche **« ❌ Capitale introuvable »** au lieu de planter.

![Capitale introuvable](images/06-introuvable.png)

### 🖥️ Console

Dans la console de `ns run android`, on voit :
- `Réponse brute : 1 résultat(s)`, écrit par l'opérateur `tap` ;
- le tableau de `Country` transformé par `map` (France, puis Canada) ;
- `Erreur API : 404` puis `Capital not found!`, écrits par `catchError` pour « xyz ».

![Console](images/07-console.png)

---

## ▶️ Exécuter le projet

```powershell
cd b300160504
npm install
ns run android
```

---

## ✅ Conclusion

- J'ai créé une application NativeScript Angular **à onglets**.
- J'ai créé un **service** qui utilise `HttpClient` pour appeler une **API REST**.
- Le service retourne un **Observable** et utilise les opérateurs RxJS **`tap`**, **`map`** et **`catchError`**.
- Le composant **s'abonne** à l'Observable et affiche les pays dans un `ListView`.
- Les erreurs (404) sont gérées proprement, avec un message pour l'utilisateur.
