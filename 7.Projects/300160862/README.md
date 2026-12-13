# Recette Express

**Yamna Cherif · Matricule 300160862**

INF1083 — Développement d’applications, Collège Boréal

## Présentation

Recette Express est une application mobile bilingue pour préparer les recettes d’un café. Ses **30 recettes et 30 photos intégrées** sont disponibles hors connexion. En français ou en anglais, on peut ajuster une recette au nombre de convives ou réunir plusieurs recettes dans une seule liste de préparation.

## Menu

| Catégorie | Nombre | Exemples |
| --- | ---: | --- |
| Desserts | 12 | Croffle pistache et chocolat, cheesecake basque, crêpes fraises et chocolat |
| Boissons | 12 | Iced Crème Brûlée Latte, Iced Strawberry Matcha, Iced Pistachio Latte |
| Plats salés | 6 | Wrap shawarma au poulet halal, focaccia halloumi et zaatar |

## Utilisation

- **Recettes** — Filtrez le menu par catégorie et ouvrez une fiche pour voir la photo, le rendement de base, les ingrédients et les étapes. Touchez l’étoile pour enregistrer la recette.
- **Portions** — Utilisez **−** et **+** pour choisir de 1 à 20 portions ou verres. Chaque quantité est recalculée selon la formule `quantité de base × nombre choisi ÷ rendement de base`.
- **Favoris** — Rouvrez une recette enregistrée ou retirez-la de la liste.

Les boutons **FR / EN** sont accessibles depuis les trois onglets. Changer de langue conserve la recette sélectionnée, les quantités et la commande en cours. La langue et les favoris sont conservés après redémarrage.

## Mode commande

Dans **Portions**, ouvrez la section **Préparer ma commande** et ajoutez la recette sélectionnée. Vous pouvez ensuite ajuster chaque ligne ou la retirer. La liste de préparation additionne les quantités uniquement si l’identifiant de l’ingrédient et son unité correspondent. Le lait entier et le lait d’avoine restent donc séparés.

Les deux lattes ci-dessous contiennent chacun 150 ml de lait entier par verre. En réduisant la quantité de Pistachio Lattes de 2 verres à 1, la liste se met à jour immédiatement.

| Commande | Boissons | Lait entier |
| --- | ---: | ---: |
| 3 Iced Crème Brûlée Lattes + 2 Iced Pistachio Lattes | 5 | 750 ml |
| 3 Iced Crème Brûlée Lattes + 1 Iced Pistachio Latte | 4 | 600 ml |

## Choix techniques

L’application utilise **NativeScript en JavaScript** et le modèle `@nativescript/template-blank`. Le composant `TabView` gère les trois onglets. Le stockage local repose sur `ApplicationSettings`.

Le [package.json](B300160862/package.json) déclare les dépendances suivantes.

| Usage | Dépendances et versions déclarées |
| --- | --- |
| Application | `@nativescript/core` (`~9.1.0`), `@nativescript/theme` (`^3.1.0`) |
| Développement | `@nativescript/android` (`9.1.3`), `@nativescript/webpack` (`~5.0.25`) |

## Lancement

Installez Node.js, la CLI NativeScript, le JDK et le SDK Android. Démarrez un émulateur ou connectez un appareil Android. Depuis la racine du dépôt, exécutez ces commandes dans PowerShell.

```powershell
Set-Location '7.Projects/300160862/B300160862'
npm ci
node .\test.mjs
ns run android
```

## Tests

Les tests JavaScript ont validé **600 combinaisons** (30 recettes × 20 quantités), les unités, les limites, les totaux de commande et la séparation des ingrédients ou unités différents. Ils ont aussi confirmé la présence de 30 fichiers JPEG distincts.

Les vérifications suivantes ont réussi sur l’émulateur Android **Pixel 7a**.

| Vérification | Résultat observé |
| --- | --- |
| Navigation et filtres | Les trois onglets s’ouvrent. Les filtres affichent 12 desserts, 12 boissons et 6 plats salés. |
| Photos | Les 30 libellés accessibles ont été détectés dans le menu. |
| Crêpes | La farine passe de 100 g pour 2 portions à 300 g pour 6. |
| Iced Crème Brûlée Latte | Le lait entier passe de 150 ml pour 1 verre à 450 ml pour 3. |
| Passage du français à l’anglais | La sélection reste à 3 verres et affiche « 450 ml of whole milk ». |
| Commande | Le retrait d’un verre fait passer le total de 5 boissons et 750 ml de lait entier à 4 boissons et 600 ml. |
| Redémarrage à froid | La langue choisie et les favoris sont retrouvés. |
| Limites | Les boutons − et + maintiennent la quantité entre 1 et 20. |

**À vérifier** — Ouvrir individuellement les 30 fiches sur Android pour contrôler le rendu de chaque fiche et de sa photo.

## Captures

### Menu de la version finale

<img width="498" height="855" alt="Nouveau menu de Recette Express" src="https://github.com/user-attachments/assets/d467fe0b-572a-440b-b727-638c95a921a9" />

### Première version sur le Pixel 7a

| Recettes | Portions | Favoris après relance |
| --- | --- | --- |
| ![Les trois recettes](images/01-recettes.png) | ![Crêpes pour six, 300 g de farine](images/02-portions.png) | ![Crêpes enregistrées](images/03-favoris.png) |
