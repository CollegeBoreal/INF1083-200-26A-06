# ChemVital

*La science dans votre assiette*

Projet final INF1083 · Collège Boréal  
Djida Amara · 300157307 · [amaradjida7-hub](https://github.com/amaradjida7-hub)

ChemVital permet d’explorer les nutriments, les molécules et l’acidité des aliments. Les données sont locales et approximatives. Les calculs servent à l’apprentissage et dépendent notamment de la variété et de la maturité des aliments.

## Parcours

| Accueil | NutriChem | Molécules | BioLab |
| --- | --- | --- | --- |
| ![Accueil](images/accueil.png) | ![NutriChem](images/nutrichem.png) | ![Molécules](images/molecules.png) | ![BioLab](images/biolab.png) |

- **Accueil** anime le logo et propose trois raccourcis.
- **NutriChem** associe deux flux RxJS avec `combineLatest`. Chaque changement d’aliment ou de masse recalcule les valeurs pour 100 g multipliées par la masse en grammes divisée par 100. Par exemple, 200 g de pomme donnent environ 104 kcal.
- **Univers des molécules** présente six fiches animées avec formules, rôles et sources alimentaires. Le glucose et le fructose partagent la formule C₆H₁₂O₆ mais diffèrent par leur structure.
- **BioLab** anime la couleur selon le pH et estime [H₃O⁺] ≈ 10^(−pH) mol/L. Cette approximation suppose une solution aqueuse diluée idéale. Le pH des aliments est indicatif.

## Architecture et plugins

Le projet reprend la structure du modèle NativeScript Angular SideDrawer. Le tiroir a été remplacé par quatre onglets autour du `page-router-outlet`. Les modules Angular sont chargés à la demande. Les données se trouvent dans les composants de `src/app`.

NativeScript Core 9.1, Android 9.1.3, Angular 22, TypeScript 6 et RxJS 7.8. Le thème utilise `@nativescript/theme`, SCSS et les polices Font Awesome locales. Les animations utilisent `View.animate`. Le plugin `nativescript-ui-sidedrawer` reste dans les dépendances du modèle, hors de la navigation active. Aucune API distante ni caméra.

## Exécution Android

Avec Node.js, NativeScript CLI, le JDK, le SDK Android 36 et un émulateur démarré, exécuter depuis la racine du projet après téléchargement du code source.

```powershell
npm ci
ns run android --no-hmr --no-watch
```

L’identifiant Android est `ca.boreal.chemvital.b300157307`. Avant le lancement, fermer toute ancienne session de développement de ChemVital visant le paquet générique. Le mode sans rechargement à chaud permet de tester un démarrage complet.

## Vérifications sur Android

Le 14 décembre 2026 sur emulator-5554, les quatre onglets, le raccourci NutriChem, le sélecteur d’aliments, le curseur et le retour à l’accueil ont été testés. Pour la pomme, BioLab affiche un pH de 3,5 et environ 3,16 × 10⁻⁴ mol/L.
