# Devoir 5 — Recherche de pays par capitale avec RxJS

**Ameur Azzeddine (300147253)** · Collège Boréal · INF1083 – Développement d’applications

## Introduction et objectifs

L’onglet **Search** d’une application NativeScript Angular permet de trouver un pays à partir de sa capitale. Le devoir met en pratique un formulaire piloté par le gabarit, une requête HTTP asynchrone et la transformation de la réponse avec RxJS.

## Réalisation

1. Création de `b300147253` avec le modèle de navigation par onglets du professeur.
2. Création du [modèle Country](b300147253/src/app/shared/country.ts) et du [service ApicallService](b300147253/src/app/shared/apicall.service.ts). Le modèle contient `id`, `name` et `capital`.
3. Ajout de `NativeScriptHttpClientModule` dans `AppModule` et de `NativeScriptFormsModule` dans `SearchModule`, selon la structure générée.
4. Liaison du champ par `[(ngModel)]`, du bouton par `(tap)` et de la liste par `[items]`. Le [composant Search](b300147253/src/app/search/search.component.ts) s’abonne au service et met à jour la liste ou le message.
5. Compilation Angular, installation sur Android et validation des recherches Ottawa, Paris et Alger sur Medium_Phone.

## Commandes

Création du projet, depuis `5.RxJS/300147253` dans PowerShell.

```powershell
ns.cmd create b300147253 --template @nativescript/template-tab-navigation-ng
Set-Location b300147253
code .
```

Vérification Angular effectuée depuis le projet.

```powershell
node node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js --noEmit
```

Commandes utilisées pour préparer, compiler et installer l’application Android sous Windows, depuis le projet. Utiliser le chemin du SDK et celui du JDK 17 installés sur la machine.

```powershell
npm.cmd ci
$env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android/Sdk'
$env:JAVA_HOME = 'C:/Program Files/Eclipse Adoptium/jdk-17.0.20.101-hotspot'
$env:Path = "$env:ANDROID_HOME/platform-tools;$env:JAVA_HOME/bin;$env:Path"
ns.cmd doctor android
ns.cmd run android --device emulator-5554 --justlaunch
```

## Fonctionnement de RxJS et de l’API

`HttpClient.get` fournit un observable. Quand le composant s’y abonne, la requête part vers `https://countries.nexperts.nl/capital/{capitale}`. L’opérateur `map` adapte la réponse au modèle `Country`. `catchError` transmet un message d’erreur au composant. `finalize` réactive le bouton à la fin de la requête.

L’API du professeur répond sans clé. Elle reconnaît `Algiers` et renvoie les libellés `Algeria` et `Algiers`. La saisie française `Alger` est convertie en `Algiers` avant l’appel.

```typescript
return this.httpClient.get<CountryResponse[]>(url).pipe(
  map(data => data.map((country, id) => ({
    id,
    name: country.name.common,
    capital: country.capital?.[0] ?? '',
  }))),
  catchError(() => throwError(() => 'Capital not found!')),
);
```

```html
<TextField class="input" hint="Capital" [(ngModel)]="name"></TextField>
<ListView row="1" [items]="countries">
```

## Résultats sur Android

Les trois recherches ont été exécutées manuellement sur `Medium_Phone`. Le journal Android a confirmé les pays et les capitales affichés.

| Saisie | Pays | Capitale affichée |
| --- | --- | --- |
| Ottawa | Canada | Ottawa |
| Paris | France | Paris |
| Alger | Algeria | Algiers |

Ces sorties JSON proviennent du journal Android.

```text
[{"id":0,"name":"Canada","capital":"Ottawa"}]
[{"id":0,"name":"France","capital":"Paris"}]
[{"id":0,"name":"Algeria","capital":"Algiers"}]
```

Les recherches Android ont été validées sur la version déployée. La version actuelle conserve le traitement des erreurs et appelle `markForCheck()` à la fin de la requête pour rafraîchir la vue. Ce dernier changement a été compilé et testé localement.

## Captures d’écran

### 1. Structure du projet dans Visual Studio Code

L’Explorateur présente les trois onglets du modèle et les dossiers `search` et `shared`.

![Structure du projet b300147253 dans Visual Studio Code](images/structure-vscode.png)

### 2. Modèle Country

Le modèle définit les trois propriétés utilisées dans les résultats.

![Fichier country.ts dans Visual Studio Code](images/country-ts.png)

### 3. Service HTTP et RxJS

Le service construit l’URL, interroge l’API et transforme les données par `map`.

![Service apicall.service.ts dans Visual Studio Code](images/apicall-service-ts.png)

### 4. Gabarit de l’onglet Search

Le champ **Capital** synchronise la saisie avec `name` via `[(ngModel)]`. Le bouton appelle `searchCapital()` au toucher, puis le `ListView` affiche les propriétés `name` et `capital` de chaque résultat.

![Extrait du gabarit Search dans Visual Studio Code](images/search-gabarit.png)

### 5. Page Home sur Android

La page **Home** affiche les éléments d’exemple du modèle à onglets. Les trois onglets **Home**, **Browse** et **Search** sont visibles au bas de l’écran.

![Page Home et barre de navigation du devoir RxJS sur Medium_Phone](images/android-home.png)

### 6. Page Browse sur Android

L’onglet **Browse** affiche l’écran d’exemple du modèle NativeScript à onglets.

![Page Browse sur Medium_Phone](images/android-browse.png)

### 7. Page Search avant la recherche

L’écran initial de l’émulateur montre le champ **Capital**, le bouton **Search** et les trois onglets.

![Onglet Search sur Android avant la recherche](images/android-avant-recherche.png)

### 8. Résultat Ottawa sur Android

Après avoir saisi Ottawa et appuyé sur **Search**, le `ListView` affiche le pays **Canada** et sa capitale **Ottawa**.

![Recherche Ottawa et résultat Canada / Ottawa sur Medium_Phone](images/android-ottawa.png)

### 9. Résultat Alger sur Android

Après la saisie de **Alger**, la liste affiche **Algeria** et **Algiers**, les libellés renvoyés par l’API.

![Recherche Alger et résultat Algeria / Algiers sur Medium_Phone](images/android-alger.png)

### 10. Résultat Paris sur Android

Après la saisie de **Paris**, la liste affiche le pays **France** et sa capitale **Paris**.

![Recherche Paris et résultat France / Paris sur Medium_Phone](images/android-paris.png)

## Conclusion

Le formulaire NativeScript Angular transmet la capitale au service HTTP. RxJS transforme la réponse en objets `Country` que le `ListView` affiche. Les recherches d’Ottawa, de Paris et d’Alger ont confirmé sur l’émulateur le fonctionnement de l’onglet **Search**, de la saisie au résultat affiché.
