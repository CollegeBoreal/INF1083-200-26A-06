# Recette Express

**Yamna Cherif · 300160862 · INF1083**

Recette Express permet de choisir un dessert et de calculer les quantités à préparer pour 1 à 20 personnes.

## Utilisation

- **Recettes** propose des crêpes, des gaufres et un tiramisu au café sans alcool. Sélectionnez un dessert pour voir les portions de base, les ingrédients et les étapes ou pour l’ajouter aux favoris.
- **Portions** ajuste les quantités avec les boutons − et +. Le calcul est `quantité de base × portions choisies ÷ portions de base`. Les unités sont conservées et les fractions s’affichent en quarts, demis ou trois quarts.
- **Favoris** permet de rouvrir une fiche ou de la retirer. Les choix restent sur l’appareil grâce à `ApplicationSettings`.

## Environnement

Application NativeScript JavaScript basée sur `@nativescript/template-blank`. Les composants graphiques et le stockage viennent de `@nativescript/core`. Aucun plugin fonctionnel supplémentaire. Le modèle inclut `@nativescript/theme`, mais l’interface utilise sa propre feuille CSS. La compilation utilise `@nativescript/webpack` et `@nativescript/android`.

## Lancement

Avec Node.js, la CLI NativeScript, le JDK et le SDK Android installés, démarrer un émulateur ou connecter un appareil Android. Depuis la racine du dépôt, exécuter les commandes suivantes.

```sh
cd 7.Projects/300160862/B300160862
npm ci
ns run android
```

## Tests

- JavaScript — quantités et unités vérifiées pour les trois recettes de 1 à 20 portions, soit 60 combinaisons réussies.
- Émulateur Android Pixel 7a — lancement réussi avec `ns run android --no-hmr --justlaunch`. Les trois onglets se sont ouverts.
- Crêpes — 100 g de farine pour 2 portions au départ. Quatre appuis sur + ont donné 300 g pour 6 portions.
- Favoris — après ajout des crêpes, arrêt forcé et redémarrage à froid de l’application, les crêpes étaient toujours présentes dans Favoris.

## Captures du Pixel 7a

| Recettes | Portions | Favoris après relance |
| --- | --- | --- |
| ![Les trois recettes](images/01-recettes.png) | ![Crêpes pour six, 300 g de farine](images/02-portions.png) | ![Crêpes enregistrées](images/03-favoris.png) |
<img width="498" height="855" alt="image" src="https://github.com/user-attachments/assets/d467fe0b-572a-440b-b727-638c95a921a9" />

