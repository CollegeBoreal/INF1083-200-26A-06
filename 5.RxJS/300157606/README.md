
TP05 – RxJS : Atlas des capitales

Nom et prénom : Ouahiba Bouzidi  

Matricule :300157606 
 
Programme :Techniques des systèmes informatiques  


Cours :INF1083 – Développement d’applications


Introduction


	Dans ce travail pratique, j’ai développé une application mobile appelée Atlas des capitales avec NativeScript, Angular, TypeScript et RxJS. L’objectif est de rechercher un pays à partir de sa capitale en utilisant une API REST et de traiter les réponses de manière asynchrone avec les Observables. J’ai personnalisé l’interface, intégré la gestion des erreurs et testé l’application sur un émulateur Android.



1. Vérification de l’environnement


J’ai vérifié les versions de Node.js (24.21.0), npm (11.19.0) et NativeScript CLI (9.1.2). La commande `ns doctor android` confirme que le SDK Android, ADB et le JDK sont correctement installés. Un avertissement de dépréciation apparaît, mais aucun problème bloquant n’est détecté.


<img width="959" height="475" alt="1" src="https://github.com/user-attachments/assets/05a7c415-f0e0-4fe0-81b0-54c0d1a1373d" />



2. Préparation du dépôt Git


J’ai vérifié l’état du dépôt avec `git status`, puis accédé à mon répertoire personnel `5.RxJS/300157606`. Le dépôt était synchronisé avec la branche distante et ne contenait aucune modification locale en attente.


<img width="565" height="283" alt="2" src="https://github.com/user-attachments/assets/3322b65c-0d32-423c-a90e-a19c89f99e5d" />



3. Création du projet NativeScript Angular


J’ai créé le projet B300157606 à partir du modèle de navigation par onglets NativeScript Angular, puis vérifié sa structure avec `Get-ChildItem -Name`. La commande `code .` permet d’ouvrir le projet dans Visual Studio Code.


<img width="803" height="481" alt="3" src="https://github.com/user-attachments/assets/279c3ab2-fe5e-485f-aecb-5efb6b6e4656" />



4. Découverte de RapidAPI


J’ai accédé à mon compte RapidAPI et consulté la configuration d’autorisation d’une API. Cette étape permet de comprendre le rôle de la clé X-RapidAPI-Key. Pour l’application finale, j’utilise l’API de recherche par capitale proposée dans le TP, sans intégrer de clé RapidAPI au code source.


<img width="957" height="404" alt="4" src="https://github.com/user-attachments/assets/b73930c7-cfdc-441d-acec-1b20fd0d12ac" />



5. Création du modèle Country


J’ai créé le fichier `src/app/shared/country.ts`. La classe Country définit trois propriétés : `id` de type number, `name` et `capital` de type string. Ce modèle structure les données utilisées dans l’application.


<img width="957" height="483" alt="5" src="https://github.com/user-attachments/assets/0f623dc8-bfae-4d84-a45f-79fcd739effb" />



6. Création du service API


Dans `apicall.service.ts`, j’ai créé le service injectable ApicallService. La méthode `searchCountryByName()` utilise HttpClient pour envoyer une requête GET vers `https://countries.nexperts.nl/capital/`. La saisie est encodée avec `encodeURIComponent`. L’opérateur `map` transforme la réponse en objets Country et `catchError` avec `throwError` permet de transmettre une erreur au composant.


<img width="945" height="488" alt="6" src="https://github.com/user-attachments/assets/23ab3720-4452-42ec-962c-7c76b0cff6e1" />



7. Configuration du module principal


J’ai ajouté `NativeScriptHttpClientModule` dans les imports de `app.module.ts` pour permettre l’utilisation de HttpClient dans l’application NativeScript Angular.


<img width="457" height="491" alt="7" src="https://github.com/user-attachments/assets/689f9af9-76e3-49f5-a0b5-6cce2376aec9" />



8. Configuration du module Search


J’ai ajouté `NativeScriptFormsModule` dans `search.module.ts`. Ce module permet notamment d’utiliser `ngModel` pour synchroniser le champ de recherche avec la propriété du composant.


<img width="463" height="483" alt="8" src="https://github.com/user-attachments/assets/e01ae0c4-d126-4c65-a7cb-565bd5686e84" />



9. Développement de la logique de recherche


Dans `search.component.ts`, la méthode `searchCapital()` appelle le service API et s’abonne à l’Observable avec `subscribe()`. Le traitement `next` récupère les résultats, les affiche dans la console et actualise la liste des pays. Le traitement `error` gère les erreurs et arrête l’indicateur de chargement.



<img width="469" height="485" alt="9" src="https://github.com/user-attachments/assets/8066f9c5-b69e-402e-a6df-160c95b4561a" />



10. Création de l’interface de recherche


J’ai personnalisé `search.component.html` avec un GridLayout, un champ de saisie, un bouton Rechercher et une ListView. Le modèle `ng-template` permet d’afficher le nom et la capitale de chaque pays retourné par le service.



<img width="440" height="472" alt="10" src="https://github.com/user-attachments/assets/936df50e-4897-465e-bcab-a3f27d898909" />



