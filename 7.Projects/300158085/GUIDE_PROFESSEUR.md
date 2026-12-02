# SankoTalent — guide pour tester le projet

**Kevin Mayele · 300158085 · INF1083 · Collège Boréal (Toronto)**

Ce guide explique comment installer, lancer et tester l'application mobile SankoTalent. Le dossier `sankotalent/` contient **tout le code source de l'application** : écrans, services, styles, images, traductions et configuration native iOS et Android. Le `README.md` décrit le projet, sa conception et son historique.

Le serveur (base de données Supabase) et le site web sont tenus dans un projet privé, séparé. L'application n'en a pas besoin pour être compilée et testée : sans serveur, elle fonctionne en mode autonome (mode A). Avec le serveur de test, toutes les fonctions en ligne s'ouvrent (mode B).

---

## 1. Ce que contient ce dossier

| Élément | Rôle |
|---|---|
| `sankotalent/src/app/` | Code Angular de l'application : onglets `browse` (Accueil), `home` (Talents et fiche d'un talent), `formations`, `search` (Mon profil, Mon espace, examens), `assistant`, `shared` (services, traductions, accès, graphiques) |
| `sankotalent/src/assets/` | Images : écran d'ouverture (okapi, S), fonds du patrimoine congolais, catégories, photos des métiers |
| `sankotalent/src/_app-common.scss`, `app.ios.scss`, `app.android.scss` | Thèmes clair et sombre, couleurs, cartes |
| `sankotalent/App_Resources/` | Icônes, autorisations (`Info.plist`, `AndroidManifest.xml`), ressources natives |
| `sankotalent/webpack.config.js` | Injection de l'adresse et de la clé publique du serveur au moment de la compilation |
| `sankotalent/package.json` | Dépendances et versions |
| `images/` | Captures d'écran et vidéo de démonstration |
| `README.md` | Description complète du projet |

Les dossiers `node_modules/`, `platforms/` et `hooks/` ne sont pas dans le dépôt : `npm install` et `ns run` les recréent.

Le dépôt ne contient ni mot de passe, ni clé secrète, ni donnée réelle.

## 2. Prérequis

| Outil | Version utilisée | Vérifier avec |
|---|---|---|
| macOS avec Xcode (simulateur iOS) | Xcode 27.2, iPhone 18 Pro iOS 27.2 | `xcodebuild -version` |
| Node.js | 24.15 | `node -v` |
| NativeScript CLI | 9.1.2 | `ns --version` |
| Pour Android (facultatif) | Android Studio, SDK, variable `ANDROID_HOME` | `ns doctor` |

Installation de la CLI si besoin :

```bash
npm install -g nativescript
ns doctor
```

Résultat attendu : `ns doctor` termine sans erreur pour iOS.

## 3. Installer

Depuis la racine du dépôt du cours :

```bash
cd 7.Projects/300158085/sankotalent
npm install
```

Résultat attendu : `added … packages`, sans erreur. Les avertissements de dépréciation de Sass sont normaux.

## 4. Mode A — lancer sans serveur (le plus simple)

```bash
ns run ios
```

Le terminal affiche un avertissement jaune : « SANKOTALENT_PUBLIC_KEY est vide : l'application est compilée SANS serveur ». C'est voulu. Le simulateur s'ouvre ensuite sur l'écran d'ouverture.

Dans ce mode, ce qui fonctionne :
- l'écran d'ouverture animé (environ 3 s ; un toucher le passe) ;
- l'Accueil, avec les catégories illustrées et le bandeau du léopard ;
- l'annuaire des talents (liste publiée en ligne, gardée pour le mode hors connexion) et les fiches ;
- les formations, avec le filtre par domaine et la fiche détaillée ;
- le profil local (photo, géolocalisation, spécialité) ;
- les langues FR/EN, les thèmes clair et sombre, et les animations.

Les fonctions qui demandent un compte (Mon espace, examens, paiements, offres) affichent un message clair : « Comptes indisponibles ».

## 5. Mode B — lancer avec le serveur de test

Le serveur de test est un projet Supabase séparé de la production (`sankotalent-test`, région Canada), rempli de comptes fictifs. Son adresse et sa clé publique sont ci-dessous : une clé publique est faite pour être dans une application, elle ne donne accès qu'à ce que les règles de sécurité du serveur autorisent. Aucune vraie donnée n'est sur ce projet.

```bash
cd 7.Projects/300158085/sankotalent
export SANKOTALENT_URL='https://lihqvmvruoraimahhzhi.supabase.co'
export SANKOTALENT_PUBLIC_KEY='sb_publishable_k-uLK0qKxd4L_RzkTWT8XQ_H_FBFhkJ'
ns run ios
```

Résultat attendu : le terminal affiche « Application compilée pour le projet lihqvmvruoraimahhzhi (PAS la production) », puis l'application s'ouvre. Dans l'onglet Mon profil, le bouton « Se connecter » est actif.

Comptes de démonstration (tous fictifs). Le mot de passe commun est envoyé par courriel par Kevin ; il n'est pas dans le dépôt.

| Rôle | Courriel | Ce qu'on peut tester |
|---|---|---|
| Talent | `christelle.mbuyi@demo.sankotalent.test` | Profil, examens, badges, candidatures, accords |
| Talent avancé | `heritier.kabongo@demo.sankotalent.test` | Progression, observatoire des salaires |
| Apprenant | `emmanuel.kasongo@demo.sankotalent.test` | Formations, paiement simulé, reçu |
| Formateur | `patrick.ilunga@demo.sankotalent.test` | Candidature et contrat de formateur |
| Entreprise vérifiée | `sylvie.mukendi@demo.sankotalent.test` | Offres, candidats, score de correspondance, export CSV |
| Entreprise en attente | `didier.lumbala@demo.sankotalent.test` | Entreprise non vérifiée : ne voit aucun profil |

