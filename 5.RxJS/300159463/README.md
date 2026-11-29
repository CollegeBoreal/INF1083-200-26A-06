


Laboratoire 5 — RxJS : Découvrir la Kabylie 🇩🇿
Matricule : 300159463
Cours : INF1083
Projet : b300159463
Objectif
Créer une application mobile NativeScript avec Angular et RxJS permettant de rechercher des villes de Kabylie et d'afficher leur nom, leur wilaya et leur description.
Technologies utilisées
- NativeScript et Angular
- TypeScript et RxJS (Observable, pipe, map)
- HttpClient pour les requêtes HTTP
- API de géocodage Open-Meteo (données GeoNames)
- Android Studio, émulateur Android et VS Code
Étapes de réalisation
1. Création du projet
J'ai créé le projet à partir du modèle de navigation par onglets.
ns create b300159463 --template @nativescript/template-tab-navigation-ng
cd b300159463
code .

2. Création du modèle Ville
Le fichier src/app/shared/ville.ts définit les propriétés id, nom, wilaya et description.

3. Création du service RxJS
Dans ville.service.ts, la méthode rechercherVille() retourne un Observable<Ville[]>. J'utilise HttpClient pour interroger une API et l'opérateur map pour filtrer et transformer les résultats.

La première version utilisait Nominatim (OpenStreetMap), comme le montre la capture suivante. À la suite d'une erreur HTTP 403, j'ai remplacé cette API par Open-Meteo. La version finale filtre les résultats en Algérie selon les wilayas de Tizi Ouzou, Béjaïa, Bouira et Sétif.

4. Configuration HTTP
J'ai ajouté NativeScriptHttpClientModule dans app.module.ts pour permettre les requêtes HTTP.

5. Interface de recherche
Le composant SearchComponent utilise le service pour récupérer les villes. Dans search.component.html, j'ai ajouté un champ de saisie lié à nom avec ngModel, un bouton Rechercher et une zone d'affichage des résultats.

6. Configuration du module Search
J'ai ajouté NativeScriptFormsModule dans search.module.ts pour utiliser ngModel. J'ai également configuré SearchComponent avec standalone: false afin de le déclarer dans le module et de corriger l'erreur Angular NG6008.

7. Exécution et résultat
Depuis le dossier du projet, j'ai exécuté :
ns run android
La recherche de Tizi Ouzou affiche le nom de la ville, la wilaya de Tizi Ouzou et sa description en Algérie.
<img src="images/07-resultat.png" alt="Résultat de la recherche Tizi Ouzou" width="300">Conclusion
Ce laboratoire m'a permis de pratiquer les requêtes HTTP asynchrones avec Angular et RxJS, la transformation des données et leur affichage dans une application mobile. Le test sur Android confirme le fonctionnement de la recherche de Tizi Ouzou.
Références
- NativeScript
- RxJS
- API de géocodage Open-Meteo
- Ge
