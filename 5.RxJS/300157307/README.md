# Laboratoire 5 — RxJS

**Étudiante :** Djida Amara  
**Matricule :** 300157307  
**Cours :** INF1083  
**Établissement :** Collège Boréal

## 1. Objectif du laboratoire

L'objectif de ce laboratoire est de comprendre et d'utiliser RxJS pour manipuler des données asynchrones dans une application mobile NativeScript avec Angular.

L'application permet de rechercher un pays à partir du nom de sa capitale.

## 2. Environnement de développement

- NativeScript
- Angular
- TypeScript
- RxJS
- Visual Studio Code
- PowerShell
- Émulateur Android

## 3. Création du projet

Le projet a été créé avec le modèle NativeScript Angular proposant une navigation par onglets :

```bash
ns create b300157307 --template @nativescript/template-tab-navigation-ng
```

## 4. Réalisation de l'application

Les étapes suivantes ont été réalisées :

- Création du modèle de données `country.ts`.
- Création du service `apicall.service.ts`.
- Configuration de `NativeScriptHttpClientModule`.
- Modification du composant Search.
- Utilisation de `NativeScriptFormsModule` et de `ngModel`.
- Affichage des résultats dans un `ListView`.

Le service utilise les Observables RxJS ainsi que les opérateurs `map` et `catchError` pour transformer les données et gérer les erreurs.

L'API fournie dans les consignes a fonctionné sans nécessiter de clé RapidAPI.

## 5. Exécution et tests

L'application a été compilée et exécutée sur un émulateur Android avec la commande :

```bash
ns run android
```

Deux recherches ont été effectuées avec succès :

| Capitale recherchée | Pays obtenu |
|---|---|
| Ottawa | Canada |
| Paris | France |

## 6. Captures d'écran

### Recherche Ottawa et résultat dans le terminal

![Recherche Ottawa](images/1.png)

### Recherche Paris

![Recherche Paris](images/2.png)

## 7. Conclusion

Ce laboratoire m'a permis de comprendre le fonctionnement des Observables RxJS, des requêtes HTTP et de la récupération des données asynchrones dans une application NativeScript Angular.

La compilation et les tests sur Android ont été réalisés avec succès. L'application affiche correctement les pays correspondant aux capitales recherchées.