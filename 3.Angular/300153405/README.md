# 3. Angular — Gestion des utilisateurs

**Collège Boréal | INF1083 | Matricule : 300153405**

![Angular](https://img.shields.io/badge/Angular-DD0031?logo=angular&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![REST](https://img.shields.io/badge/API-REST-0078D4)

## Table des matières

1. [Présentation et objectifs](#1-présentation-et-objectifs)
2. [Installation et démarrage](#2-installation-et-démarrage)
3. [Création et organisation des composants](#3-création-et-organisation-des-composants)
4. [Page Accueil](#4-page-accueil)
5. [Navigation et page Contact](#5-navigation-et-page-contact)
6. [Gestion des utilisateurs](#6-gestion-des-utilisateurs)
7. [Consommation d’une API REST](#7-consommation-dune-api-rest)
8. [Compilation et validation](#8-compilation-et-validation)
9. [Conclusion](#9-conclusion)

## 1. Présentation et objectifs

Ce laboratoire consiste à développer une application web Angular permettant de consulter et de gérer une liste d’utilisateurs. L’application comporte trois pages accessibles à partir d’un menu de navigation : Accueil, Utilisateurs et Contact. Elle permet également de récupérer des données provenant d’une API REST publique.

Les objectifs sont de comprendre les composants Angular, la liaison de données (Data Binding), les événements, les directives, les formulaires, le routage et les requêtes HTTP.

| Technologie | Utilisation |
| --- | --- |
| Angular et Angular CLI | Création des composants et exécution du projet |
| TypeScript | Données et logique des composants |
| HTML et CSS | Structure et présentation des interfaces |
| Node.js et npm | Installation des dépendances et compilation |
| JSONPlaceholder | Source de données REST |
| VS Code et Git | Développement et gestion du code source |

## 2. Installation et démarrage

Depuis le dossier `3.Angular/300153405`, ouvrir un terminal :

```bash
cd B300153405
npm install
ng serve
```

Ouvrir ensuite `http://localhost:4200` dans un navigateur. Le serveur de développement permet de visualiser les modifications apportées au projet.

## 3. Création et organisation des composants

Angular sépare l’interface HTML, la logique TypeScript et les styles CSS. Les composants du laboratoire peuvent être générés avec Angular CLI :

```bash
ng generate component accueil
ng generate component contact
ng generate component utilisateurs
```

![Création des composants dans VS Code](images/creation-composants.png)

*Figure 1 — Génération des composants Contact et Utilisateurs et structure initiale du composant Utilisateurs.*

### Structure du dossier de remise

```text
300153405/
├── README.md
├── images/
└── B300153405/
    ├── angular.json
    ├── package.json
    └── src/
        ├── main.ts
        └── app/
            ├── app.ts
            ├── app.html
            ├── app.config.ts
            ├── app.routes.ts
            ├── accueil/
            ├── contact/
            └── utilisateurs/
```

Le composant racine `App` importe `RouterOutlet` et `RouterLink` afin de permettre l’affichage des différentes pages.

![Composant racine](images/composant-racine.png)

*Figure 2 — Configuration du composant principal et organisation des fichiers.*

## 4. Page Accueil

La page d’accueil présente un titre, un nom, un bouton interactif, un état de connexion et une liste de noms. Elle illustre plusieurs mécanismes fondamentaux d’Angular.

| Mécanisme | Rôle dans la page |
| --- | --- |
| Interpolation `{{ }}` | Afficher les propriétés du composant |
| `(click)` | Appeler une méthode lors d’un clic |
| `*ngIf` | Afficher le texte Connecté selon une condition |
| `*ngFor` | Parcourir et afficher une liste de noms |

![Code HTML de la page Accueil](images/accueil-html.png)

*Figure 3 — Liaison de données, événements et directives dans le template Accueil.*

![Page Accueil](images/accueil.png)

*Figure 4 — Résultat dans le navigateur : titre Bienvenue INF1083, état de connexion et liste initiale.*

## 5. Navigation et page Contact

Le routage permet de changer de page sans recharger toute l’application. Les chemins sont définis dans `app.routes.ts`.

| Chemin | Composant |
| --- | --- |
| `/` | Accueil |
| `/utilisateurs` | Utilisateurs |
| `/contact` | Contact |

Dans `app.html`, les liens utilisent `routerLink` et la zone `router-outlet` accueille le composant correspondant à la route active.

```html
<nav>
  <a routerLink="/">Accueil</a> |
  <a routerLink="/utilisateurs">Utilisateurs</a> |
  <a routerLink="/contact">Contact</a>
</nav>
<hr>
<router-outlet></router-outlet>
```

![Code de navigation](images/navigation-code.png)

*Figure 5 — Menu de navigation Angular.*

![Page Contact](images/contact.png)

*Figure 6 — Page Contact avec un lien de retour à l’accueil.*

## 6. Gestion des utilisateurs

### 6.1 Affichage de la liste

Le composant Utilisateurs manipule un tableau d’objets contenant un nom et une adresse courriel. La liste initiale comprend Islem, Bob et Nabila. Chaque ligne comporte les boutons Afficher et Supprimer.

![Liste des utilisateurs](images/utilisateurs.png)

*Figure 7 — Interface mise en forme avec CSS, formulaire et boutons de gestion.*

### 6.2 Ajout et affichage des informations

Le formulaire utilise `FormsModule` et la liaison bidirectionnelle `[(ngModel)]` pour associer les champs aux propriétés `nouveauNom` et `nouvelEmail`. La méthode `ajouterUtilisateur()` ajoute un objet au tableau puis vide les champs. La méthode `afficherUtilisateur()` présente le nom dans une boîte de dialogue.

Extrait de la logique développée :

```typescript
ajouterUtilisateur() {
  this.utilisateurs.push({
    nom: this.nouveauNom,
    email: this.nouvelEmail
  });
  this.nouveauNom = '';
  this.nouvelEmail = '';
}
```

![Logique du formulaire](images/ajout-code.png)

*Figure 8 — Implémentation de l’ajout et de l’affichage dans TypeScript, avant la mise en forme finale.*

![Résultat après ajout](images/ajout-resultat.png)

*Figure 9 — Un quatrième utilisateur apparaît dans la liste après l’ajout.*

### 6.3 Suppression

Le bouton Supprimer retire l’utilisateur sélectionné du tableau. La liste affichée reflète alors son nouveau contenu. La capture suivante illustre la liste de trois utilisateurs lors des essais de gestion, avant l’ajout des styles définitifs.

![Liste de trois utilisateurs](images/liste-trois-utilisateurs.png)

*Figure 10 — Liste de trois utilisateurs lors des essais du formulaire.*

Les ajouts et suppressions sont réalisés en mémoire : ils ne constituent pas une sauvegarde permanente dans une base de données.

## 7. Consommation d’une API REST

### 7.1 Configuration HTTP

Pour communiquer avec une API REST, le projet utilise `HttpClient`. La fonction `provideHttpClient()` est enregistrée dans les fournisseurs de `app.config.ts`, aux côtés de `provideRouter(routes)`.

![Configuration HTTP](images/configuration-http.png)

*Figure 11 — Activation de HttpClient dans la configuration Angular.*

### 7.2 Chargement des noms dans Accueil

L’API JSONPlaceholder fournit des utilisateurs au format JSON à l’adresse `https://jsonplaceholder.typicode.com/users`. Une requête GET permet de récupérer ces objets. Le composant Accueil utilise les noms renvoyés par l’API pour alimenter sa liste.

![Requête HTTP dans Accueil](images/accueil-api-code.png)

*Figure 12 — Étape de développement de la requête GET et transformation des données en liste de noms.*

![Résultat API dans Accueil](images/accueil-api-resultat.png)

*Figure 13 — Affichage des noms récupérés après utilisation du bouton Charger les utilisateurs.*

### 7.3 Chargement dans la page Utilisateurs

Le bouton **Charger depuis API** récupère les utilisateurs distants et permet d’afficher leurs noms et leurs courriels dans l’interface de gestion. La propriété `name` de la réponse correspond au nom affiché et `email` au courriel.

![Utilisateurs récupérés depuis API](images/api.png)

*Figure 14 — Affichage de la liste provenant de JSONPlaceholder.*

## 8. Compilation et validation

La compilation de production est lancée depuis `B300153405` :

```bash
npm run build
```

![Compilation Angular](images/compilation.png)

*Figure 15 — Compilation du projet et génération du dossier de sortie.*

### Vérifications fonctionnelles

| Fonctionnalité | Résultat des essais |
| --- | --- |
| Navigation Accueil, Utilisateurs, Contact | Fonctionnelle |
| Affichage des données et événements | Fonctionnels |
| Ajout et suppression dans la liste | Fonctionnels |
| Chargement depuis JSONPlaceholder | Fonctionnel |
| Compilation du projet | Réussie |

Ces vérifications correspondent aux essais manuels effectués pendant le laboratoire ; elles ne constituent pas un rapport de tests automatisés.

## 9. Conclusion

Ce laboratoire m’a permis de mettre en pratique les bases d’Angular en construisant une application composée de plusieurs pages. J’ai utilisé la liaison de données, les directives, les événements et les formulaires pour rendre l’interface interactive. J’ai également configuré le routage et consommé une API REST avec HttpClient afin d’afficher des données externes. La compilation et les essais dans le navigateur ont permis de valider le fonctionnement de l’application.
