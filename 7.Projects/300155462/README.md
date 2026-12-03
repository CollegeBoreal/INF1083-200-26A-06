# Carnet de campus

Zakaria Mamssi · INF1083 · Groupe 06

Carnet de campus organise les révisions par cours. L’étudiant peut ajouter une tâche, la marquer comme terminée et la rouvrir. Le compteur d’accueil affiche le nombre de révisions restantes.

## Les trois écrans

Ces captures montrent l’aperçu web des trois onglets. Il reprend le service de révisions du projet et utilise le stockage local du navigateur. Les exemples affichés sont des données de démonstration.

| Cours | Ajouter | Révisions |
| --- | --- | --- |
| Liste des cours et nombre de révisions restantes | Choix du cours et saisie de la tâche | Tâches à faire et terminées, avec possibilité de rouvrir une tâche |
| [![Liste des cours et compteur](images/apercu-01-cours.jpg)](images/apercu-01-cours.jpg) | [![Formulaire de nouvelle révision](images/apercu-02-ajouter.jpg)](images/apercu-02-ajouter.jpg) | [![Liste des révisions et leur état](images/apercu-03-revisions.jpg)](images/apercu-03-revisions.jpg) |

## Patron et dépendances

- **Patron** `@nativescript/template-tab-navigation-ng` pour les trois onglets.
- **Interface** Angular et `@nativescript/angular` pour relier les vues aux données.
- **Stockage** `ApplicationSettings` de `@nativescript/core` conserve les révisions entre deux ouvertures de l’application.

## Exécution

Avec Node.js, npm, la CLI NativeScript et un appareil Android ou un émulateur configuré, depuis ce dossier :

```powershell
cd b300155462
npm install
ns run android
```

## Vérification sur appareil

Dans Ajouter, choisir un cours et saisir une tâche. Dans Révisions, la marquer comme terminée puis la rouvrir. Vérifier le compteur dans Cours et la conservation des tâches après redémarrage.

## Vérification locale

Le test du service couvre l’ajout, la validation, la réouverture et la relecture des révisions avec un stockage simulé. La vérification sur Android reste à faire.

![Résultats de la vérification](images/verification.png)
