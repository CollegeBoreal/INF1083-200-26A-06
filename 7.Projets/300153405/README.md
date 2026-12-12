# 🐤 CanariPassion — Projet final | Application mobile Android

<p align="center"><strong>Collège Boréal · INF1083-200-26A-06 · 7.Projets</strong></p>
<p align="center"><strong>Nom : Rekaik</strong><br/><strong>Prénom : Khaled</strong><br/><strong>Numéro d’étudiant : 300153405</strong></p>

> **CanariPassion** est une application Android de découverte des **25 races de canaris**. Elle permet de consulter un catalogue photographique, d’ouvrir des fiches détaillées, de combiner des filtres de recherche et de conserver ses races préférées, même après la fermeture de l’application.
>
> **Technologies :** NativeScript, Angular, TypeScript, RxJS, HttpClient, API GBIF et `ApplicationSettings`.

<p align="center"><a href="images/15-accueil-final.jpg"><img src="images/15-accueil-final.jpg" width="285" alt="Accueil final de CanariPassion sur téléphone Android" /></a><br/><sub>Accueil de la version finale, testé sur un téléphone Android physique.</sub></p>

**Ce document présente le processus de réalisation du projet**, de la reprise du TP 5 jusqu’à l’interface finale et aux tests sur appareil réel. Il intègre **18 captures représentatives** : organisation des fichiers, programmation des composants, intégration des photographies et résultats sur Android. Les captures anciennes illustrent la base initiale ; les captures finales montrent la version du projet remise.

---

## Sommaire

