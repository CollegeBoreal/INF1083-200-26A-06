



# Laboratoire 5 – RxJS

## 🇩🇿 Découvrir la Kabylie

**Matricule :** 300159463  
**Cours :** INF1083  
**Projet :** b300159463

## Introduction

Dans ce laboratoire, j'ai développé une application mobile avec NativeScript, Angular et RxJS permettant de rechercher des villes de la Kabylie, une région située au nord de l'Algérie.

J'ai choisi de personnaliser mon application pour découvrir les villes kabyles et afficher leurs informations géographiques à partir d'une API externe.

## 1. Création du projet NativeScript

J'ai créé mon projet en utilisant le modèle de navigation par onglets.

![Création du projet]

<img width="676" height="702" alt="Capture d’écran 2026-11-12 101302" src="https://github.com/user-attachments/assets/4973773c-3057-467a-bb00-2263247377a6" />


## 2. Création de la classe Ville

J'ai créé le fichier `ville.ts` dans le dossier `shared`.

Cette classe contient quatre propriétés : l'identifiant, le nom, la wilaya et la description de la ville.

![Classe Ville]

<img width="678" height="720" alt="Capture d’écran 2026-11-12 113111" src="https://github.com/user-attachments/assets/e2258037-fb42-4aed-9462-14f4750a832a" />


## 3. Création du service RxJS

J'ai créé le fichier `ville.service.ts` pour récupérer les informations des villes à partir d'une API externe.

J'ai utilisé HttpClient, HttpParams, Observable et l'opérateur map de RxJS pour récupérer, filtrer et transformer les données.

<img width="671" height="715" alt="Capture d’écran 2026-11-19 095305" src="https://github.com/user-attachments/assets/74cab295-cb10-49a7-aa53-7b622bb23c60" />


Initialement, j'ai utilisé l'API Nominatim d'OpenStreetMap. Après avoir rencontré une erreur 403 Forbidden, j'ai remplacé cette API par Open-Meteo Geocoding.

## 4. Configuration du module HTTP

J'ai ajouté NativeScriptHttpClientModule dans le fichier `app.module.ts` pour permettre à mon application d'effectuer des requêtes HTTP.

<img width="1365" height="717" alt="Capture d’écran 2026-11-19 095655" src="https://github.com/user-attachments/assets/4b627b27-345c-421e-a3a9-4518d5610c95" />

## 5. Création de l'interface utilisateur

J'ai personnalisé le fichier `search.component.html` pour créer une interface de recherche des villes kabyles.

Mon interface contient :

- Un titre : Découvrir la Kabylie.
- Un champ de saisie.
- Un bouton Rechercher.
- Une liste des résultats.
- Un message en cas d'erreur.


<img width="1365" height="715" alt="Capture d’écran 2026-11-19 095812" src="https://github.com/user-attachments/assets/ab00047f-353d-41a8-a094-f343a5229ac3" />


## 6. Configuration du module Search

J'ai configuré le fichier `search.module.ts` afin de permettre l'utilisation des formulaires Angular.

<img width="1361" height="715" alt="Capture d’écran 2026-11-19 100012" src="https://github.com/user-attachments/assets/5502da1e-461a-424a-9dd3-5dbeb689927a" />


J'ai ajouté NativeScriptFormsModule pour utiliser ngModel et récupérer le nom de la ville saisi par l'utilisateur.

<img width="1364" height="720" alt="Capture d’écran 2026-11-19 100215" src="https://github.com/user-attachments/assets/9ccda514-49cb-40ed-bf0b-7c1b0dd51e01" />


## 7. Correction des erreurs

Pendant la réalisation de mon laboratoire, j'ai rencontré plusieurs problèmes :

- Des problèmes de connexion avec l'émulateur Android.
- Une erreur Angular NG6008.
- Une erreur HTTP 403 Forbidden.

Pour résoudre ces problèmes, j'ai vérifié la connexion Android avec ADB, ajouté `standalone: false` dans SearchComponent et remplacé l'API Nominatim par Open-Meteo.

## 8. Résultat final sur Android

J'ai exécuté mon application sur l'émulateur Pixel 10a avec la commande `ns run android`.

J'ai testé la recherche de la ville de Tizi Ouzou.

L'application affiche correctement :

- **Nom :** Tizi-Ouzou.
- **Wilaya :** Wilaya de Tizi Ouzou.
- **Description :** Tizi-Ouzou, Wilaya de Tizi Ouzou, Algérie.

<img width="1365" height="715" alt="Capture d’écran 2026-11-19 100303" src="https://github.com/user-attachments/assets/a1a8ba7e-c500-4ad7-a961-56538ebd7d66" />






<img width="277" height="585" alt="Capture d’écran 2026-11-29 142652" src="https://github.com/user-attachments/assets/8bbfc7af-48c8-4b90-907f-f8e005d6b53a" />


## 9. Technologies utilisées

- NativeScript
- Angular
- TypeScript
- RxJS
- HttpClient
- Open-Meteo Geocoding
- Android Studio
- Visual Studio Code
- Git et GitHub

## 10. Conclusion

Ce laboratoire m'a permis de comprendre le fonctionnement de RxJS et des Observables dans une application mobile.

J'ai appris à effectuer des requêtes HTTP, à récupérer des données depuis une API externe, à filtrer les résultats et à les afficher dans une interface utilisateur.

J'ai également appris à résoudre différentes erreurs de compilation et de connexion.

Je suis satisfait du résultat obtenu, car j'ai réussi à créer une application fonctionnelle et personnalisée qui permet de découvrir les villes de ma région, la Kabylie.

---

**Réalisé par : 300159463**

🇩🇿 Découvrir la Kabylie

