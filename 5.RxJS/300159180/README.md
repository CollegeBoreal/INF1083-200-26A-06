ZOURANE ABDENOUR 

# B300159180_API — Recherche de pays par capitale

Application mobile développée avec **NativeScript Angular**. Elle permet à l'utilisateur de saisir le nom d'une capitale et d'afficher le pays correspondant ainsi que le nom de la capitale à partir d'une API.

---

## Sommaire

- [Objectif du projet](#objectif-du-projet)
- [Technologies utilisées](#technologies-utilisées)
- [Fonctionnement](#fonctionnement)
- [Structure du projet](#structure-du-projet)
- [Installation et lancement](#installation-et-lancement)
- [Tests effectués](#tests-effectués)
- [Captures d'écran](#captures-décran)

## Objectif du projet

L'objectif est de créer une application mobile avec NativeScript Angular qui interroge un service API à partir du nom d'une capitale. Les résultats sont affichés dans l'interface de recherche.

## Technologies utilisées

- NativeScript
- Angular
- TypeScript
- HTML
- `HttpClient` pour les requêtes HTTP
- RxJS (`Observable`, `map` et `catchError`)
- Template Driven Forms avec `ngModel`

## Fonctionnement

1. L'utilisateur saisit le nom d'une capitale dans le champ de recherche.
2. La valeur saisie est liée à la propriété `name` avec `[(ngModel)]`.
3. Lorsqu'il appuie sur **Search**, la méthode `searchCapital()` est appelée.
4. Le composant utilise `ApicallService` pour envoyer la requête à l'API.
5. Le service transforme les données reçues en objets `Country`.
6. Les résultats sont affichés dans une `ListView`.

### Exemple de recherche

- Entrée : `Ottawa`
- Résultat attendu : `Canada — Ottawa`

## Structure du projet

Les principaux fichiers utilisés pour cette fonctionnalité sont :

```text
src/
└── app/
    ├── search/
    │   ├── search.component.html
    │   ├── search.component.ts
    │   ├── search.module.ts
    │   └── search-routing.module.ts
    ├── shared/
    │   ├── apicall.service.ts
    │   └── country.ts
    ├── browse/
    ├── home/
    ├── app-routing.module.ts
    └── app.module.ts
```

### Rôle des fichiers

| Fichier | Rôle |
|---|---|
| `country.ts` | Définit le modèle de données `Country`. |
| `apicall.service.ts` | Effectue la requête HTTP vers l'API et transforme les données reçues. |
| `search.component.ts` | Gère la saisie, lance la recherche et reçoit les résultats. |
| `search.component.html` | Présente le champ de saisie, le bouton et la liste des résultats. |
| `search.module.ts` | Configure les dépendances nécessaires au composant Search, dont les formulaires. |

## Installation et lancement

> Prérequis : Node.js, NativeScript CLI, Android Studio et un émulateur Android configuré.

1. Cloner le dépôt GitHub.
2. Ouvrir un terminal dans le dossier du projet.
3. Installer les dépendances si nécessaire :

```bash
npm install
```

4. Lancer l'application sur un appareil ou un émulateur Android :

```bash
ns run android
```

## Tests effectués

Les tests suivants ont été réalisés dans l'émulateur Android :

| Valeur saisie | Résultat observé | Statut |
|---|---|---|
| `Ottawa` | Canada — Ottawa | Réussi |
| `Paris` | France — Paris | Réussi |
| `Algiers` | Algeria — Algiers | Réussi |
| Champ vide | Aucun résultat affiché ; l'application reste fonctionnelle | Réussi |
| `Anabdabd` (valeur inexistante) | Aucun résultat affiché ; l'application reste fonctionnelle | Réussi |

## Captures d'écran

Créez le dossier `docs/images/` à la racine du projet. Enregistrez vos captures dans ce dossier avec les noms indiqués ci-dessous. GitHub affichera automatiquement les images lorsque les fichiers seront ajoutés et envoyés dans le dépôt.

### 1. Écran de recherche — avant la saisie

** l'écran Search avec le champ de saisie et le bouton Search, sans résultat.

<img width="307" height="540" alt="image" src="https://github.com/user-attachments/assets/7eb4eabb-1399-487e-ae18-68f32f7240a7" />


### 2. Recherche de Ottawa

<img width="307" height="540" alt="image" src="https://github.com/user-attachments/assets/45fe8594-d893-449a-b7bb-ae9fbe91694c" />



### 3. Recherche de Paris

 l'écran affichant le résultat `France` et `Paris`.

<img width="307" height="501" alt="5xps" src="https://github.com/user-attachments/assets/a13a5445-ed54-483a-aa9a-e8182fe28767" />


### 4. Recherche de Algiers

 l'écran affichant le résultat `Algeria` et `Algiers`.

 <img width="307" height="501" alt="5pvs" src="https://github.com/user-attachments/assets/53f5d874-1a18-4a1e-801b-96cf5de44ee3" />



### 5. Test avec un champ vide

 le champ vide après avoir appuyé sur Search, sans résultat affiché.

<img width="307" height="532" alt="image-1" src="https://github.com/user-attachments/assets/919386ce-dde2-465e-a2a6-b4149a82cea1" />


### 6. Test avec une valeur inexistante

 la recherche avec une valeur qui ne correspond à aucune capitale et aucun résultat affiché.

<img width="307" height="532" alt="image-2" src="https://github.com/user-attachments/assets/7a0cd988-1d6d-4cca-9f66-f640d0341086" />


---

## Auteur

**Projet étudiant — B300159180**

