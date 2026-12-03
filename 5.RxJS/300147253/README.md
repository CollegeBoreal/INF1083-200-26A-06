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
ns.cmd build android
& "$env:ANDROID_HOME/platform-tools/adb.exe" -s emulator-5554 install -r platforms/android/app/build/outputs/apk/debug/app-debug.apk
& "$env:ANDROID_HOME/platform-tools/adb.exe" -s emulator-5554 shell am start -W -n org.nativescript.b300147253/com.tns.NativeScriptActivity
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

La compilation Angular a réussi. Les réponses de l’API ont été contrôlées par des requêtes directes. Les cinq cas ont aussi été testés avec le service et le composant du projet en utilisant un transport HTTP simulé localement.

| Saisie | Résultat de l’API en direct | Résultat du test local |
| --- | --- | --- |
| Ottawa | HTTP 200, Canada / Ottawa | Canada / Ottawa |
| Alger | `Alger` donne HTTP 404. L’alias `Algiers` donne HTTP 200, Algeria / Algiers | Algeria / Algiers |
| Paris | HTTP 200, France / Paris | France / Paris |
| NoSuchCapital987 | HTTP 404 | `Capital not found!`, liste vide |
| Champ vide | Aucun appel nécessaire | `Enter a capital.`, aucune requête émise |

Le diagnostic a reconnu le SDK, adb et le JDK 17. NativeScript a installé le runtime Android 9.1.3 et généré l’APK de débogage. Sur `Medium_Phone`, la session ADB a atteint Search, observé `Ottawa` dans le champ et trouvé le bouton activé. Après l’appui automatisé et cinq contrôles, aucun pays ni message d’erreur ne figurait dans les éléments visibles. Le journal JavaScript contenait le message de démarrage Angular et aucune ligne de résultat. La demande de diagnostic suivante a été refusée avant exécution. Le tableau ci-dessus présente les requêtes directes à l’API et les tests locaux, sans attribuer ces résultats à l’émulateur.

Un test local a maintenu la réponse Ottawa en attente avec un `Subject` RxJS. Le bouton est disponible avant la recherche, indisponible pendant l’attente et à nouveau disponible après la réponse. Le tableau lié au `ListView` contient alors Canada et Ottawa. Ce test couvre la logique du composant. La vérification du rendu et du bouton natif reste à faire sur Android.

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

### Vérification manuelle des résultats Android

Le contrôle ADB a identifié l’émulateur `Medium_Phone` sous `emulator-5554`, avec Android démarré et l’activité du devoir au premier plan. Dans le bac à sable, ADB échoue à l’initialisation avec `Cannot mkdir '\.android': Permission denied`. Hors du bac à sable, la connexion a été confirmée. L’accès à la commande de diagnostic de l’appui sur **Search** a ensuite été refusé. La cause du résultat manquant après l’appui automatisé reste à déterminer.

Une nouvelle requête HTTPS directe depuis Windows a renvoyé HTTP 200 avec le type `application/json; charset=utf-8` et un seul résultat, Canada / Ottawa. Après un appui court et un appui tactile de durée contrôlée sur Android, le bouton était toujours activé et la liste ne contenait aucun résultat. Le journal JavaScript ne présentait ni résultat ni erreur de requête. La hiérarchie Android confirme que le bouton est cliquable et que la liste commence sous le bouton. Ces observations ne permettent pas de savoir si le gestionnaire Angular a reçu l’événement ou si une requête a quitté l’émulateur.

Une mesure supplémentaire de la distribution des entrées a montré `DispatchEnabled: true` et `DispatchFrozen: false`. Après l’injection de `DOWN`, `dumpsys input` indiquait encore `TouchStates: <no displays touched>`. Après `UP`, le bouton était activé, Ottawa restait saisi et le journal ne montrait que le démarrage Angular. Ce constat concerne l’appui injecté. Pour comparer avec un clic réel, ouvrir l’AVD dans une fenêtre via Android Studio, puis refaire le test manuellement. Si le clic visible échoue aussi, utiliser les points d’arrêt indiqués ci-dessous.

La vérification groupée a confirmé `emulator-5554` à l’état `device`, l’AVD `Medium_Phone` et `HTTP 200: Canada / Ottawa` depuis Windows. Les appuis ADB ont ouvert **Browse**, puis **Search**. Après l’appui sur le bouton **Search**, le champ affichait toujours Ottawa et le bouton était activé. Aucun pays ne figurait dans la liste ni dans le journal. Le contrôle s’est arrêté avec `Screen does not show: Canada`. La navigation prouve que les appuis ADB peuvent atteindre l’application. Le test ne permet pas de dire si l’appui sur ce bouton atteint `searchCapital()` ou si la recherche s’interrompt ensuite.

Depuis une session PowerShell Windows habituelle, ouvrir l’émulateur et vérifier sa connexion.

```powershell
$adb = Join-Path $env:LOCALAPPDATA 'Android/Sdk/platform-tools/adb.exe'
& $adb devices -l
& $adb -s emulator-5554 emu avd name
& $adb -s emulator-5554 shell am start -W -n org.nativescript.b300147253/com.tns.NativeScriptActivity
```

Dans **Search**, saisir Ottawa et appuyer sur le bouton. Vérifier que la liste affiche Canada et Ottawa. Si le résultat manque, relever l’état du bouton et consulter le journal de l’application.

```powershell
$appPid = (& $adb -s emulator-5554 shell pidof org.nativescript.b300147253).Trim()
& $adb -s emulator-5554 logcat -d --pid=$appPid -s JS AndroidRuntime
```

Le paquet Android compilé contient l’écouteur `tap` qui appelle `searchCapital()` et la liaison `items` sur `countries`. Le test comparatif des onglets et du bouton n’a pas démarré, car la demande d’exécution a été refusée. Dans une session interactive, essayer d’abord **Browse**, revenir à **Search**, puis appuyer sur le bouton avec Ottawa saisi. Si les onglets réagissent, placer un point d’arrêt à l’entrée de `searchCapital()`, puis dans les callbacks `next` et `error` après avoir lancé `ns.cmd debug android`.

Si le résultat est visible, prendre la capture de l’écran courant depuis ADB. Dans cet exemple, PowerShell est placé à la racine de la copie Git dédiée.

```powershell
& $adb -s emulator-5554 shell screencap -p /sdcard/rxjs-ottawa.png
& $adb -s emulator-5554 pull /sdcard/rxjs-ottawa.png 5.RxJS/300147253/images/android-ottawa.png
```

Répéter pour `Alger`, `Paris`, `NoSuchCapital987` et un champ vide, en donnant un nom distinct à chaque capture. Vérifier le résultat ou le message réellement affiché avant de le reporter dans le tableau.

## Conclusion

Le service transforme la réponse HTTP en une liste de pays exploitable par le composant. Les tests locaux confirment la mise à jour des résultats, le traitement d’une capitale introuvable et la validation d’une saisie vide. La vérification sur Android permettra de confirmer le rendu et les interactions natives.
