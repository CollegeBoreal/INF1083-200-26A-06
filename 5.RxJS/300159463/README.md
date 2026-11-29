
# Laboratoire 5 – RxJS

## 🇩🇿 Découvrir la Kabylie

**Matricule :** 300159463  
**Cours :** INF1083  

## 1. Introduction

Dans ce laboratoire, j'ai développé une application mobile permettant de rechercher des villes de la Kabylie, une région située au nord de l'Algérie.

J'ai personnalisé le projet afin de découvrir différentes villes kabyles, comme Tizi Ouzou, Béjaïa et Azazga.

L'application utilise RxJS pour gérer les requêtes HTTP et récupérer les informations géographiques depuis une API externe.

## 2. Objectifs

- Créer une application mobile avec NativeScript et Angular.
- Utiliser les Observables de RxJS.
- Effectuer des requêtes HTTP avec HttpClient.
- Récupérer et filtrer les données provenant d'une API.
- Afficher les résultats de recherche sur Android.

## 3. Création du projet

J'ai créé un projet NativeScript avec le modèle de navigation par onglets en utilisant la commande suivante :

```powershell
ns create b300159463 --template @nativescript/template-tab-navigation-ng
```

![Création du projet](images/01-projet.png)

## 4. Création de la classe Ville

J'ai créé le fichier `ville.ts` dans le dossier `shared`.

Cette classe permet de représenter une ville avec quatre propriétés :

- id : identifiant de la ville.
- nom : nom de la ville.
- wilaya : wilaya de la ville.
- description : informations géographiques.

![Classe Ville](images/02-ville.png)

## 5. Création du service RxJS

J'ai créé le fichier `ville.service.ts` pour effectuer les requêtes HTTP et récupérer les informations des villes.

Ce service utilise :

- HttpClient pour communiquer avec une API.
- HttpParams pour définir les paramètres de recherche.
- Observable pour gérer les données asynchrones.
- map pour transformer les résultats.

Initialement, j'ai utilisé l'API Nominatim d'OpenStreetMap.

![Service RxJS initial](images/03-service-initial.png)

Après avoir rencontré une erreur 403 Forbidden, j'ai remplacé cette API par Open-Meteo Geocoding.

La nouvelle API permet de rechercher des villes algériennes et de filtrer les résultats selon les wilayas sélectionnées.

## 6. Configuration de HttpClient

Dans le fichier `app.module.ts`, j'ai ajouté NativeScriptHttpClientModule afin de permettre à l'application d'effectuer des requêtes HTTP.

![Configuration HttpClient](images/04-httpclient.png)

## 7. Création de l'interface utilisateur

Dans le fichier `search.component.html`, j'ai créé une interface contenant :

- Le titre Découvrir la Kabylie.
- Un champ de saisie du nom de la ville.
- Un bouton Rechercher.
- Un message d'information ou d'erreur.
- Une liste permettant d'afficher les résultats.

![Interface utilisateur](images/05-interface.png)

## 8. Configuration du module Search

Dans le fichier `search.module.ts`, j'ai ajouté NativeScriptFormsModule pour permettre la liaison entre le champ de saisie et le composant Angular avec ngModel.

J'ai également corrigé une erreur Angular NG6008 en ajoutant `standalone: false` dans le composant SearchComponent.

![Configuration du module Search](images/06-module.png)

## 9. Exécution sur Android

J'ai utilisé Android Studio et l'émulateur Pixel 10a pour tester mon application.

Pour lancer le projet, j'ai utilisé la commande :

```powershell
ns run android
```

J'ai rencontré quelques problèmes de connexion avec l'émulateur. J'ai utilisé ADB et effectué un démarrage à froid pour résoudre les problèmes de démarrage.

## 10. Résultat final

Après avoir corrigé les erreurs, j'ai testé la recherche de la ville de Tizi Ouzou.

L'application affiche correctement :

- Nom : Tizi-Ouzou.
- Wilaya : Wilaya de Tizi Ouzou.
- Description : Tizi-Ouzou, Wilaya de Tizi Ouzou, Algérie.

![Résultat final sur Android](images/07-resultat.png)

## 11. Conclusion

Ce laboratoire m'a permis de mieux comprendre le fonctionnement de RxJS, des Observables et des requêtes HTTP dans une application mobile NativeScript.

J'ai également appris à intégrer une API externe, à filtrer les données et à résoudre des erreurs liées à Angular et à Android.

Grâce à cette application, j'ai pu mettre en pratique les notions du cours tout en valorisant la région de la Kabylie et ses villes.

## 12. Références

- https://nativescript.org/
- https://angular.dev/
- https://rxjs.dev/
- https://open-meteo.com/

---

Réalisé par : 300159463 🇩🇿
