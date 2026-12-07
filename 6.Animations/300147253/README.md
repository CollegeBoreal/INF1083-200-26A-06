# Devoir 6 – Animations NativeScript Angular

**Ameur Azzeddine** · **300147253**

INF1083 – Développement d’applications

## Introduction

Ce devoir présente deux façons d’animer une vue dans une application NativeScript Angular. Le projet utilise le modèle Drawer Navigation pour passer de Home à Browse à partir du menu latéral.

## Objectifs

- Animer la couleur d’un bouton avec des règles SCSS.
- Enchaîner plusieurs transformations sur une image avec l’API TypeScript de NativeScript.
- Vérifier les animations et la navigation sur Android avec l’émulateur Medium_Phone.

## Création du projet et commandes

Depuis le répertoire étudiant, le projet a été créé avec le modèle demandé par le professeur.

```powershell
ns create b300147253 --template @nativescript/template-drawer-navigation-ng
cd b300147253
ns run android
```

Le modèle récent fournit une icône de lancement Android. Elle est réutilisée comme ressource `icon` pour que le chemin `res://icon` du professeur fonctionne.

## Animation déclarative CSS

Dans Home, le bouton `{N}` porte la classe `background`. Le composant charge `home.component.scss` avec `styleUrls`. L’animation `bgAnimation` fait passer le fond du bouton du rouge au vert en deux secondes. La propriété `animation-fill-mode: forwards` maintient le dernier état.

## Animation impérative TypeScript

Dans Browse, le bouton **Animate** appelle `animate($any(cible))`. Cette adaptation locale du gabarit corrige le type `HTMLElement` inféré par Angular 22 pour la référence à la vue NativeScript. La méthode enchaîne huit étapes de 300 ms. Elle fait disparaître puis réapparaître l’image, la déplace de 200 unités sur chaque axe puis la ramène à son point de départ, la grossit cinq fois puis restaure son échelle et effectue une rotation de 180 degrés suivie d’un retour à zéro. La méthode écrit `Animation finished` lorsque la dernière étape se termine.

## Captures d’écran

### 1. Structure du projet

Le dossier étudiant ouvert dans l’explorateur de VS Code.

![1. Structure du projet](images/01-structure-projet.png)

### 2. Gabarit de Home

Le bouton `{N}` utilise la classe `background`.

![2. Gabarit de Home](images/02-home-html.png)

### 3. Animation SCSS

Les images clés et les propriétés de `bgAnimation`.

![3. Animation SCSS](images/03-home-scss.png)

### 4. Composant Home

Le décorateur charge la feuille de styles du composant.

![4. Composant Home](images/04-home-ts.png)

### 6. Home après l’animation

Sur Medium_Phone, le bouton `{N}` reste vert après le démarrage de Home.

![Bouton vert dans Home sur Medium_Phone](images/06-home-vert.png)

### 8. Gabarit de Browse

L’image cible et le bouton **Animate** dans le gabarit corrigé. Le bouton appelle `animate($any(cible))`.

![8. Gabarit de Browse](images/08-browse-html.png)

### 9. Animation TypeScript

Le début de la méthode montre la durée de 300 ms et les deux étapes qui modifient l’opacité.

![Début de la méthode animate dans Browse](images/09-browse-ts-debut.png)

La seconde capture montre les étapes de déplacement, d’agrandissement et de rotation, ainsi que le message de fin.

![9. Animation TypeScript](images/09-browse-ts.png)

## Résultats des tests

- `npm ls --depth=0` confirme l’installation des dépendances. La vérification TypeScript avec `tsc --noEmit` a réussi.
- `ns run android --device emulator-5554 --no-watch` a compilé le projet avec **Temurin 17.0.20.1**, installé l’APK sur **Medium_Phone** et démarré l’application. La console a confirmé le démarrage d’Angular en mode développement. Le JDK a été sélectionné via `JAVA_HOME` pour le processus de compilation. Le thème du modèle a émis des avertissements de dépréciation Sass.
- Le bouton de Home est vert à la fin de l’animation sur Medium_Phone. Une boîte Android « System UI isn't responding » avait bloqué un premier relevé et plusieurs demandes d’exécution ADB ont été rejetées. Le dernier redémarrage a permis de capturer l’état final. Les prises successives n’ont pas saisi l’état rouge, de sorte que le début de la transition et sa durée effective restent à vérifier visuellement.
- Le menu, la séquence Browse, le retour de l’image à son état initial et le message `Animation finished` restent à vérifier. La commande ADB pour ouvrir le menu et lancer Browse a été rejetée avant son exécution. Les captures 05, 07, 10, 11 et 12 restent à prendre.

## Conclusion

Home définit une animation de couleur dans sa feuille de styles. Browse enchaîne les transformations depuis son composant et rétablit les propriétés initiales de l’image à la fin de la séquence.
