# RxJS · Recherche par capitale

Collège Boréal · INF1083 · 300151863 · [Hannibalcarthage](https://github.com/Hannibalcarthage)

## Objectif

Retrouver un pays à partir de sa capitale dans l’onglet Search du modèle @nativescript/template-tab-navigation-ng. Une connexion Internet est nécessaire.

## Structure et flux de données

Dans src/app, app.module.ts fournit le client HTTP NativeScript. search/search.module.ts importe NativeScriptFormsModule. La liaison [(ngModel)] synchronise le TextField avec la propriété name du composant. Le bouton Search lance une seule requête à la fois.

Le modèle Country de shared/country.ts contient id, name et capital. Le service shared/apicall.service.ts encode le texte et envoie une requête à https://countries.nexperts.nl/capital/ suivie de la capitale. L’opérateur RxJS map transforme les objets de l’API. La méthode subscribe place le tableau dans la ListView et le journalise. L’ancien résultat est effacé à chaque nouvelle recherche.

Le cours évoque RapidAPI, mais son exemple de requête utilise directement le service ci-dessus. Aucune clé n’est enregistrée dans le projet.

## Essais Android

Compilation et installation sur Pixel_Android_36. Le lancement initial a dépassé le délai d’attente ADB. L’écran Home est ensuite apparu et l’onglet Search a répondu. La saisie Ottawa a donné Canada dans la liste et `[{"id":0,"name":"Canada","capital":"Ottawa"}]` dans la console. Avec Ottawazzz, le service a renvoyé HTTP 404, le résultat précédent a disparu et le message « Capitale introuvable » est apparu. La compilation a signalé des dépréciations Sass dans les styles du modèle.

## Installation et exécution

Depuis le dossier contenant ce README, utiliser Node.js et npm avec NativeScript CLI, le JDK 17, le SDK Android et un émulateur démarré. Adapter le numéro de l’appareil si nécessaire.

```powershell
cd b300151863
npm install
adb devices
ns build android --no-hmr
ns run android --device emulator-5554 --no-hmr --no-watch
```

Le fichier nativescript.config.ts définit l’identifiant Android propre à cet exercice. Les dépendances et leurs versions figurent dans package.json.

## Captures du 13 décembre 2026

![Accueil du modèle à onglets](images/accueil.png)

![Champ de recherche](images/search.png)

![Canada et Ottawa dans la liste](images/ottawa.png)

![Réponse HTTP 404](images/introuvable.png)

## Assistance déclarée

Exemple de tutorat préparé avec Codex à partir des consignes et des modèles du cours. Codex a adapté le code, effectué les essais décrits et rédigé cette documentation. La validation des conditions de remise et de l’usage de l’IA reste en attente.
