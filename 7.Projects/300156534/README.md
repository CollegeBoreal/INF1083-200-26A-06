# TP7 – Projects : Travel Explorer

**Cours :** INF1083 – Développement d’applications mobiles  
**Étudiant :** Oualid Salhi  
**Matricule :** 300156534  
**Date :** 1 décembre 2026

## 1. Présentation du projet

Travel Explorer est une application mobile qui permet de découvrir des destinations, de rechercher des pays, de gérer une liste de favoris et de consulter sa position géographique. J’ai repris mon application du TP6 pour ajouter une fonctionnalité de géolocalisation et personnaliser le menu.

## 2. Template et technologies

- Template : Drawer Navigation Angular (`drawer-navigation-ng`).
- NativeScript, Angular, TypeScript, HTML, SCSS et RxJS.
- Plateforme de test : Android, émulateur Pixel_9.

## 3. Plugins utilisés

| Plugin | Utilisation |
|---|---|
| `nativescript-ui-sidedrawer` | Menu latéral de navigation |
| `@nativescript/geolocation` | Récupération de la latitude et de la longitude |

## 4. Pages de l’application

| Page | Fonctionnalité |
|---|---|
| Accueil | Présentation et animation déclarative CSS |
| Destinations | Animation impérative TypeScript |
| Recherche | Recherche de pays via une API avec RxJS |
| Mes favoris | Ajout et suppression de destinations |
| Ma localisation | Affichage des coordonnées GPS |

L’application possède cinq pages, ce qui dépasse le minimum de trois pages demandé.

## 5. Réalisation et tests

J’ai copié le projet du TP6 dans le dossier du TP7, installé les dépendances avec `npm install`, puis lancé l’application avec `ns run android`.

Pour la géolocalisation, j’ai ajouté les permissions `ACCESS_FINE_LOCATION` et `ACCESS_COARSE_LOCATION` dans AndroidManifest.xml. J’ai utilisé une position simulée dans l’émulateur Android avec `adb emu geo fix -79.3832 43.6532`.

### Capture 1 – Lancement de Travel Explorer

J’ai compilé et lancé le projet mobile dans le répertoire du TP7.

![Lancement de Travel Explorer](images/capture-01.webp)

### Capture 2 – Installation du plugin

J’ai installé le plugin @nativescript/geolocation avec la commande ns plugin add.

![Installation du plugin](images/capture-02.webp)

### Capture 3 – Interface de localisation

J’ai créé une interface avec un bouton et deux champs pour les coordonnées.

![Interface de localisation](images/capture-03.webp)

### Capture 4 – Premier test GPS

Le premier test a échoué avec un délai d’attente dépassé.

![Premier test GPS](images/capture-04.webp)

### Capture 5 – Configuration de l’émulateur

J’ai ouvert les contrôles avancés de l’émulateur.

![Configuration de l’émulateur](images/capture-05.webp)

### Capture 6 – Configuration GPS

J’ai vérifié que le signal GPS était activé et préparé une position simulée.

![Configuration GPS](images/capture-06.webp)

### Capture 7 – Erreur de compilation

Une erreur XML est apparue après la modification du manifeste. J’ai ensuite nettoyé et validé le fichier avec PowerShell.

![Erreur de compilation](images/capture-07.webp)

### Capture 8 – Test GPS réussi

Après la correction du manifeste et la recompilation, les coordonnées simulées de Toronto sont affichées : 43.6531983 et -79.3832.

![Test GPS réussi](images/capture-08.webp)

### Capture 9 – Menu final

Le menu présente les cinq pages et la nouvelle entrée Ma localisation.

![Menu final](images/capture-09.webp)

## 6. Conclusion

J’ai réalisé une application mobile de cinq pages avec un menu latéral, des animations, une recherche de pays, des favoris et une fonctionnalité GPS. La compilation Android et le test de géolocalisation simulée ont réussi. Les avertissements Sass et les vulnérabilités signalées par npm restent à examiner. Le test GPS a été réalisé sur un émulateur et non sur un téléphone physique.