11. Personnalisation de la page d’accueil


J’ai modifié `home.component.html` pour présenter le titre Atlas des capitales, mes informations scolaires et les instructions d’utilisation. Les composants ScrollView, StackLayout et Label structurent la présentation.


<img width="467" height="482" alt="11" src="https://github.com/user-attachments/assets/b03bac64-d29e-4002-840d-b8517f90bd23" />



12. Configuration des outils Android


J’ai vérifié la variable ANDROID_HOME et la présence de adb.exe. J’ai ajouté temporairement les répertoires platform-tools et emulator au PATH de PowerShell. La commande `adb devices` démarre le service ADB et `emulator -list-avds` identifie l’émulateur Medium_Phone_API_37.0.



<img width="778" height="217" alt="12" src="https://github.com/user-attachments/assets/52b96d63-ac98-4e98-a8ac-96e4714d7e60" />



13. Démarrage de l’émulateur Android


J’ai démarré l’appareil virtuel Medium_Phone_API_37.0. Malgré les avertissements affichés dans la console, l’émulateur atteint l’écran d’accueil Android et permet de poursuivre les tests.


<img width="853" height="469" alt="13" src="https://github.com/user-attachments/assets/2384f264-326b-472f-8564-8542573cb940" />



14. Premier lancement de l’application


Après l’exécution de `ns run android`, l’application affiche sa page d’accueil personnalisée sur l’émulateur. Le titre, mon nom, mon matricule, mon programme et les instructions sont visibles.


<img width="267" height="485" alt="14" src="https://github.com/user-attachments/assets/fcda7857-da59-4fdf-9e67-da30fd3c7b0f" />



15. Ajustement de la navigation


J’ai déplacé les onglets Android vers le haut en configurant `androidTabsPosition="top"` dans le TabView. Les onglets Home, Browse et Search sont désormais visibles et permettent d’accéder aux différentes sections.


<img width="237" height="492" alt="15" src="https://github.com/user-attachments/assets/4d433cda-e6ef-43a0-94d9-4e043302d787" />



16. Tests fonctionnels et résultats dans la console


J’ai testé plusieurs capitales dans l’onglet Search. La console affiche la capitale recherchée et les objets retournés par l’API. La capture montre également le résultat Japan – Tokyo dans l’interface, alors que le champ est en cours de modification. Les messages `Capital not found!` montrent que les erreurs sont prises en charge.


<img width="497" height="275" alt="16" src="https://github.com/user-attachments/assets/6def2149-a0a3-4c5b-97c2-ad30eac86d85" />



| Capitale recherchée | Pays retourné | Résultat |
| --- | --- | --- |
| Ottawa | Canada | Réussi |
| Paris | France | Réussi |
| Algiers | Algeria | Réussi |
| Tokyo | Japan | Réussi |
| Recherche non reconnue | Message Capital not found! | Erreur gérée |



17. Publication sur GitHub


J’ai préparé les fichiers de mon projet et les captures, en excluant les répertoires générés node_modules, platforms et hooks avec `.gitignore`. Après le commit et la synchronisation, j’ai exécuté `git push origin main`. Le commit e1ca9c13 a été publié. La commande `git status` confirme que le dépôt est synchronisé et que l’arbre de travail est propre.


<img width="603" height="113" alt="17" src="https://github.com/user-attachments/assets/71511cc6-0c4e-4363-bf53-c97bf530d602" />



Fonctionnement de RxJS


- **Observable<Country[]>** : représente le flux asynchrone des résultats de la requête HTTP.
- **pipe()** : permet d’enchaîner les opérateurs RxJS.
- **map()** : transforme les données JSON en objets Country contenant les champs nécessaires.
- **catchError()** : intercepte les erreurs du flux.
- **throwError()** : transmet une erreur à l’abonné.
- **subscribe()** : déclenche la requête HTTP et permet de traiter les résultats ou les erreurs.

Le parcours des données est le suivant : saisie de la capitale → bouton Rechercher → service API → Observable → transformation des données → abonnement → affichage dans la ListView et la console.



Installation et exécution


Depuis la racine du dépôt du cours :

```PowerShell

cd 5.RxJS/300157606/B300157606
npm ci
ns doctor android
ns run android
```


Un environnement Android compatible, un émulateur ou appareil Android et une connexion Internet sont nécessaires. Les tests ont été réalisés sur Android ; iOS n’a pas été testé.


Références

- [Consignes du TP05](https://github.com/CollegeBoreal/INF1083-200-26A-06/tree/main/5.RxJS)
- [RxJS](https://rxjs.dev/)
- [NativeScript](https://docs.nativescript.org/)
- [Angular](https://angular.dev/)



Conclusion

	
	Ce travail pratique m’a permis de comprendre la programmation réactive et le traitement asynchrone des données avec RxJS. J’ai appris à intégrer une API REST dans une application NativeScript Angular, à transformer les réponses avec les opérateurs RxJS et à gérer les erreurs. Les tests sur Android ont confirmé le fonctionnement de la recherche de plusieurs capitales et l’affichage des résultats dans l’interface et la console. J’ai également personnalisé l’application et publié mon projet sur GitHub.