On peut aussi créer son propre compte depuis l'application (case des conditions à cocher) : il est créé sur le serveur de test.

## 6. Grille de test

Chaque ligne se teste en quelques gestes. Le mode indique s'il faut le serveur.

| N° | Mode | À faire | Résultat attendu |
|---|---|---|---|
| 1 | A | Lancer l'application | Écran d'ouverture : le S, puis l'okapi, puis le slogan ; un toucher passe à l'Accueil |
| 2 | A | Regarder l'icône sur l'écran d'accueil du simulateur | Okapi en fond, S vert en relief |
| 3 | A | Accueil : toucher une catégorie (Réseau, Cybersécurité…) | L'onglet Talents s'ouvre, filtré sur la catégorie |
| 4 | A | Talents : ouvrir une fiche, « Contacter » | Fiche complète ; sur simulateur, message clair indiquant que le courriel n'est pas configuré |
| 5 | A | Talents : « Voir sur la carte » | Carte centrée sur la ville du talent |
| 6 | A | Formations : filtrer par domaine, ouvrir une formation | Fiche avec sessions, prix en USD, programme |
| 7 | A | Mon profil : ajouter une photo (galerie), « Ma position » | Photo affichée ; position (Kinshasa avec `xcrun simctl location <UDID> set 4.3217,15.3126`) |
| 8 | A | Changer la langue (FR ↔ EN) | Tous les textes basculent immédiatement |
| 9 | A | Réglages du simulateur → Apparence sombre | Thème sombre ; fonds du patrimoine congolais (fleuve, village, minerais) toujours visibles en filigrane |
| 10 | A | Couper le réseau du Mac, relancer | Liste des talents toujours là, avec la date de dernière mise à jour |
| 11 | B | Mon profil : créer un compte « Talent » (case des conditions cochée) | Numéro ST-TAL attribué ; bandeau « documents à accepter » |
| 12 | B | Mon espace → Mes accords et contrats : cocher, taper son nom, signer | Preuve ST-ACC avec date, heure et empreinte du texte |
| 13 | B | Mon espace → Examens : passer un examen (gratuit) | Correction automatique, résultat, ressources conseillées, badge si réussi |
| 14 | B | Mon espace → Progression | Radar des 9 spécialités, étape sur 17, courbe des examens |
| 15 | B | Formations : s'inscrire et payer (paiement simulé) | Reçu ST-FAC vérifiable |
| 16 | B | Se connecter avec le compte entreprise de démonstration | Mes offres, candidats avec score de correspondance, export CSV |
| 17 | B | Créer un compte « Entreprise » | Nom légal de l'entreprise, puis représentant et fonction ; entreprise « en attente de vérification » |
| 18 | B | Mon espace → Observatoire des salaires | Spécialités demandées ; fourchettes seulement pour les groupes d'au moins 5 valeurs |
| 19 | B | Mon espace → Notifications : choisir le lingála | Les notifications relues arrivent en lingála, texte d'origine disponible |

## 7. Où regarder dans le code

| Sujet | Fichiers |
|---|---|
| Navigation à onglets et écran d'ouverture | `src/app/app.component.html`, `app.component.ts`, `app-routing.module.ts` |
| Animations (apparition, zoom, pulsation) | `src/app/shared/animations.ts` |
| Bilinguisme | `src/app/shared/langue.service.ts` |
| Annuaire en ligne et mode hors connexion | `src/app/shared/data.service.ts` |
| Caméra, galerie, géolocalisation, courriel | `src/app/search/search.component.ts`, `src/app/shared/courriel.ts`, `src/app/shared/carte.ts` |
| Comptes et appels au serveur | `src/app/shared/compte.service.ts` |
| Accès selon le profil (étudiant, talent, entreprise…) | `src/app/shared/acces.ts` |
| Graphiques (anneau, radar, courbe) | `src/app/shared/graphiques.ts` |
| Accords électroniques et empreinte SHA-256 | `src/app/search/espace/accords.component.ts`, `src/app/shared/empreinte.ts` |
| Thèmes et fonds | `src/_app-common.scss` |

## 8. Tests automatiques de l'application

Sans simulateur, depuis `sankotalent/` après `npm install` :

```bash
node --test tests/parcours-precandidat.test.cjs
```

Résultat attendu : `# tests 11`, `# pass 11`, `# fail 0`. Ces tests vérifient le parcours des examens : une seule tentative créée même après deux appuis, reprise d'un examen quand l'ouverture est annulée, bouton Réessayer sur le résultat.

## 9. Si quelque chose ne marche pas

| Symptôme | Solution |
|---|---|
| `ns run ios` échoue après une mise à jour | `ns clean`, puis `npm install`, puis `ns run ios` |
| Erreur CocoaPods | `cd platforms/ios && pod install`, ou `ns clean` |
| « Comptes indisponibles » | Normal en mode A ; en mode B, vérifier les deux `export` dans le même terminal |
| « SANKOTALENT_URL doit avoir la forme… » | Copier l'adresse exactement, sans barre oblique finale |
| L'icône ne change pas | Supprimer l'application du simulateur, puis relancer |

## 10. Contact

Kevin Mayele — kevinmayele@gmail.com.
