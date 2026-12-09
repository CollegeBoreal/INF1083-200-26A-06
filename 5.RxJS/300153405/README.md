# 🐤 TP 5 — RxJS | Développement de CanariPassion

<p align="center"><strong>Collège Boréal · INF1083-200-26A-06 · Étudiant 300153405</strong></p>

> **Projet :** une application mobile Android de recherche et de découverte de **25 races de canaris**, développée avec **NativeScript, Angular, TypeScript et RxJS**.  
> **Nom de l’application affiché sur le téléphone :** **CanariPassion**.  
> **Nom du dossier du projet pour la remise :** **`B300153405`**.

Ce README décrit **le processus de réalisation du TP**, depuis les consignes du cours et la création du projet jusqu'à l'intégration des images et aux tests sur un téléphone Android. Les captures présentées sont des images de travail et de validation conservées pendant le développement. Les extraits de code décrivent **la version finale** de l'application ; certaines captures montrent une étape antérieure de son élaboration.

**Documentation illustrée : 20 captures réelles**, sélectionnées dans les échanges de développement (**13 de préparation, programmation et intégration**, puis **7 de tests sur téléphone**). Les images peuvent être ouvertes en cliquant dessus.

## Sommaire

1. [Objectif du TP](#1-objectif-du-tp)
2. [Analyse des consignes et création du projet](#2-analyse-des-consignes-et-création-du-projet)
3. [Organisation de l'application](#3-organisation-de-lapplication)
4. [Création du modèle de données `Canari`](#4-création-du-modèle-de-données-canari)
5. [Développement du service avec RxJS](#5-développement-du-service-avec-rxjs)
6. [Configuration des modules Angular](#6-configuration-des-modules-angular)
7. [Création de l'interface utilisateur](#7-création-de-linterface-utilisateur)
8. [Programmation du composant et normalisation des recherches](#8-programmation-du-composant-et-normalisation-des-recherches)
9. [Intégration des 25 photographies](#9-intégration-des-25-photographies)
10. [Requête HTTP avec `HttpClient` et API GBIF](#10-requête-http-avec-httpclient-et-api-gbif)
11. [Compilation et tests Android](#11-compilation-et-tests-android)
12. [Organisation de la remise et bilan](#12-organisation-de-la-remise-et-bilan)

---

## 1. Objectif du TP

Le TP 5 porte sur l'utilisation de **RxJS** dans une application Angular. Mon objectif a été de concevoir **CanariPassion**, une application Android permettant de :

- saisir le nom complet ou partiel d'une race de canari ;
- rechercher parmi **25 races** et afficher le nombre de résultats ;
- consulter, pour chaque race, **une image**, **l'origine**, **la catégorie**, **les couleurs** et **une description** ;
- retrouver les noms même lorsque la recherche est saisie sans accents ou en majuscules ;
- exploiter les **`Observable` RxJS**, les opérateurs **`map`**, **`catchError`** et une requête HTTP **`HttpClient`** pour récupérer une information scientifique externe ;
- tester l'application sur **émulateur** et **téléphone Android physique**.

Le projet combine une **liste locale de races** et des **photos intégrées à l'application**. L'appel HTTP est utilisé séparément pour consulter l'information scientifique de l'espèce, afin que la recherche des races reste utilisable sans connexion Internet.

## 2. Analyse des consignes et création du projet

### 2.1 Consultation de la partie RxJS du cours

J'ai commencé par consulter le dossier **`5.RxJS`** du dépôt de cours pour suivre la démarche demandée et organiser ma réalisation dans le répertoire de l'étudiant.

<p align="center"><a href="images/01-consignes-rxjs.png"><img src="images/01-consignes-rxjs.png" width="770" alt="Dossier RxJS du cours sur GitHub" /></a><br/><em>Figure 1 — Consultation des consignes et de l'organisation du TP RxJS.</em></p>

### 2.2 Initialisation NativeScript / Angular

L'application a été créée dans VS Code à l'aide du modèle **NativeScript Angular avec navigation par onglets** :

```powershell
ns create CanariPassion --template @nativescript/template-tab-navigation-ng
```

Ce modèle fournit la structure de départ du projet : `App_Resources/`, `src/`, les modules Angular, les fichiers de configuration et la navigation.

<p align="center"><a href="images/02-creation-projet-nativescript.png"><img src="images/02-creation-projet-nativescript.png" width="820" alt="Création du projet CanariPassion avec NativeScript CLI" /></a><br/><em>Figure 2 — Création du projet CanariPassion dans le terminal VS Code.</em></p>

Le nom **CanariPassion** est conservé comme nom de l'application, mais le **dossier de remise** est nommé **`B300153405`** afin de respecter l'organisation demandée dans le dépôt.

## 3. Organisation de l'application

L'application a été structurée autour de deux espaces de code : **`search/`** pour l'interface et son comportement, et **`shared/`** pour le modèle de données et le service.

```text
B300153405/
├── App_Resources/
├── src/
│   ├── app/
│   │   ├── home/                         # Écran du modèle de navigation
│   │   ├── browse/                       # Écran du modèle de navigation
│   │   ├── search/
│   │   │   ├── search.component.html     # Interface visuelle
│   │   │   ├── search.component.ts       # Gestion des événements
│   │   │   ├── search.module.ts          # Module Angular
│   │   │   └── search-routing.module.ts
│   │   ├── shared/
│   │   │   ├── canari.ts                 # Modèle de données
│   │   │   └── apicall.service.ts        # Recherche et HTTP/RxJS
│   │   └── app.module.ts
│   └── assets/
│       └── canaris/                      # Photos associées aux 25 races
├── package.json
├── package-lock.json
└── webpack.config.js
```

<p align="center"><a href="images/03-organisation-projet.png"><img src="images/03-organisation-projet.png" width="790" alt="Arborescence du projet NativeScript Angular dans VS Code" /></a><br/><em>Figure 3 — Organisation progressive des dossiers NativeScript et Angular.</em></p>

La séparation entre les composants et le service permet de garder une interface lisible : le composant déclenche la recherche, tandis que le service centralise les données et le traitement RxJS.

## 4. Création du modèle de données `Canari`

Pour représenter les caractéristiques des races, j'ai défini un modèle TypeScript avec **six propriétés** :

```typescript
export interface Canari {
    nom: string;
    origine: string;
    categorie: string;
    couleur: string;
    description: string;
    image: string;
}
```

Chaque entrée du catalogue utilise cette structure. Le champ `image` contient le chemin vers une photographie locale, et `description` contient un court résumé de la race.

<p align="center"><a href="images/04-modele-canari.png"><img src="images/04-modele-canari.png" width="730" alt="Première version du modèle Canari dans VS Code" /></a><br/><em>Figure 4 — Définition des propriétés du modèle Canari pendant le développement ; le code final utilise une interface TypeScript.</em></p>

## 5. Développement du service avec RxJS

Le service **`ApicallService`** est défini dans `src/app/shared/apicall.service.ts` et déclaré avec `@Injectable({ providedIn: 'root' })`. Il conserve les **25 fiches** et expose une méthode de recherche qui retourne un flux **`Observable<Canari[]>`**.

### 5.1 Préparation du service

Les captures ci-dessous montrent la construction du service, puis son organisation dans le dossier `shared/` :

<table>
<tr>
<td align="center"><a href="images/05-service-rxjs.png"><img src="images/05-service-rxjs.png" width="410" alt="Création du service TypeScript avec Observable et RxJS" /></a><br/><sub>Figure 5 — Programmation du service et des flux RxJS.</sub></td>
<td align="center"><a href="images/06-service-dossier-shared.png"><img src="images/06-service-dossier-shared.png" width="410" alt="Service dans le dossier shared avec map et catchError" /></a><br/><sub>Figure 6 — Centralisation du service dans shared/.</sub></td>
</tr>
</table>

Ces deux images documentent **une étape de programmation**. Dans la version finale, les images ne sont plus choisies automatiquement par une recherche en ligne : les photos ont chacune un chemin local explicite.

### 5.2 Recherche réactive de la version finale

La méthode `searchCanariByName()` normalise le nom saisi, filtre le catalogue et renvoie les résultats avec `of()` et `pipe()`. Les opérateurs `map()` permettent de filtrer puis de préparer une nouvelle liste de résultats ; `catchError()` assure un retour contrôlé si le flux échoue.

```typescript
searchCanariByName(nom: string): Observable<Canari[]> {
    const recherche = this.normaliser(nom);
    return of(this.canaris).pipe(
        map((liste: Canari[]) => recherche
            ? liste.filter(canari =>
                this.normaliser(canari.nom).includes(recherche))
            : []),
        map((liste: Canari[]) => liste.map(canari => ({ ...canari }))),
        catchError(() => of([] as Canari[]))
    );
}
```

**Rôle des éléments RxJS :**

| Élément | Utilisation dans CanariPassion |
|---|---|
| `Observable<Canari[]>` | Type du résultat asynchrone envoyé au composant |
| `of()` | Transformation de la collection locale en émission observable |
| `pipe()` | Enchaînement des étapes de transformation |
| `map()` | Filtrage des races et préparation des résultats |
| `catchError()` | Traitement des échecs du flux avec une valeur de repli |
| `subscribe()` | Réception des résultats dans le composant Angular |
| `HttpClient.get()` | Consultation de l'API scientifique GBIF |
| `timeout()` | Limitation de la durée d'attente de la requête HTTP |

### 5.3 Le catalogue de 25 races

Les races sont regroupées dans quatre catégories utilisées par l'application :

| Catégorie | Nombre | Races enregistrées |
|---|---:|---|
| **Posture** | 16 | Gloster, Yorkshire, Norwich, Border Fancy, Fife Fancy, Bossu belge, Scotch Fancy, Lancashire, Irish Fancy, Stafford, Hoso japonais, Raza Española, Rheinländer, Giboso Español, Berner, Arlequin portugais |
| **Frisé** | 5 | Frisé parisien, Gibber Italicus, Fiorino, Frisé du Nord, Frisé du Sud |
| **Chant** | 3 | Harz Roller, Timbrado espagnol, Malinois Waterslager |
| **Dessin** | 1 | Lizard |
| **Total** | **25** | **25 races et leurs fiches descriptives** |

## 6. Configuration des modules Angular

### 6.1 Module principal

Le fichier `app.module.ts` assure la configuration de l'application. Il intègre notamment **`NativeScriptHttpClientModule`** afin de permettre l'utilisation d'Angular `HttpClient` dans l'application NativeScript.

<p align="center"><a href="images/07-configuration-app-module.png"><img src="images/07-configuration-app-module.png" width="790" alt="Configuration du module app Angular et NativeScriptHttpClientModule" /></a><br/><em>Figure 7 — Configuration du module Angular principal et du client HTTP.</em></p>

### 6.2 Module de recherche

Le fichier `search.module.ts` regroupe les éléments nécessaires à l'écran de recherche. Le module importe notamment **`NativeScriptFormsModule`**, utilisé pour la liaison `[(ngModel)]` du champ de texte.

<p align="center"><a href="images/08-module-recherche.png"><img src="images/08-module-recherche.png" width="790" alt="Configuration du module Angular Search" /></a><br/><em>Figure 8 — Configuration du module Angular de recherche.</em></p>

## 7. Création de l'interface utilisateur

L'interface se trouve dans **`src/app/search/search.component.html`**. Elle comprend un `ActionBar` portant le nom CanariPassion, un titre et un sous-titre, un `TextField`, un bouton **RECHERCHER** et un `ListView` chargé d'afficher les fiches.

```html
<TextField #champRecherche [(ngModel)]="nom"
           hint="Entrez une race de canari"
           (returnPress)="searchCanari()"></TextField>

<Button text="RECHERCHER" (tap)="searchCanari()"></Button>

<ListView [items]="canaris">
    <ng-template let-item="item">
        <Image [src]="item.image" height="170" stretch="aspectFit"></Image>
        <Label [text]="item.nom"></Label>
        <Label [text]="'Origine : ' + item.origine"></Label>
    </ng-template>
</ListView>
```

Le contenu de chaque fiche associe l'image et les caractéristiques de la race. Le `GridLayout` permet de réserver une zone défilante à la liste des résultats, et la couleur jaune rappelle la thématique des canaris.

<p align="center"><a href="images/09-interface-html.png"><img src="images/09-interface-html.png" width="790" alt="Création de la page search.component.html" /></a><br/><em>Figure 9 — Construction de l'interface de recherche avec les composants visuels NativeScript.</em></p>

## 8. Programmation du composant et normalisation des recherches

Le fichier **`search.component.ts`** relie les actions de l'utilisateur à **`ApicallService`**. Lorsqu'on touche le bouton, la méthode `searchCanari()` lit le texte, ferme le clavier et s'abonne à l'observable retourné par le service.

```typescript
this.apiService.searchCanariByName(recherche).subscribe({
    next: (resultats: Canari[]) => {
        this.canaris = [...resultats];
        this.message = resultats.length > 0
            ? `${resultats.length} résultat(s) trouvé(s)`
            : 'Aucune race de canari trouvée !';
        this.cd.detectChanges();
    }
});
```

Le composant utilise aussi **`ChangeDetectorRef`** pour mettre l'interface à jour et `TextField.dismissSoftInput()` pour fermer le clavier après la recherche.

<p align="center"><a href="images/10-composant-recherche-ts.png"><img src="images/10-composant-recherche-ts.png" width="790" alt="Méthode searchCanari avec subscribe dans search.component.ts" /></a><br/><em>Figure 10 — Développement de la méthode de recherche et réception des résultats.</em></p>

### 8.1 Recherche insensible aux accents, à la casse et aux espaces

Pour rendre la recherche plus naturelle, les noms sont **normalisés des deux côtés de la comparaison**, c'est-à-dire pour la saisie de l'utilisateur et pour les noms enregistrés dans le catalogue.

La méthode finale utilise `toLowerCase()`, des remplacements de lettres accentuées, `normalize('NFKD')` et un filtrage des séparateurs. Ainsi :

| Texte saisi | Résultat obtenu |
|---|---|
| `frise` | Frisé parisien, Frisé du Nord, Frisé du Sud |
| `FRISÉ` | Les trois mêmes races |
| `raza` | Raza Española |
| `espanola` | Raza Española |
| `rheinlander` | Rheinländer |
| `GLOSTER` | Gloster |

<p align="center"><a href="images/11-programmation-filtrage.png"><img src="images/11-programmation-filtrage.png" width="790" alt="Étape de programmation du filtrage des noms" /></a><br/><em>Figure 11 — Programmation de la logique de filtrage et de comparaison des noms.</em></p>

## 9. Intégration des 25 photographies

Les photos sont stockées dans **`B300153405/src/assets/canaris/`**. Chaque race possède une image associée au moyen d'un chemin explicite :

```typescript
{
    nom: 'Gloster',
    origine: 'Angleterre',
    categorie: 'Posture',
    couleur: 'Jaune, vert, panaché',
    description: 'Petit canari connu pour sa huppe.',
    image: '~/assets/canaris/gloster.jpg'
}
```

Cette organisation évite de dépendre d'une recherche d'images en ligne au moment d'afficher les résultats. Le catalogue contient **25 références vers des fichiers photographiques** rangés dans le projet.

Le développement s'est déroulé progressivement : une première série de photos a été préparée et enregistrée dans le répertoire `src/assets/canaris`, puis la collection a été complétée.

<table>
<tr>
<td align="center"><a href="images/12-telechargement-photographies.jpg"><img src="images/12-telechargement-photographies.jpg" width="405" alt="Terminal montrant le téléchargement des images des canaris" /></a><br/><sub>Figure 12 — Préparation des photos dans le terminal.</sub></td>
<td align="center"><a href="images/13-dossier-photos-canaris.jpg"><img src="images/13-dossier-photos-canaris.jpg" width="405" alt="Dossier de photos des canaris dans l'Explorateur Windows" /></a><br/><sub>Figure 13 — Organisation des fichiers dans le répertoire assets/canaris.</sub></td>
</tr>
</table>

**Deux répertoires d'images ont des usages distincts :** `B300153405/src/assets/canaris/` contient les images utilisées *dans* l'application ; le dossier `images/`, à côté de ce README, contient les captures d'écran du **développement et des tests**.

## 10. Requête HTTP avec `HttpClient` et API GBIF

Pour compléter les informations du catalogue, j'ai intégré une **requête HTTP réelle** vers l'API **Global Biodiversity Information Facility (GBIF)** :

```text
https://api.gbif.org/v1/species/match?name=Serinus%20canaria
```

La méthode `chargerNomScientifique()` utilise `HttpClient.get()`, puis les opérateurs RxJS `timeout()`, `map()` et `catchError()`. Lorsque les données sont disponibles, elles s'affichent sous la forme **« Espèce (GBIF) : Serinus canaria »**.

```typescript
return this.httpClient.get<{
    canonicalName?: string;
    scientificName?: string;
    matchType?: string;
}>(url).pipe(
    timeout(6000),
    map(reponse => reponse.matchType === 'NONE'
        ? ''
        : String(reponse.canonicalName || reponse.scientificName || '')),
    catchError(() => of(''))
);
```

L'information fournie par GBIF porte sur **l'espèce du canari**, et non sur l'identification individuelle de chaque variété domestique. Le catalogue, les photos et la recherche locale s'affichent indépendamment de cette réponse HTTP.

## 11. Compilation et tests Android

### 11.1 Compilation du projet

Pour construire la version Android, j'ai utilisé NativeScript CLI dans le dossier de l'application :

```powershell
cd B300153405
npm install
ns build android
```

L'APK de débogage est alors généré à l'emplacement :

```text
platforms/android/app/build/outputs/apk/debug/app-debug.apk
```

### 11.2 Tests sur émulateur et sur un téléphone réel

Les premiers essais de l'interface ont été réalisés sur un **émulateur Android** dans Android Studio. J'ai ensuite installé l'APK sur mon **téléphone Android physique** grâce au **débogage USB**, afin de vérifier l'application dans des conditions d'utilisation réelles.

```powershell
adb devices
adb -d install -r ".\platforms\android\app\build\outputs\apk\debug\app-debug.apk"
```

La commande `adb devices` sert à **détecter** le téléphone autorisé ; l'installation s'effectue ensuite avec `adb -d install -r` quand un seul appareil physique est connecté. Les captures ci-dessous proviennent des tests réalisés sur le téléphone physique.

### 11.3 Résultats des essais

| Recherche saisie | Résultat attendu et observé | Fonctionnalité démontrée |
|---|---|---|
| `Gloster` | Une fiche Gloster avec photographie | Recherche simple et affichage des données |
| `frise` | 3 races : Frisé parisien, Frisé du Nord, Frisé du Sud | Accents facultatifs, plusieurs résultats |
| `FRISÉ` | Les mêmes 3 races | Gestion des majuscules et accents |
| `raza` | Une fiche Raza Española | Recherche par partie du nom |
| `giboso` | Une fiche Giboso Español | Recherche partielle et photo locale |
| `fiorino` | Une fiche Fiorino | Recherche et caractéristiques descriptives |
| `Berger Allemand` | « Aucune race de canari trouvée ! » | Gestion d'une recherche sans correspondance |

**Une fiche individuelle avec sa photographie :**

<table>
<tr>
<td align="center"><a href="images/14-test-gloster.jpg"><img src="images/14-test-gloster.jpg" width="242" alt="Recherche Gloster sur téléphone Android" /></a><br/><sub>Figure 14 — Gloster</sub></td>
<td align="center"><a href="images/17-test-raza-espanola.jpg"><img src="images/17-test-raza-espanola.jpg" width="242" alt="Recherche Raza Española sur téléphone Android" /></a><br/><sub>Figure 17 — Raza Española</sub></td>
<td align="center"><a href="images/18-test-giboso-espanol.jpg"><img src="images/18-test-giboso-espanol.jpg" width="242" alt="Recherche Giboso Español sur téléphone Android" /></a><br/><sub>Figure 18 — Giboso Español</sub></td>
</tr>
</table>

**Comparaison des recherches avec et sans accents :**

<table>
<tr>
<td align="center"><a href="images/15-test-frise-sans-accent.jpg"><img src="images/15-test-frise-sans-accent.jpg" width="270" alt="Trois résultats pour frise sans accent" /></a><br/><sub>Figure 15 — « frise » : 3 résultats</sub></td>
<td align="center"><a href="images/16-test-frise-majuscules.jpg"><img src="images/16-test-frise-majuscules.jpg" width="270" alt="Trois résultats pour FRISÉ avec accent" /></a><br/><sub>Figure 16 — « FRISÉ » : 3 résultats</sub></td>
</tr>
</table>

**Autres cas de validation :**

<table>
<tr>
<td align="center"><a href="images/19-test-fiorino.jpg"><img src="images/19-test-fiorino.jpg" width="267" alt="Recherche Fiorino avec photo" /></a><br/><sub>Figure 19 — Fiorino et ses caractéristiques</sub></td>
<td align="center"><a href="images/20-test-aucun-resultat.jpg"><img src="images/20-test-aucun-resultat.jpg" width="267" alt="Recherche Berger Allemand sans correspondance" /></a><br/><sub>Figure 20 — Message de recherche sans correspondance</sub></td>
</tr>
</table>

Ces essais confirment l'affichage des fiches, le filtrage partiel, la normalisation des recherches, les photographies intégrées et le message lorsque le catalogue ne contient aucune correspondance.

## 12. Organisation de la remise et bilan

### 12.1 Structure des fichiers dans le dépôt

La structure finale prévue pour la remise est **exactement la suivante** :

```text
INF1083-200-26A-06/
└── 5.RxJS/
    └── 300153405/
        ├── B300153405/                   # Application NativeScript / Angular
        │   ├── App_Resources/
        │   ├── src/
        │   │   ├── app/
        │   │   │   ├── search/
        │   │   │   └── shared/
        │   │   └── assets/
        │   │       └── canaris/           # 25 photos de races
        │   ├── package.json
        │   ├── package-lock.json
        │   └── webpack.config.js
        ├── images/                       # 20 captures de développement et de tests
        │   ├── 01-consignes-rxjs.png
        │   ├── 02-creation-projet-nativescript.png
        │   ├── ...
        │   └── 20-test-aucun-resultat.jpg
        └── README.md
```

Le nom du **répertoire de l'application** est `B300153405`, tandis que **CanariPassion** reste son nom affiché à l'écran. Le projet NativeScript n'a pas besoin d'être recréé : il suffit d'organiser correctement les dossiers avant la remise.

Les dossiers générés `node_modules/` et `platforms/` ne sont pas destinés à être ajoutés au dépôt Git. Ils peuvent être régénérés localement avec l'installation des dépendances et la compilation.

### 12.2 Bilan

Ce projet m'a permis de mettre en pratique :

- la création d'un projet **NativeScript / Angular** destiné à Android ;
- la structuration d'une application en **composants, modules, modèle et service** ;
- la manipulation d'un **catalogue typé de 25 races** avec TypeScript ;
- les **observables et opérateurs RxJS** pour effectuer des recherches ;
- l'utilisation d'**Angular `HttpClient`** avec une API extérieure ;
- l'intégration de **photographies locales** dans une `ListView` ;
- la validation d'une application sur **émulateur** et sur **téléphone physique**.

> **Note sur les photographies :** les images des races proviennent de sources variées. Le respect des licences et des crédits photographiques doit être vérifié avant toute publication publique, notamment pour les fichiers dont les conditions de réutilisation ne sont pas établies. Cette note concerne les photos du catalogue, distinctes des captures d'écran de ce README.

---

<p align="center"><strong>TP 5 — RxJS · CanariPassion · INF1083-200-26A-06 · Étudiant 300153405</strong></p>