1. [Présentation et objectifs](#1-présentation-et-objectifs)
2. [Préparation du projet final](#2-préparation-du-projet-final)
3. [Architecture NativeScript / Angular](#3-architecture-nativescript--angular)
4. [Données, RxJS et accès HTTP](#4-données-rxjs-et-accès-http)
5. [Développement du catalogue](#5-développement-du-catalogue)
6. [Fiches détaillées et navigation](#6-fiches-détaillées-et-navigation)
7. [Favoris et sauvegarde locale](#7-favoris-et-sauvegarde-locale)
8. [Recherche avancée et filtres combinés](#8-recherche-avancée-et-filtres-combinés)
9. [Accueil et harmonisation de l’interface](#9-accueil-et-harmonisation-de-linterface)
10. [Compilation et tests Android](#10-compilation-et-tests-android)
11. [Installation et structure de remise](#11-installation-et-structure-de-remise)
12. [Bilan du projet](#12-bilan-du-projet)

---

## 1. Présentation et objectifs

Le projet final **CanariPassion** reprend et approfondit l’application de recherche développée pendant le **TP 5 — RxJS**. L’objectif est de transformer une recherche simple en **guide interactif**, organisé autour de quatre onglets : **Accueil, Catalogue, Recherche, Favoris**.

Les objectifs fonctionnels sont les suivants :

- Explorer **25 races** à l’aide de photographies et de descriptions.
- Lire les informations d’une race : **nom, origine, catégorie, couleurs et description**.
- Ouvrir une **fiche détaillée** depuis le catalogue ou les résultats de recherche.
- Effectuer une **recherche multicritère** par nom, pays d’origine, catégorie et couleur.
- Ajouter ou retirer des **favoris enregistrés sur le téléphone**.
- Utiliser les informations locales **sans connexion Internet** ; une requête GBIF complète facultativement les données par le nom scientifique de l’espèce.

Les consignes visibles dans le répertoire `7.Projets` du cours demandent notamment **un répertoire étudiant, un README, un dossier `images`, la documentation des technologies et un minimum de trois pages**. La réalisation comporte **quatre onglets principaux et une page de détails**.


## 2. Préparation du projet final

### 2.1 Reprendre la base existante sans modifier le TP 5

J’ai conservé le TP 5 et **copié le projet NativeScript** dans le dossier réservé au projet final :

```text
7.Projects/300153405/B300153405/
```

Cette orthographe correspond au **dossier de travail local affiché dans VS Code**. Le dépôt GitHub du cours montre le dossier **`7.Projets`** (avec « Projets » en français) : lors de la remise, il faudra placer le travail dans `7.Projets/300153405/`, sans créer un répertoire parallèle `7.Projects`.

Le projet porte le nom **`B300153405`** pour la remise ; le nom affiché sur le téléphone reste **CanariPassion**. Cette copie permet d’ajouter les fonctionnalités du projet final sans modifier le travail déjà remis dans `5.RxJS`.

### 2.2 Outils de développement

Le développement s’effectue avec **Visual Studio Code**, **NativeScript CLI**, **Angular / TypeScript** et **PowerShell**. Les vérifications sont réalisées avec les outils TypeScript et Angular ; **ADB** permet d’installer l’application sur le téléphone Android et d’effectuer les essais.


Le projet utilise comme point de départ le modèle de navigation NativeScript Angular **`@nativescript/template-tab-navigation-ng`**. Il est organisé en modules Angular (`standalone: false` pour les composants concernés) et utilise des `PageRouterOutlet` associés aux onglets.

## 3. Architecture NativeScript / Angular

### 3.1 Organisation des fichiers

La structure a été organisée progressivement en séparant la **présentation** (composants HTML et styles), la **logique des pages** (TypeScript), les **services** et les **ressources locales**.

```text
B300153405/
├── App_Resources/                      # Ressources Android
├── src/
│   ├── app/
│   │   ├── home/                       # Accueil du projet final
│   │   ├── browse/                     # Catalogue et fiche détaillée
│   │   │   └── canari-detail/
│   │   ├── search/                     # Recherche avancée
│   │   ├── favorites/                  # Onglet Mes favoris
│   │   ├── shared/
│   │   │   ├── canari.ts               # Modèle métier
│   │   │   ├── apicall.service.ts      # Données, recherches et HTTP
│   │   │   ├── favorites.service.ts    # Favoris persistants
│   │   │   └── navigation.service.ts   # Navigation entre onglets
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   ├── app.module.ts
│   │   └── app-routing.module.ts
│   ├── assets/
│   │   └── canaris/                    # 25 photographies locales
│   └── _app-common.scss               # Styles partagés
├── tools/
│   └── verify-canari-passion.cjs       # Vérifications automatiques
├── package.json
├── package-lock.json
├── nativescript.config.ts
└── webpack.config.js
```

<p align="center"><a href="images/03-organisation-nativescript.png"><img src="images/03-organisation-nativescript.png" width="800" alt="Organisation de la première version NativeScript et Angular" /></a><br/><sub><strong>Figure 1 —</strong> Organisation de la première version NativeScript et Angular.</sub></p>

### 3.2 Modules et composants

| Élément | Rôle dans le projet final |
|---|---|
| `AppComponent` / `AppRoutingModule` | Navigation principale et routage des quatre onglets |
| `HomeComponent` | Accueil et statistiques du catalogue |
| `BrowseComponent` | Liste défilante des 25 races |
| `CanariDetailComponent` | Fiche d’une race identifiée par son `id` |
| `SearchComponent` | Recherche et filtres combinables |
| `FavoritesComponent` | Consultation et retrait des races favorites |
| `ApicallService` | Fourniture des données et des méthodes RxJS |
| `FavoritesService` | Stockage persistant des favoris |
| `NavigationService` | Changement d’onglet et ouverture des fiches |

La navigation finale est **Accueil → Catalogue → Recherche → Favoris**. Les routes des détails restent reliées au catalogue ; chaque onglet conserve son espace de navigation NativeScript.

## 4. Données, RxJS et accès HTTP

### 4.1 Modèle TypeScript des canaris

Le modèle `Canari` a été créé pour définir les informations communes à chaque race. Dans le projet final, un **identifiant numérique stable (`readonly id`)** a été ajouté aux six propriétés initiales :

```typescript
export interface Canari {
    readonly id: number;
    nom: string;
    origine: string;
    categorie: string;
    couleur: string;
    description: string;
    image: string;
}
```

L’identifiant sert à retrouver précisément la race sélectionnée, à construire les routes `canari/:id` et à enregistrer les favoris.

<p align="center"><a href="images/04-modele-canari.png"><img src="images/04-modele-canari.png" width="750" alt="Création du modèle métier Canari dans la première version du projet" /></a><br/><sub><strong>Figure 2 —</strong> Création du modèle métier Canari dans la première version du projet.</sub></p>

### 4.2 Service de données et RxJS

Le service `src/app/shared/apicall.service.ts` centralise les **25 enregistrements**. Au fil du développement, il a été enrichi avec les méthodes suivantes :

| Méthode | Utilité |
|---|---|
| `getCanaris()` | Récupérer la liste complète des races |
| `getCanariById(id)` | Retrouver une race par son identifiant |
| `searchCanariByName()` | Recherche par nom héritée du TP 5 |
| `searchCanaris()` | Recherche selon plusieurs critères |
| `getSearchFilterOptions()` | Construire les choix des filtres à partir des données |
| `chargerNomScientifique()` | Interroger GBIF pour l’espèce du canari |

**RxJS** intervient dans la transmission et la transformation des résultats : `Observable`, `of`, `pipe`, `map`, `catchError`, `subscribe` et le pipe Angular `async` selon les composants. Le catalogue récupère ses races par un Observable, tandis que les recherches mettent à jour les résultats et leur compteur.

<table><tr>
<td align="center" width="50%"><a href="images/05-service-rxjs.png"><img src="images/05-service-rxjs.png" width="370" alt="Programmation du service RxJS (base TP 5)" /></a><br/><sub><strong>Figure 3 —</strong> Programmation du service RxJS (base TP 5).</sub></td>
<td align="center" width="50%"><a href="images/08-programmation-recherche.png"><img src="images/08-programmation-recherche.png" width="370" alt="Liaison du composant de recherche au service" /></a><br/><sub><strong>Figure 6 —</strong> Liaison du composant de recherche au service.</sub></td>
</tr></table>

### 4.3 Configuration Angular et formulaire

Le projet utilise notamment `NativeScriptHttpClientModule` pour `HttpClient` et `NativeScriptFormsModule` pour la liaison bidirectionnelle `[(ngModel)]` du formulaire de recherche. L’interface repose sur des composants NativeScript tels que `ActionBar`, `GridLayout`, `TextField`, `Button`, `ListView`, `ScrollView` et `Image`.

<table><tr>
<td align="center" width="50%"><a href="images/06-configuration-angular.png"><img src="images/06-configuration-angular.png" width="370" alt="Configuration du module Angular principal" /></a><br/><sub><strong>Figure 4 —</strong> Configuration du module Angular principal.</sub></td>
<td align="center" width="50%"><a href="images/07-interface-recherche-html.png"><img src="images/07-interface-recherche-html.png" width="370" alt="Construction de l’interface NativeScript en XML" /></a><br/><sub><strong>Figure 5 —</strong> Construction de l’interface NativeScript en XML.</sub></td>
</tr></table>

### 4.4 Appel HTTP complémentaire à GBIF

La méthode `chargerNomScientifique()` effectue une requête avec `HttpClient` vers l’API publique GBIF :

```text
https://api.gbif.org/v1/species/match?name=Serinus%20canaria
```

Elle utilise les opérateurs RxJS de transformation et de gestion des erreurs (dont `map`, `catchError` et un délai maximal). **Cette requête renseigne l’espèce `Serinus canaria`, pas la race précise de chaque fiche.** Les données des races proviennent du catalogue local et ne dépendent pas de la disponibilité de l’API.

### 4.5 Intégration des photographies

Les **25 images utilisées par l’application** sont rangées dans `B300153405/src/assets/canaris/` et référencées dans le service par des chemins de type :

```typescript
image: '~/assets/canaris/gloster.jpg'
```

Les photographies ont été classées et nommées de façon cohérente avec les 25 races : un fichier JPG par race. Cette solution permet de charger les images **hors connexion**.

<p align="center"><a href="images/09-images-locales.jpg"><img src="images/09-images-locales.jpg" width="710" alt="Explorateur Windows montrant les 25 photographies de canaris dans src/assets/canaris" /></a><br/><sub><strong>Figure 7 —</strong> Dossier `src/assets/canaris` : les 25 fichiers JPG associés aux races.</sub></p>

> **À distinguer :** `src/assets/canaris/` contient les photographies intégrées à l’application ; le dossier **`images/` à côté de ce README** contient uniquement les captures de documentation.

## 5. Développement du catalogue

L’écran `BrowseComponent`, initialement fourni par le modèle NativeScript, a été transformé en **catalogue défilant de 25 races**. Le service fournit la collection ; chaque carte affiche une photographie, le nom, le pays d’origine et la catégorie. Un compteur indique **« 25 races à découvrir »**.

Les données sont préparées avec `getCanaris()` et mises à disposition du composant au moyen d’un Observable. Une carte du catalogue est sélectionnable et permet d’ouvrir la fiche correspondante.

<p align="center"><a href="images/10-premier-catalogue.jpg"><img src="images/10-premier-catalogue.jpg" width="290" alt="Première version du catalogue avec les fiches Gloster et Yorkshire" /></a><br/><sub><strong>Figure 8 —</strong> Première version du catalogue avec les fiches Gloster et Yorkshire.</sub></p>

## 6. Fiches détaillées et navigation

Pour consulter les races individuellement, j’ai ajouté **`CanariDetailComponent`** et la route **`canari/:id`** dans `BrowseRoutingModule`. Le composant utilise `getCanariById(id)` pour afficher :

- une **photographie agrandie** et le **nom** de la race ;
- son **pays d’origine**, sa **catégorie**, ses **couleurs** et sa **description** ;
- un bouton **Retour au catalogue** et la navigation Retour d’Android.

Lorsqu’un identifiant est absent ou invalide, la page prévoit un état **« Race introuvable »**. Le composant de détail est déclaré une seule fois dans son module Angular et reste accessible dans l’onglet Catalogue.

<p align="center"><a href="images/11-fiche-detaillee.jpg"><img src="images/11-fiche-detaillee.jpg" width="290" alt="Première fiche détaillée du Gloster testée sur Android" /></a><br/><sub><strong>Figure 9 —</strong> Première fiche détaillée du Gloster testée sur Android.</sub></p>

La version finale permet également d’ouvrir cette même fiche depuis un résultat de la recherche, en réutilisant la navigation existante plutôt qu’en dupliquant le composant.

## 7. Favoris et sauvegarde locale

J’ai ajouté **`FavoritesService`** ainsi qu’un quatrième onglet **Favoris**. Sur la fiche d’une race, un bouton permet d’**ajouter** ou de **retirer** cette race de la sélection. Le changement d’état est répercuté sur la liste et les compteurs de l’application.

Le service stocke **les identifiants** des races dans `ApplicationSettings`, une fonction native de NativeScript. Il recharge les données au démarrage, écarte les identifiants incorrects et évite les doublons. Les compteurs de l’accueil et de la page Mes favoris sont ainsi reliés à la même collection.

<p align="center"><a href="images/12-favoris-et-compteur.jpg"><img src="images/12-favoris-et-compteur.jpg" width="290" alt="Favoris avec Gloster et Yorkshire et compteur de deux races" /></a><br/><sub><strong>Figure 10 —</strong> Favoris avec Gloster et Yorkshire et compteur de deux races.</sub></p>

**Test réel :** j’ai fermé complètement l’application, puis l’ai relancée. **Les favoris sont restés enregistrés**, ce qui valide la persistance sur mon téléphone Android.

## 8. Recherche avancée et filtres combinés

La page Recherche conserve la normalisation des textes (accents, majuscules, espaces et ponctuation), puis ajoute **quatre critères combinables** :

| Critère | Exemple |
|---|---|
| Nom | `frise` ou `FRISÉ` |
| Origine | France, Italie, Espagne… |
| Catégorie | Chant, Posture, Frisé, Dessin |
| Couleur | Jaune, vert, blanc… |

Les sélecteurs de catégorie, d’origine et de couleur sont construits à partir des données existantes. Les critères choisis sont appliqués **ensemble**, et non indépendamment. Le bouton **RÉINITIALISER** efface les choix et réaffiche les **25 races** ; un compteur indique les correspondances trouvées.

<table><tr>
<td align="center" width="50%"><a href="images/13-filtre-chant.jpg"><img src="images/13-filtre-chant.jpg" width="290" alt="Filtre par catégorie : Chant, 3 résultats" /></a><br/><sub><strong>Figure 11 —</strong> Filtre par catégorie : Chant, 3 résultats.</sub></td>
<td align="center" width="50%"><a href="images/14-filtres-combines.jpg"><img src="images/14-filtres-combines.jpg" width="290" alt="Filtres combinés : Frisé + Italie, 2 résultats" /></a><br/><sub><strong>Figure 12 —</strong> Filtres combinés : Frisé + Italie, 2 résultats.</sub></td>
</tr></table>

Une recherche **Frisé + France** renvoie **Frisé parisien**, tandis que **Frisé + Italie** renvoie **Gibber Italicus et Fiorino** dans les données du projet. Un bouton **Voir la fiche** permet de consulter les détails du résultat sélectionné.

L’appel à GBIF reste complémentaire : l’absence de réseau ne bloque ni les données locales ni les filtres.

## 9. Accueil et harmonisation de l’interface

L’ancien écran Home avec des éléments fictifs a été remplacé par une **page d’accueil personnalisée**. Elle présente :

- une introduction à CanariPassion et une photographie d’illustration ;
- **25 races à explorer** et un compteur réactif de favoris ;
- des boutons **Découvrir le catalogue**, **Recherche avancée** et **Mes favoris** ;
- une section **Race à découvrir** alimentée à partir des 25 races existantes.

Un service de navigation permet aux boutons de sélectionner l’onglet approprié. L’ensemble des pages conserve une palette **jaune doré, crème et blanc**, avec des cartes à coins arrondis et une typographie plus lisible.

### Aperçu de la version finale sur Android

<table><tr>
<td align="center" width="50%"><a href="images/15-accueil-final.jpg"><img src="images/15-accueil-final.jpg" width="300" alt="Accueil final et statistiques dynamiques" /></a><br/><sub><strong>Figure 13 —</strong> Accueil final et statistiques dynamiques.</sub></td>
<td align="center" width="50%"><a href="images/16-catalogue-final.jpg"><img src="images/16-catalogue-final.jpg" width="300" alt="Catalogue final des races" /></a><br/><sub><strong>Figure 14 —</strong> Catalogue final des races.</sub></td>
</tr></table>

<table><tr>
<td align="center" width="50%"><a href="images/17-fiche-finale.jpg"><img src="images/17-fiche-finale.jpg" width="300" alt="Fiche complète du Gloster" /></a><br/><sub><strong>Figure 15 —</strong> Fiche complète du Gloster.</sub></td>
<td align="center" width="50%"><a href="images/18-favoris-final.jpg"><img src="images/18-favoris-final.jpg" width="300" alt="Mes favoris dans la version finale" /></a><br/><sub><strong>Figure 16 —</strong> Mes favoris dans la version finale.</sub></td>
</tr></table>

<p align="center"><a href="images/19-recherche-finale.jpg"><img src="images/19-recherche-finale.jpg" width="320" alt="Recherche avancée finale : Frisé et France, un résultat" /></a><br/><sub><strong>Figure 17 —</strong> Recherche avancée finale : Frisé et France, un résultat.</sub></p>

L’ordre des onglets affiché en bas de l’écran est : **Accueil · Catalogue · Recherche · Favoris**.

## 10. Compilation et tests Android

### 10.1 Construction et installation

Après les contrôles TypeScript et Angular, la version finale a été compilée avec NativeScript CLI, puis installée sur un **téléphone Android physique** par **débogage USB**.

Depuis le dossier de l’application :

```powershell
npm install
ns build android
adb devices
adb -d install -r ".\platforms\android\app\build\outputs\apk\debug\app-debug.apk"
```

L’APK généré se trouve dans `platforms/android/app/build/outputs/apk/debug/app-debug.apk`. Les dossiers `node_modules/` et `platforms/` sont générés localement et ne sont pas nécessaires dans Git.

### 10.2 Vérifications effectuées

La validation a combiné **vérifications de code** et **essais sur téléphone réel**.

| Test | Validation |
|---|---|
| Compilation TypeScript (`tsc --noEmit`) et Angular (`ngc --noEmit`) | Réussie selon les contrôles de développement |
| Contrôle des 25 identifiants, fichiers image et routes | Réussi selon les contrôles automatisés |
| Accueil, quatre onglets et compteurs | Observés sur le téléphone |
| Catalogue, cartes, photos et fiches détaillées | Observés sur le téléphone |
| Filtres de recherche : Chant, Italie, Frisé + Italie, Frisé + France | Observés sur le téléphone |
| Favoris : ajout, affichage et compteur | Observés sur le téléphone |
| **Favoris conservés après fermeture et relance** | **Testé et confirmé sur le téléphone** |
| **Catalogue, photos, recherche et favoris en mode avion** | **Testé et confirmé sur le téléphone** |
| Appel GBIF | Vérifié en environnement de test ; nom scientifique observé lors de recherches précédentes |

### 10.3 Vérification hors connexion

Les fiches et les photographies sont enregistrées localement. **En mode avion**, le catalogue et les favoris restent accessibles ; la requête scientifique à GBIF peut échouer sans empêcher la consultation des races.

<p align="center"><a href="images/20-test-mode-avion.jpg"><img src="images/20-test-mode-avion.jpg" width="300" alt="Fiche Norwich affichée pendant un test en mode avion" /></a><br/><sub><strong>Figure 18 —</strong> Fiche Norwich affichée pendant un test en mode avion.</sub></p>

Ces captures permettent de documenter le **fonctionnement sur un appareil réel** plutôt que de présenter uniquement des écrans de développement.

## 11. Installation et structure de remise

### 11.1 Technologies et composants utilisés

| Technologie / outil | Emploi |
|---|---|
| **Template** `@nativescript/template-tab-navigation-ng` | Base NativeScript Angular à onglets |
| **NativeScript / `@nativescript/core`** | Interface native Android, navigation et `ApplicationSettings` |
| **`@nativescript/angular` et Angular** | Composants, modules, routes et templates |
| **TypeScript** | Modèle et logique applicative |
| **RxJS** | Observables, transformation de données, synchronisation |
| **`NativeScriptHttpClientModule` / HttpClient** | Appels HTTP à GBIF |
| **`NativeScriptFormsModule`** | Liaison des champs du formulaire |
| **Webpack NativeScript** | Construction de l’application |
| **ADB / Android** | Installation et tests sur téléphone |

Le projet utilise les bibliothèques NativeScript / Angular déjà présentes, **sans ajout de plugin externe supplémentaire pour les favoris** : leur stockage repose sur `ApplicationSettings`.

### 11.2 Reproduire la compilation

Disposer de **Node.js, npm, NativeScript CLI** et d’un environnement Android configuré. Depuis un terminal PowerShell :

```powershell
cd "C:\Users\PC\Developer\INF1083-200-26A-06\7.Projects\300153405\B300153405"
npm install
ns build android
```

Pour installer sur un appareil branché et autorisé en débogage USB :

```powershell
adb devices
adb -d install -r ".\platforms\android\app\build\outputs\apk\debug\app-debug.apk"
```

### 11.3 Structure attendue dans le dépôt du cours

```text
INF1083-200-26A-06/
└── 7.Projets/
    └── 300153405/
        ├── B300153405/              # Application native complète
        │   ├── App_Resources/
        │   ├── src/
        │   │   ├── app/
        │   │   └── assets/canaris/    # 25 photographies utilisées par l'application
        │   ├── package.json
        │   └── webpack.config.js
        ├── images/                  # Les 18 captures du présent README
        └── README.md                # Documentation du projet final
```

**Le dossier `B300153405` est celui de l’application.** Le dossier `images` à son niveau contient les preuves du développement et les captures de validation. Le `README.md` est placé **directement dans `300153405`**, afin que GitHub affiche la documentation du projet final. **Sur GitHub, respecter l’orthographe `7.Projets` indiquée par le dépôt du cours** ; le nom `7.Projects` visible dans le chemin de travail local est différent.

## 12. Bilan du projet

La transformation de CanariPassion m’a permis d’appliquer les notions de **programmation Angular modulaire**, d’**observables RxJS**, de **requêtes HTTP**, de **navigation par onglets**, de **recherche multicritère** et de **sauvegarde locale persistante**. Le projet final va au-delà du TP 5 en proposant un véritable catalogue, des fiches détaillées, des favoris et une page d’accueil personnalisée.

**Bilan des fonctionnalités :** 25 races documentées, quatre onglets principaux, fiches détaillées, filtres combinés, favoris persistants et consultation possible hors connexion. Les tests finaux ont été réalisés sur un **téléphone Android physique**.


---

<p align="center"><strong>CanariPassion · Projet final NativeScript / Angular · Collège Boréal · INF1083-200-26A-06</strong><br/>Nom : <strong>Rekaik</strong> · Prénom : <strong>Khaled</strong> · Étudiant <strong>300153405</strong></p>
