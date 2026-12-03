# Devoir 5 — Recherche de pays par capitale avec RxJS

**Ameur Azzeddine (300147253)** · Collège Boréal · INF1083 – Développement d’applications

## Introduction et objectifs

L’onglet **Search** d’une application NativeScript Angular permet de trouver un pays à partir de sa capitale. Le devoir met en pratique un formulaire piloté par le gabarit, une requête HTTP asynchrone et la transformation de la réponse avec RxJS.

## Réalisation

1. Création de `b300147253` avec le modèle de navigation par onglets du professeur.
2. Création du [modèle Country](b300147253/src/app/shared/country.ts) et du [service ApicallService](b300147253/src/app/shared/apicall.service.ts). Le modèle contient `id`, `name` et `capital`.
3. Ajout de `NativeScriptHttpClientModule` dans `AppModule` et de `NativeScriptFormsModule` dans `SearchModule`, selon la structure générée.
4. Liaison du champ par `[(ngModel)]`, du bouton par `(tap)` et de la liste par `[items]`. Le [composant Search](b300147253/src/app/search/search.component.ts) s’abonne au service et met à jour la liste ou le message.
5. Vérification de la compilation Angular, de l’API et des cinq cas par un test local de la logique du service et du composant. Génération de l’APK Android et installation sur l’émulateur.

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

## Résultats vérifiés

La compilation Angular et le déploiement sur Android ont réussi. Les réponses de l’API ont été contrôlées par des requêtes directes. Les cinq cas ont été testés localement avec le service et le composant du projet, en utilisant un transport HTTP simulé.

| Saisie | API en direct | Test local | Émulateur Android |
| --- | --- | --- | --- |
| Ottawa | HTTP 200, Canada / Ottawa | Canada / Ottawa | **Réussi** après appui manuel sur Search |
| Alger | `Alger` donne HTTP 404. `Algiers` donne HTTP 200, Algeria / Algiers | Algeria / Algiers | **Réussi** après appui manuel, confirmé par le journal Android |
| Paris | HTTP 200, France / Paris | France / Paris | **Réussi** après appui manuel, confirmé par le journal Android |
| NoSuchCapital987 | HTTP 404 | `Capital not found!`, liste vide | HTTP 404 et message dans le composant confirmés. Affichage de la version corrigée à vérifier |
| Champ vide | Aucun appel nécessaire | `Enter a capital.`, aucune requête émise | **Réussi**. Le thème affiche `Enter A Capital.` |

Sur `Medium_Phone`, les recherches manuelles Ottawa, Alger et Paris ont affiché les pays et capitales attendus. Le journal Android confirme les trois résultats. Voici la sortie pour Ottawa.

```json
[{"id":0,"name":"Canada","capital":"Ottawa"}]
```

Le test local avec un `Subject` RxJS confirme que le bouton est disponible avant la recherche, désactivé pendant l’attente et disponible après la réponse. Une partie de la fenêtre de l’émulateur était masquée par la barre des tâches Windows. Le déplacement de la fenêtre a rendu les onglets accessibles pour le test manuel.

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

### 5. Onglet Search avant la recherche

L’écran initial de l’émulateur montre le champ **Capital**, le bouton **Search** et les trois onglets.

![Onglet Search sur Android avant la recherche](images/android-avant-recherche.png)

### 6. Résultat Ottawa sur Android

Après avoir saisi Ottawa et appuyé sur **Search**, le `ListView` affiche le pays **Canada** et sa capitale **Ottawa**.

![Recherche Ottawa et résultat Canada / Ottawa sur Medium_Phone](images/android-ottawa.png)

### 7. Champ vide sur Android

Après l’appui sur **Search**, le champ présente toujours l’indication **Capital** et la liste reste vide. Le composant utilise le texte `Enter a capital.`, affiché par le thème sous la forme **Enter A Capital.**.

![Validation du champ Capital vide sur Medium_Phone](images/android-champ-vide.png)

### Capitale inexistante sur Android

Depuis le moteur Android, la requête `NoSuchCapital987` a renvoyé HTTP 404 et le corps `{"error":"Geen landen gevonden met deze hoofdstad"}`. L’inspecteur a trouvé le message `Capital not found!` dans le composant Search, avec une liste vide et `searching` à `false`. La chaîne HTTP, `catchError` et le callback `error` avaient donc traité la réponse, alors que le message restait absent à l’écran.

Le composant utilise la stratégie `OnPush` par défaut d’Angular 22. Le correctif appelle `ChangeDetectorRef.markForCheck()` dans `finalize`, après la mise à jour asynchrone de la liste ou du message. L’adresse de l’API, le service et la logique de traitement du professeur sont conservés.

```typescript
.pipe(finalize(() => {
  this.searching = false;
  this.changeDetector.markForCheck();
}))
```

La compilation Angular et les tests locaux du correctif ont réussi pour une réponse 404, une réponse Ottawa et un champ vide. La demande de déploiement du correctif sur `Medium_Phone` a été refusée avant exécution. La capture du message Android reste à prendre après le déploiement.

## Conclusion

Le devoir utilise `HttpClient` et RxJS pour convertir une réponse HTTP en résultats affichés dans une liste NativeScript. Ottawa, Alger et Paris sont confirmés sur Android, ainsi que la validation du champ vide. Pour une capitale introuvable, l’inspecteur a confirmé le traitement de l’erreur HTTP et a permis d’isoler le problème au rafraîchissement de l’écran. Le correctif est compilé et testé localement. Son déploiement Android et la capture finale restent à faire.
