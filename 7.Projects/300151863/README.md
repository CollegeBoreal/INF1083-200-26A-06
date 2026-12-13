# TravelMate — Mon compagnon de voyage

Collège Boréal · INF1083 · Module 7 · 300151863 · [Hannibalcarthage](https://github.com/Hannibalcarthage)

## Présentation et contexte

TravelMate est une application mobile de découverte et de planification. On peut commencer par une idée de destination, consulter la fiche du pays, la conserver et préparer un séjour avec des dates et un budget.

Préparer un voyage demande souvent de passer d’un site à l’autre pour comparer des pays, retrouver une capitale ou organiser un séjour. TravelMate regroupe ces étapes dans une seule interface. Le projet répond à ce besoin courant. Toute motivation personnelle reste à valider avec l’étudiant.

**Problématique** — Comment simplifier la découverte des destinations et la préparation des voyages à partir d’une seule application mobile ?

**Objectif général** — Développer une application mobile permettant de découvrir, d’enregistrer et de planifier des destinations de voyage.

### Objectifs spécifiques

- Faciliter la recherche des destinations par nom de pays ou de capitale.
- Centraliser les informations disponibles sur chaque pays.
- Enregistrer les destinations préférées et les retrouver après la fermeture.
- Simplifier la planification des voyages grâce aux dates et au budget.
- Personnaliser l’accueil à partir du profil local.

| Accueil personnalisé | Explorer | Mes voyages |
|---|---|---|
| ![Accueil](images/travelmate/accueil.png) | ![Fiche du Japon](images/travelmate/japon.png) | ![Budget modifié](images/travelmate/modification.png) |

## Utilisation

La barre inférieure donne accès aux cinq pages.

| Page | Utilisation |
|---|---|
| Accueil | Lire le message de bienvenue, ouvrir son profil ou toucher une carte illustrée du Japon, de la Tunisie ou du Canada. |
| Explorer | Saisir par exemple « Japon » ou « Tokyo », puis toucher Trouver. Les résultats partiels proposent une sélection. La fiche indique le drapeau, la capitale, le continent, la population, les langues et la monnaie. Le cœur ajoute ou retire la fiche des favoris. |
| Favoris | Relire les informations enregistrées, retirer un pays avec le cœur ou préparer un voyage pour cette destination. |
| Voyages | Créer un voyage depuis une fiche ou saisir librement une ville ou un pays. Renseigner les dates au format AAAA-MM-JJ et le budget prévisionnel en dollars canadiens. Modifier les valeurs ou confirmer une suppression. La liste est triée par départ. |
| Profil | Renseigner le prénom, le nom, le courriel et le pays de résidence. Les initiales servent d’avatar. Les compteurs donnent accès aux favoris et aux voyages. |

## Technologies et architecture

Le projet reprend le modèle **@nativescript/template-blank-ng** du cours. NativeScript crée les vues Android. Angular associe chaque route à un composant TypeScript. Les formulaires réactifs valident les entrées. RxJS traite les réponses HTTP et limite l’attente réseau. Les styles CSS définissent les couleurs, les cartes et une courte animation à l’ouverture. Aucun plugin applicatif supplémentaire n’est nécessaire.

| Fichier dans b300151863 | Rôle |
|---|---|
| src/main.ts | Démarrage d’Angular et configuration du routeur et du client HTTP. |
| src/app/app.component.ts et .html | Barre de navigation et indication de l’onglet actif. |
| src/app/app.routes.ts et menu.component.ts | Routes et raccourcis entre les pages. |
| src/app/home/home.component.ts et .html | Accueil et suggestions de destinations. |
| src/app/index-pays.ts et home/pays.service.ts | Index local, recherche, appel REST et conversion des données. |
| src/app/recherche.component.ts et fiche.component.ts | Exploration et favoris. |
| src/app/voyages.component.ts et profil.component.ts | Formulaires, validations et modification des données. |
| src/app/carnet.service.ts | État partagé et sauvegarde locale dans ApplicationSettings. |
| src/app.css et App_Resources/Android | Présentation, icônes et illustrations. |

### Données et confidentialité

L’index local contient 245 entrées issues de l’API [countries.nexperts.nl](https://countries.nexperts.nl/region/asia). La recherche ignore la casse et les accents. L’application interroge ensuite le service par code à deux lettres, par exemple [JP](https://countries.nexperts.nl/JP). Elle ne transmet ni courriel, ni profil, ni budget à ce service. Les données disponibles, les langues et les noms de monnaies dépendent du fournisseur. Certains libellés restent en anglais. L’index peut omettre des territoires ou des variantes de noms.

Les favoris contiennent une copie de chaque fiche au moment de son ajout. Une connexion est nécessaire pour obtenir une nouvelle fiche. Si le service est indisponible, une fiche déjà enregistrée peut être relue. Les voyages et le profil fonctionnent localement. Les montants sont exprimés en CAD sans conversion automatique.

Les données sont enregistrées en JSON dans les préférences de l’application sur cet appareil. Elles ne sont pas chiffrées par TravelMate. Il n’y a ni compte, ni synchronisation, ni serveur personnel. La désinstallation ou l’effacement des données peut les supprimer. Utiliser des informations fictives pour une démonstration.

## Installation et exécution

Environnement de développement Windows avec Node.js 24, npm 11, NativeScript CLI 9, Java 17, Android SDK 36 et l’émulateur Pixel_Android_36. Les versions des dépendances sont définies dans package.json.

Depuis le dossier contenant ce README, lancer PowerShell.

```powershell
Set-Location .\b300151863
npm install
adb devices
ns build android --no-hmr
ns run android --device emulator-5554 --no-hmr --no-watch
```

Si l’émulateur est éteint, le démarrer avant la commande adb.

```powershell
Start-Process "$env:ANDROID_HOME\emulator\emulator.exe" -ArgumentList "-avd Pixel_Android_36"
```

Remplacer emulator-5554 si adb indique un autre identifiant. L’APK de débogage se trouve dans `platforms/android/app/build/outputs/apk/debug/app-debug.apk`. L’identifiant Android `org.tutorat.inf1083m7` conserve la continuité avec le prototype Carnet de voyage.

### Ressources graphiques

Les paysages et pictogrammes sont des créations vectorielles originales réalisées pour TravelMate avec assistance de Codex. Les PNG sont inclus dans le projet. Aucune photographie externe n’est requise. Les drapeaux utilisent les caractères fournis par le service et le rendu de l’appareil.

Le dossier atelier-visuel contient les scripts facultatifs de préparation. Le convertisseur @resvg/resvg-js sert uniquement à produire les PNG. Depuis le dossier de ce README, les commandes suivantes permettent de régénérer les ressources. Elles ne sont pas nécessaires au lancement.

```powershell
npm install --prefix atelier-visuel
node atelier-visuel/dessiner.cjs
node atelier-visuel/index-pays.cjs
```

## Essais et résultats

Tests réalisés le 13 décembre 2026 sur Pixel_Android_36, Android API 36, écran de 320 × 640 pixels. Les captures proviennent de l’application installée avec ADB. Le profil Lina Martin et le voyage au Japon sont des données fictives utilisées pour les essais.

| Vérification | Résultat observé |
|---|---|
| Compilation et installation | APK de débogage compilé et installé. Les cinq pages s’ouvrent depuis la barre inférieure. |
| Accueil | Le prénom enregistré apparaît dans le message de bienvenue. Les [cartes illustrées](images/travelmate/suggestions.png) défilent au-dessus du menu. |
| Pays | Les [suggestions](images/travelmate/explorer.png) donnent accès aux fiches du Japon, de la [Tunisie](images/travelmate/tunisie.png) et du [Canada](images/travelmate/canada.png). |
| Capitale | La saisie Ottawa affiche le Canada, sa population, ses langues et sa monnaie. |
| Aucun résultat | [La saisie zzzz](images/travelmate/aucun.png) efface la fiche précédente et demande de vérifier le nom. |
| Favoris | Le cœur enregistre le Japon. Le bouton [Détails](images/travelmate/details.png) rouvre sa fiche. Le retrait redonne une [liste vide](images/travelmate/retrait.png). |
| Création et modification | Depuis les favoris, Planifier préremplit le Japon. Le séjour du 10 au 18 juin 2027 est [enregistré à 1 800 CAD](images/travelmate/voyages.png), puis modifié à 2 150 CAD. |
| Validations | Un [voyage incomplet](images/travelmate/incomplet.png), un [retour antérieur au départ](images/travelmate/dates.png) et un [courriel incorrect](images/travelmate/courriel.png) sont refusés. |
| Profil | Le [formulaire](images/travelmate/profil-edition.png) enregistre les quatre valeurs. Les initiales LM et les compteurs sont affichés. |
| Premier arrêt forcé et relance | Le profil, le pays favori, les dates et le budget modifié ont été retrouvés. |
| Suppression et seconde relance | Après [confirmation](images/travelmate/confirmation.png), le [voyage disparaît](images/travelmate/suppression.png). Le retrait du favori et la suppression du voyage restent effectifs après redémarrage. Les [compteurs](images/travelmate/compteurs.png) sont revenus à zéro. |

| Recherche par capitale | Favoris |
|---|---|
| ![Ottawa](images/travelmate/capitale.png) | ![Japon enregistré](images/travelmate/favoris.png) |

| Préparation du séjour | Profil après redémarrage |
|---|---|
| ![Formulaire de voyage](images/travelmate/formulaire.png) | ![Profil de démonstration](images/travelmate/profil.png) |

### Difficultés et limites

- La route globale /all de l’API a rejeté la requête. Le script de préparation lit les régions pour bâtir l’index, puis l’application demande uniquement la fiche choisie.
- La configuration de sauvegarde d’un composant Android entrait en conflit avec le manifeste de TravelMate. La règle tools:replace donne priorité à android:allowBackup="false" dans le manifeste de l’application.
- La panne réseau et le délai d’expiration sont gérés dans le code. Ces deux scénarios n’ont pas été simulés. Les essais concernent cet émulateur Android uniquement.
- Les anciennes images situées directement dans images documentent le prototype précédent. Les nouvelles captures se trouvent dans images/travelmate.

## Contributions et statut

Exemple développé dans le cadre du tutorat de 300151863. Codex a adapté le prototype initial, écrit le code des fonctionnalités, créé les illustrations et les icônes, effectué les tests Android et rédigé ce README. Les motivations personnelles, l’appropriation du code par l’étudiant et les conditions d’utilisation de l’IA restent à valider avant une remise évaluée. Aucune publication n’a été effectuée.

