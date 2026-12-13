# Accueil Angular

Collège Boréal · INF1083 · 300151863 · [Hannibalcarthage](https://github.com/Hannibalcarthage)

## Objectif et fonctionnement

Créer une page web Angular avec TypeScript, HTML et CSS. Dans src/app, app.routes.ts dirige la route vide vers le composant Accueil. Le fichier accueil.ts contient le titre, la liste de cours et les signaux. Le gabarit accueil.html utilise l’interpolation, @if et @for. Les règles de présentation sont dans accueil.css.

Au clic sur Cours, visible change de valeur et le gabarit affiche ou masque les éléments. Le bouton Utilisateurs appelle HttpClient, fourni par app.config.ts. La requête GET vers https://jsonplaceholder.typicode.com/users nécessite Internet. La réponse alimente la liste sans recharger la page.

## Résultats

La compilation de production a réussi. Le site compilé a été servi sur le port local 4286 puis ouvert dans Chrome sur Pixel_Android_36. Le premier appui a affiché trois cours, le second a masqué la liste. La requête HTTP a affiché dix noms. La panne réseau n’a pas été simulée. Le port 4200 ci-dessous correspond au serveur de développement.

## Installation et exécution

Depuis le dossier contenant ce README, utiliser Node.js et npm avec un navigateur.

```powershell
cd B300151863
npm install
npm run build
npm start
```

Ouvrir http://localhost:4200 sur le PC. Pour Chrome Android, lancer aussi `adb -s emulator-5554 reverse tcp:4200 tcp:4200` puis ouvrir la même adresse sur l’émulateur.

## Captures du 13 décembre 2026

![Page initiale](images/accueil.png)

![Liste de cours affichée](images/cours.png)

![Dix utilisateurs reçus de l’API](images/utilisateurs.png)

## Assistance déclarée

Exemple de tutorat préparé avec Codex à partir des consignes et des modèles du cours. Codex a adapté le code, effectué les essais décrits et rédigé cette documentation. La validation des conditions de remise et de l’usage de l’IA reste en attente.
