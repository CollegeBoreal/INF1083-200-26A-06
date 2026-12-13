# Animations · CSS et TypeScript

Collège Boréal · INF1083 · 300151863 · [Hannibalcarthage](https://github.com/Hannibalcarthage)

## Objectif

Comparer une animation CSS déclenchée à l’ouverture avec une animation pilotée par TypeScript. Le modèle @nativescript/template-drawer-navigation-ng utilise nativescript-ui-sidedrawer. Ouvrir le menu en haut à gauche pour passer de Home à Browse.

## Fonctionnement

Dans src/app/home, home.component.scss définit le passage du rouge au vert du bouton {N} en deux secondes, répété en boucle. La feuille de style est référencée par le composant.

Dans src/app/browse, la référence #cible désigne une image NativeScript. Le bouton Animate appelle animate avec cette vue. Chaque appel dure 300 ms. Les huit étapes masquent puis réaffichent la cible, la déplacent de 200 sur les deux axes puis la ramènent, multiplient sa taille par cinq puis la restaurent, la tournent de 180 degrés puis annulent la rotation. await préserve l’ordre. Le bouton reste désactivé pendant la séquence pour éviter deux mouvements concurrents.

Le modèle fournit ic_launcher.png dans mipmap. Une copie dans drawable-nodpi/icon.png rend disponible la ressource res://icon attendue dans l’exercice.

## Essais Android

Compilation et installation sur Pixel_Android_36. Le bouton de Home a été observé à deux phases de couleur différentes. Le tiroir ouvre Browse. Animate désactive le bouton pendant le déplacement de l’icône. La cible retrouve ensuite sa position et le message « Animation terminée » apparaît. Un nouvel appui relance la séquence. Le retour Android réaffiche Home. Les captures fixes ne mesurent pas la durée de chaque étape. Les avertissements de dépréciation Sass proviennent du thème fourni.

## Installation et exécution

Depuis le dossier contenant ce README, utiliser Node.js et npm avec NativeScript CLI, le JDK 17, le SDK Android et un émulateur démarré. Adapter le numéro de l’appareil si nécessaire.

```powershell
cd b300151863
npm install
adb devices
ns build android --no-hmr
ns run android --device emulator-5554 --no-hmr --no-watch
```

Le fichier nativescript.config.ts définit l’identifiant Android propre à cet exercice. Les dépendances et leurs versions figurent dans package.json.

## Captures du 13 décembre 2026

![Début de la transition](images/couleur.png)

![Bouton devenu vert](images/cycle.png)

![Tiroir de navigation](images/menu.png)

![Position de départ](images/avant.png)

![Déplacement pendant la séquence](images/mouvement.png)

![Retour à la position initiale](images/fin.png)

## Assistance déclarée

Exemple de tutorat préparé avec Codex à partir des consignes et des modèles du cours. Codex a adapté le code, effectué les essais décrits et rédigé cette documentation. La validation des conditions de remise et de l’usage de l’IA reste en attente.
