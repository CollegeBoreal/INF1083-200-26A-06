# SankoTalent

**Application mobile bilingue qui met en relation les entreprises de la RD Congo et les professionnels des TI.**

| | |
|---|---|
| **Étudiant** | Kevin Mayele (300158085) |
| **Cours** | INF1083, Collège Boréal (Toronto) |
| **Technologies** | NativeScript 9, Angular 22, TypeScript |
| **Version** | 1.9 |
| **Pour tester** | [GUIDE_PROFESSEUR.md](GUIDE_PROFESSEUR.md) |

<img src="images/ouverture-v17.png" alt="Écran d'ouverture" width="230"> &nbsp; <img src="images/accueil-v17.png" alt="Accueil" width="230"> &nbsp; <img src="images/talents-v17.png" alt="Talents" width="230">

## 1. Résumé

En RD Congo, une entreprise qui cherche un technicien réseau ou un spécialiste en cybersécurité passe souvent par le bouche-à-oreille. SankoTalent rassemble ces professionnels dans une seule application : on parcourt les profils par domaine, on consulte une fiche et on contacte la personne. L'application propose aussi des formations et un espace personnel qui s'adapte au profil de l'utilisateur (professionnel, apprenant ou entreprise).

## 2. Nom de l'application

**SankoTalent** : *Sanko* vient de SANKOVEYA, le projet dont l'application est le prototype mobile, et *Talent* résume la mission, rendre visibles les talents TI congolais. Le slogan, affiché à l'ouverture : « Les bons talents, au bon moment ».

## 3. Design

- **Navigation** : quatre onglets (Accueil, Talents, Formations, Mon profil), avec des pages de détail ouvertes depuis les listes.
- **Thèmes** : clair par défaut, sombre automatique selon le réglage du téléphone.
- **Identité** : un S en relief et un okapi, animal emblématique de la RD Congo, sur l'écran d'ouverture et l'icône ; fonds discrets inspirés du patrimoine congolais.
- **Langues** : français et anglais, plus des langues nationales de la RD Congo.
- **Animations** : écran d'ouverture, apparition des cartes en cascade, retour visuel au toucher.

```
+---------------------------------------------+
|  Accueil | Talents | Formations | Mon profil |
+---------------------------------------------+
      |          |           |            |
  catégories  fiche d'un  fiche d'une   connexion
              talent      formation     et Mon espace
```

## 4. Pages

L'application compte plus de trois pages (la consigne en demande au moins trois).

| Ouverture | Accueil | Talents | Comment ça marche |
|---|---|---|---|
| <img src="images/ouverture-v17.png" width="190"> | <img src="images/accueil-v17.png" width="190"> | <img src="images/talents-v17.png" width="190"> | <img src="images/comment-ca-marche-v17.png" width="190"> |

| Inscription à une formation | Mon profil | Langue nationale | Icône |
|---|---|---|---|
| <img src="images/inscription-formation-v17.png" width="190"> | <img src="images/profil-connexion-v17.png" width="190"> | <img src="images/langue-tshiluba-v17.png" width="190"> | <img src="images/icone-v17.png" width="190"> |

| Talents en anglais | Formations en anglais | Carte |
|---|---|---|
| <img src="images/talents-anglais-v17.png" width="190"> | <img src="images/formations-anglais-v17.png" width="190"> | <img src="images/carte-v17.png" width="190"> |

**Démonstration** (simulateur iPhone 18 Pro) :

<img src="images/demo-v17.gif" alt="Démonstration" width="260">

Vidéo complète : [images/demo-v17.mp4](images/demo-v17.mp4). Les captures des versions précédentes sont dans [images/historique](images/historique).

## 5. Template

| Template | Commande de création |
|---|---|
| `@nativescript/template-tab-navigation-ng` | `ns create sankotalent --template @nativescript/template-tab-navigation-ng` |

<img src="images/template-initial.png" alt="Template de départ" width="200">

Le routage à onglets du template a été conservé ; le contenu et le libellé des onglets ont été remplacés.

## 6. Plugins

Tous viennent de [market.nativescript.org](https://market.nativescript.org).

| Plugin | Utilisation |
|---|---|
| `@nativescript/camera` | Photo de profil |
| `@nativescript/imagepicker` | Photo choisie dans la galerie |
| `@nativescript/geolocation` | Position de l'utilisateur |
| `@nativescript/email` | Courriel prérempli vers un professionnel |
| `@nativescript/secure-storage` | Conservation sécurisée de la session |
| `@nativescript/theme` | Thème de base |

Les autorisations (caméra, photos, position) sont justifiées dans `App_Resources/iOS/Info.plist` et `AndroidManifest.xml`. La position n'est demandée que pendant l'utilisation de l'application.

## 7. Structure

```
300158085/
├── README.md               ce document
├── GUIDE_PROFESSEUR.md     installation et tests
├── images/                 captures et vidéo (historique/ : versions précédentes)
└── sankotalent/            code de l'application NativeScript
    ├── App_Resources/      icônes et autorisations iOS / Android
    ├── src/app/            pages (browse, home, formations, search) et services (shared)
    ├── src/assets/         images de l'application
    └── tests/              tests automatiques
```

## 8. Installation rapide

```bash
cd 7.Projects/300158085/sankotalent
npm install
ns run ios
```

Les étapes complètes, le mode connecté au serveur de test et la liste des tests sont dans [GUIDE_PROFESSEUR.md](GUIDE_PROFESSEUR.md).

## 9. Versions

| Version | Grandes lignes |
|---|---|
| 1.0 à 1.2 | Trois onglets, annuaire de talents, contact par courriel, profil avec caméra et position, bilinguisme, catégories |
| 1.3 | Onglet Formations, thème sombre |
| 1.4 à 1.6 | Comptes utilisateurs et connexion au serveur |
| 1.7 à 1.8 | Thèmes clair et sombre, écran d'ouverture animé, Mon espace selon le profil |
| 1.9 | Nouvelle icône, fonds du patrimoine congolais, espace entreprise, écran « Nouveautés », guide de test |
