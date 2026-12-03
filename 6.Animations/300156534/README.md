# INF1083 — TP6 : Animations

## Travel Explorer

**Étudiant :** Oualid Salhi  
**Matricule :** 300156534  
**Date :** 1 décembre 2026

## Objectif

Réaliser des animations déclaratives CSS et impératives TypeScript dans une application NativeScript Angular avec navigation latérale, puis réutiliser les fonctionnalités du TP RxJS.

## Réalisation

### Capture 01 — Vérification du projet RxJS

J’ai vérifié la structure de mon ancien projet afin de réutiliser ses fonctionnalités.

![Capture 01 — Vérification du projet RxJS](images/Screenshot%202026-12-01%20093655.webp)

### Capture 02 — Création du projet NativeScript

J’ai créé le projet b300156534 avec le modèle de navigation latérale.

![Capture 02 — Création du projet NativeScript](images/Screenshot%202026-12-01%20095132.webp)

### Capture 03 — Structure du projet

J’ai ouvert le projet dans Visual Studio Code et vérifié les composants.

![Capture 03 — Structure du projet](images/Screenshot%202026-12-01%20100002.webp)

### Capture 04 — Première exécution Android

J’ai compilé et lancé le projet sur l’émulateur Android.

![Capture 04 — Première exécution Android](images/Screenshot%202026-12-01%20101142.webp)

### Capture 05 — Personnalisation de Home

J’ai ajouté le titre Travel Explorer, une icône et un bouton.

![Capture 05 — Personnalisation de Home](images/Screenshot%202026-12-01%20101424.webp)

### Capture 06 — Animation déclarative CSS

J’ai configuré la classe background avec une animation de deux secondes.

![Capture 06 — Animation déclarative CSS](images/Screenshot%202026-12-01%20101637.webp)

### Capture 07 — Association du SCSS

J’ai associé home.component.scss au composant Home avec styleUrls.

![Capture 07 — Association du SCSS](images/Screenshot%202026-12-01%20101945.webp)

### Capture 08 — Résultat sur Android

La page d’accueil affiche le bouton animé et le thème de voyage.

![Capture 08 — Résultat sur Android](images/Screenshot%202026-12-01%20102109.webp)

### Capture 09 — Interface Browse

J’ai préparé la zone et le bouton de déclenchement de l’animation.

![Capture 09 — Interface Browse](images/Screenshot%202026-12-01%20102353.webp)

### Capture 10 — Animation impérative TypeScript

J’ai programmé une succession d’animations avec view.animate() et then().

![Capture 10 — Animation impérative TypeScript](images/Screenshot%202026-12-01%20102534.webp)

### Capture 11 — Affichage de l’avion

J’ai remplacé l’image par une icône d’avion visible sur Android.

![Capture 11 — Affichage de l’avion](images/Screenshot%202026-12-01%20103031.webp)

### Capture 12 — Identification de l’erreur

La compilation a signalé une incompatibilité entre HTMLElement et View.

![Capture 12 — Identification de l’erreur](images/Screenshot%202026-12-01%20103204.webp)

### Capture 13 — Correction et test

Après correction, la compilation ne signale plus cette erreur et la console affiche Animation finished. Des avertissements Sass subsistent.

![Capture 13 — Correction et test](images/Screenshot%202026-12-01%20103456.webp)

### Capture 14 — Intégration des services RxJS

J’ai copié les fichiers du dossier shared de mon ancien projet.

![Capture 14 — Intégration des services RxJS](images/Screenshot%202026-12-01%20103716.webp)

### Capture 15 — Programmation de la recherche

J’ai intégré la recherche de pays et la gestion du chargement et des erreurs.

![Capture 15 — Programmation de la recherche](images/Screenshot%202026-12-01%20104140.webp)

### Capture 16 — Interface de recherche

J’ai personnalisé la page Recherche et ajouté le bouton du menu latéral.

![Capture 16 — Interface de recherche](images/Screenshot%202026-12-01%20104303.webp)

### Capture 17 — Configuration du module Search

J’ai importé NativeScriptCommonModule et NativeScriptFormsModule dans SearchModule.

![Capture 17 — Configuration du module Search](images/Screenshot%202026-12-01%20104405.webp)

### Capture 18 — Recherche du Japon

Le résultat affiche Japan, Tokyo, Asia, la population, le drapeau et JPY.

![Capture 18 — Recherche du Japon](images/Screenshot%202026-12-01%20111028.webp)

### Capture 19 — Recherche du Canada

Le résultat affiche Canada, Ottawa, Americas, la population, le drapeau et CAD.

![Capture 19 — Recherche du Canada](images/Screenshot%202026-12-01%20111126.webp)

### Capture 20 — Gestion des favoris

J’ai ajouté les méthodes ajouterFavori et supprimerFavori dans FeaturedComponent.

![Capture 20 — Gestion des favoris](images/Screenshot%202026-12-01%20111632.webp)

### Capture 21 — Interface des favoris

J’ai intégré la liste des favoris et le bouton Supprimer.

![Capture 21 — Interface des favoris](images/Screenshot%202026-12-01%20111747.webp)

### Capture 22 — Destinations disponibles

La page affiche six destinations avec leurs drapeaux et les boutons Ajouter.

![Capture 22 — Destinations disponibles](images/Screenshot%202026-12-01%20112105.webp)

### Capture 23 — Ajout aux favoris

J’ai ajouté l’Algérie à la liste des favoris. J’ai également testé sa suppression, selon mon test rapporté.

![Capture 23 — Ajout aux favoris](images/Screenshot%202026-12-01%20112206.webp)

### Capture 24 — Menu latéral personnalisé

J’ai personnalisé le menu avec le nom de l’application, mon nom, mon matricule et les libellés en français.

![Capture 24 — Menu latéral personnalisé](images/Screenshot%202026-12-01%20112732.webp)

## Conclusion

J’ai intégré les deux types d’animations, la recherche de pays via une API et la gestion des favoris dans Travel Explorer. Les tests Android ont confirmé la recherche du Japon et du Canada ainsi que le fonctionnement de l’animation impérative. La compilation a réussi malgré des avertissements de dépréciation Sass.
