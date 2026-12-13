# NativeScript · Hello World

Collège Boréal · INF1083 · 300151863 · [Hannibalcarthage](https://github.com/Hannibalcarthage)

Bonjour.

## Objectif

Lancer une première application NativeScript Angular et afficher une liste personnalisée. Le projet B300151863 reprend le modèle Hello World (@nativescript/template-blank-ng). Le thème retenu est celui des capitales.

## Du code à l’écran

Le point d’entrée src/main.ts démarre Angular. Dans src/app, app.routes.ts associe le chemin vide à HomeComponent. La propriété villes de home/home.component.ts contient les données. Dans home.component.html, @for crée un Label par capitale et $index fournit la position de départ, qui commence à zéro. La classe .ville de home.css définit la présentation.

Pour s’exercer, ajouter une capitale au tableau, relancer puis vérifier le nombre et l’ordre des lignes.

## Essais Android

Compilation et installation sur Pixel_Android_36. Le démarrage à froid a abouti. L’écran affiche Hello World! dans la barre de titre et les trois capitales dans l’ordre attendu, Ottawa, Paris et Tunis. Le gabarit utilise des balises Label explicitement fermées pour éviter l’erreur NG5002 rencontrée dans l’atelier préparatoire.

## Installation et exécution

Depuis le dossier contenant ce README, utiliser Node.js et npm avec NativeScript CLI, le JDK 17, le SDK Android et un émulateur démarré. Adapter le numéro de l’appareil si nécessaire.

```powershell
cd B300151863
npm install
adb devices
ns build android --no-hmr
ns run android --device emulator-5554 --no-hmr --no-watch
```

Le fichier nativescript.config.ts définit l’identifiant Android propre à cet exercice. Les dépendances et leurs versions figurent dans package.json.

## Captures du 13 décembre 2026

![Liste des trois capitales sur Android](images/accueil.png)

## Assistance déclarée

Exemple de tutorat préparé avec Codex à partir des consignes et des modèles du cours. Codex a adapté le code, effectué les essais décrits et rédigé cette documentation. La validation des conditions de remise et de l’usage de l’IA reste en attente.
