# Projet :💰 BudgetMalin application mobile de gestion de finances personnelles
# 300152004

## 📝 Résumé

BudgetMalin est une application mobile de gestion de finances personnelles. Ce n'est pas une application bancaire : elle ne se connecte à aucun compte. Elle sert à organiser son argent soi-même : noter ses revenus et ses dépenses, les classer par catégorie, fixer un budget mensuel par catégorie et voir en un coup d'œil s'il reste de la marge.

-Le problème que je résous : on ne sait pas toujours où part son argent. BudgetMalin rend les dépenses visibles et m'alerte quand une catégorie dépasse sa limite.

## 🏷️ Nom de l'application

J'ai choisi le nom **BudgetMalin**, qui associe « budget » et « malin », dans le sens de dépenser intelligemment.

## 📱 Structure de l'application

L'application compte trois onglets, et je navigue entre eux avec la barre du bas :
### 1.🏠 Accueil

<img width="3840" height="2877" alt="225547c6-30d0-4d3c-9def-288f2ce3d170" src="https://github.com/CollegeBoreal/INF1083-200-26A-06/blob/main/7.Projects/300152004/images/01-accueil.png?raw=true" />

L'onglet Accueil me donne une vue d'ensemble de mes finances. En haut, une carte affiche le solde actuel (`450.00 $`), calculé à partir du total des revenus (`2000.00 $`) et du total des dépenses (`1550.00 $`). En dessous, la section « Mes budgets » montre une barre de progression pour chaque catégorie. Le Logement est à `1200 / 1500 $`, alors que la Nourriture est à `350 / 300 $` : sa barre passe au rouge et le message « Budget dépassé ! » apparaît.

### 2.🧾 Opérations

<img width="3840" height="2877" alt="225547c6-30d0-4d3c-9def-288f2ce3d170" src="https://github.com/CollegeBoreal/INF1083-200-26A-06/blob/main/7.Projects/300152004/images/02-operations.png?raw=true" />

L'onglet Opérations me permet d'ajouter une opération grâce à un formulaire. J'y saisis un titre et un montant en dollars, je choisis s'il s'agit d'une dépense ou d'un revenu, puis je sélectionne une catégorie parmi Logement, Nourriture, Transport, Loisirs, Santé et Autre, avant de toucher le bouton « Ajouter ». Les opérations s'affichent dans une liste en dessous, avec leur catégorie, leur date et leur montant : en rouge pour une dépense (`-1200.00 $` pour le logement, `-350.00 $` pour l'épicerie) et en vert pour un revenu (`+2000.00 $` pour le salaire). Je supprime une opération en appuyant dessus.

### 3.🎯 Budgets

<img width="3840" height="2877" alt="225547c6-30d0-4d3c-9def-288f2ce3d170" src="https://github.com/CollegeBoreal/INF1083-200-26A-06/blob/main/7.Projects/300152004/images/03-budgets.png?raw=true" />

L'onglet Budgets me permet de définir la limite mensuelle de chaque catégorie. J'ai fixé `1500` pour le Logement et `300` pour la Nourriture, les autres catégories restant à `0 $` tant que je ne leur donne pas de limite. Ces limites sont sauvegardées automatiquement, et ce sont elles qui alimentent les barres de progression de la page Accueil.

## ⚙️ Partie technique

Templates (patrons) : @nativescript/template-blank-ng (NativeScript + Angular)

Composants utilisés : TabView / TabViewItem (navigation par onglets), StackLayout, GridLayout, ScrollView, ListView, Progress, TextField, Button.

Les plugins : ApplicationSettings (inclus dans @nativescript/core), NativeScriptFormsModule (@nativescript/angular), @nativescript/local-notifications.

## ✅ Conclusion

BudgetMalin répond au besoin de suivre ses revenus et ses dépenses en trois onglets : l'Accueil pour la vue d'ensemble, les Opérations pour la saisie et les Budgets pour les limites par catégorie. L'application permet de voir rapidement où va l'argent et de repérer les catégories qui dépassent leur limite.





