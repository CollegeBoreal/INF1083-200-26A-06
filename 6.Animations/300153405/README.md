<div align="center">

# 🎭 TP 6 — Animations

### NativeScript · Angular · TypeScript · SCSS

**INF1083 — Développement d'applications**  
**Identifiant étudiant : `300153405`**  
**Application : `b300153405`**

**Deux approches pour animer une interface mobile : déclarative et impérative.**

</div>

---

## 📖 Présentation

Ce travail pratique met en œuvre **deux animations dans une application mobile Android** créée avec **NativeScript et Angular**, à partir du modèle de navigation par tiroir (*drawer navigation*).

- **Home — Animation déclarative :** un bouton change progressivement de couleur, du **rouge au vert**, en **2 secondes**, avec `@keyframes` en SCSS.
- **Browse — Animation impérative :** une image de caméra réalise une séquence de transformations au toucher du bouton **Animate**, à l'aide de `View.animate()` en TypeScript.

L'application conserve le **menu latéral** permettant de passer d'une page à l'autre.

## 📱 Aperçu de l'application

<div align="center">
  <table>
    <tr>
      <th>🏠 Home — Animation déclarative</th>
      <th>🎬 Browse — Animation impérative</th>
    </tr>
    <tr>
      <td align="center"><img src="images/home.png" alt="Écran Home : bouton à l'état final, de couleur verte" width="250"></td>
      <td align="center"><img src="images/browse.png" alt="Écran Browse : caméra bleue et bouton Animate" width="250"></td>
    </tr>
    <tr>
      <td align="center"><em>État final de la transition CSS</em></td>
      <td align="center"><em>Image servant de cible à la séquence d'animations</em></td>
    </tr>
  </table>
</div>

> Les captures montrent l'interface de l'application. Les mouvements sont visibles en exécutant le projet sur l'émulateur Android.

---

## 🎯 Objectifs pédagogiques

- Distinguer **la programmation déclarative** de **la programmation impérative** appliquées aux animations.
- Définir une transition avec les règles `@keyframes` et les propriétés `animation-*`.
- Déclencher et enchaîner des animations NativeScript en TypeScript.
- Manipuler une vue avec les propriétés `opacity`, `translate`, `scale` et `rotate`.
- Utiliser la liaison d'événement Angular `(tap)` et conserver la navigation latérale.

## 🧰 Technologies utilisées

| Technologie | Utilisation dans le TP |
| --- | --- |
| **NativeScript** | Création et affichage d'une application Android native |
| **Angular** | Organisation en composants `Home` et `Browse` |
| **TypeScript** | Animation impérative et logique des composants |
| **HTML NativeScript** | Définition des interfaces et du bouton `Animate` |
| **SCSS / CSS** | Animation déclarative via `@keyframes` |
| **Android Studio / Émulateur** | Exécution et vérification sur Android |
| **Visual Studio Code** | Édition du projet |

---

## 🟢 1. Animation déclarative — Home

### Principe

L'animation est **décrite dans une feuille de styles** : les états initial et final sont déclarés, puis NativeScript gère le déroulement de la transition.

**Comportement attendu :** `rouge → vert` en `2 secondes`. Le bouton garde sa couleur finale.

### Interface — `home.component.html`

Le contenu principal de Home contient le bouton :

```html
<GridLayout class="page__content">
    <Button text="{N}" class="background"></Button>
</GridLayout>
```

La barre `ActionBar` et l'action `onDrawerButtonTap()` du modèle d'origine sont conservées.

### Styles — `home.component.scss`

```scss
@keyframes bgAnimation {
    from {
        background-color: red;
    }

    to {
        background-color: green;
    }
}

.background {
    animation-name: bgAnimation;
    animation-duration: 2s;
    animation-fill-mode: forwards;
}
```

### Liaison avec Angular — `home.component.ts`

Le composant utilise le fichier SCSS grâce à `styleUrls` :

```typescript
@Component({
    standalone: false,
    selector: 'Home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss']
})
```

### Comprendre les propriétés

| Propriété | Rôle |
| --- | --- |
| `@keyframes bgAnimation` | Décrit les étapes de l'animation |
| `from` / `to` | Fixe la couleur de départ et d'arrivée |
| `animation-name` | Associe l'animation à la classe `.background` |
| `animation-duration: 2s` | Définit une durée de deux secondes |
| `animation-fill-mode: forwards` | Conserve le style du dernier état |

<div align="center">
  <img src="images/home.png" alt="Animation Home terminée : bouton vert" width="300">
  <p><em>Résultat obtenu sur Android : le bouton est vert à la fin de l'animation.</em></p>
</div>

---

## 🔵 2. Animation impérative — Browse

### Principe

L'animation est **déclenchée dans le code TypeScript**. Chaque transformation est programmée et les appels `.then()` permettent d'enchaîner les étapes dans un ordre précis.

La cible est une **image de caméra bleue** enregistrée dans `src/assets/cible.png`.

### Interface — `browse.component.html`

```html
<GridLayout class="page__content">
    <StackLayout>
        <AbsoluteLayout
            width="300"
            height="300"
            class="bg-primary m-15"
            borderRadius="20">

            <Image
                #cible
                src="~/assets/cible.png"
                width="80"
                height="80"
                stretch="aspectFit"
                class="img-rounded">
            </Image>
        </AbsoluteLayout>

        <Button
            text="Animate"
            (tap)="animate($any(cible))"
            class="btn btn-primary btn-active">
        </Button>
    </StackLayout>
</GridLayout>
```

Le menu de navigation latéral du modèle est également conservé sur Browse.

**Éléments clés :**

- `#cible` désigne l'image à animer ;
- `(tap)` déclenche la méthode `animate()` ;
- `$any(cible)` permet de passer la référence de l'image au traitement TypeScript ;
- `AbsoluteLayout` définit la zone visuelle de l'animation.

### Logique — `browse.component.ts`

Le composant importe `View` depuis `@nativescript/core` :

```typescript
import { Application, View } from '@nativescript/core'
```

La méthode suivante est ajoutée à `BrowseComponent`, sans retirer la logique existante du tiroir de navigation :

```typescript
animate(view: View) {
    let duration = 300;

    view.animate({ opacity: 0, duration: duration })
        .then(() => view.animate({ opacity: 1, duration: duration }))
        .then(() => view.animate({
            translate: { x: 200, y: 200 }, duration: duration
        }))
        .then(() => view.animate({
            translate: { x: 0, y: 0 }, duration: duration
        }))
        .then(() => view.animate({
            scale: { x: 5, y: 5 }, duration: duration
        }))
        .then(() => view.animate({
            scale: { x: 1, y: 1 }, duration: duration
        }))
        .then(() => view.animate({ rotate: 180, duration: duration }))
        .then(() => view.animate({ rotate: 0, duration: duration }))
        .then(() => {
            console.log('Animation finished');
        })
        .catch((e) => {
            console.log(e.message);
        });
}
```

### Séquence des animations

Chaque étape dure **300 ms**. La séquence comprend huit transformations successives.

| Étape | Transformation | Propriété |
| :---: | --- | --- |
| 1 | Disparition | `opacity: 0` |
| 2 | Réapparition | `opacity: 1` |
| 3 | Déplacement vers la droite et le bas | `translate: { x: 200, y: 200 }` |
| 4 | Retour à la position d'origine | `translate: { x: 0, y: 0 }` |
| 5 | Agrandissement | `scale: { x: 5, y: 5 }` |
| 6 | Retour à la taille d'origine | `scale: { x: 1, y: 1 }` |
| 7 | Demi-tour | `rotate: 180` |
| 8 | Retour à l'orientation initiale | `rotate: 0` |

**Durée théorique totale :** `8 × 300 ms = 2 400 ms` (environ **2,4 secondes**, hors éventuels délais de rendu).

<div align="center">
  <img src="images/browse.png" alt="Interface Browse avec l'image caméra et le bouton Animate" width="300">
  <p><em>Page Browse : l'utilisateur appuie sur « Animate » pour lancer la séquence.</em></p>
</div>

### Image utilisée

<div align="center">
  <img src="images/cible.png" alt="Ressource graphique : icône de caméra" width="110">
  <p><em>Visuel utilisé dans le composant Browse.</em></p>
</div>

### 🎬 Démonstration de l'animation impérative

Cette démonstration présente les différentes transformations de l'image réalisées avec NativeScript et TypeScript :

- Disparition et réapparition.
- Déplacement et retour à la position initiale.
- Agrandissement et réduction.
- Rotation de 180° et retour à l'orientation initiale.

<p align="center">
  <img src="images/browse.gif"
       alt="Animation impérative Browse"
       width="240">
</p>

---

## ⚖️ 3. Déclarative ou impérative ?

| Animation déclarative | Animation impérative |
| --- | --- |
| Décrite dans une feuille **SCSS** | Programmée en **TypeScript** |
| Définit les états à atteindre | Définit et enchaîne les actions |
| Utilise `@keyframes` et `animation-*` | Utilise `View.animate()` et `.then()` |
| Se déclenche à l'affichage de Home | Se déclenche au toucher de **Animate** |
| Exemple : changer une couleur | Exemple : déplacer, agrandir et faire tourner une image |

**À retenir :** en déclaratif, on précise **ce qui doit changer** ; en impératif, le code précise **comment et dans quel ordre** les changements sont effectués.

---

## 🗂️ 4. Organisation du travail

```text
6.Animations/
└── 300153405/
    ├── README.md
    ├── images/
    │   ├── .gitkeep
    │   ├── home.png
    │   ├── browse.png
    │   └── cible.png
    └── b300153405/
        ├── App_Resources/
        ├── src/
        │   ├── assets/
        │   │   └── cible.png
        │   └── app/
        │       ├── home/
        │       │   ├── home.component.html
        │       │   ├── home.component.scss
        │       │   └── home.component.ts
        │       └── browse/
        │           ├── browse.component.html
        │           └── browse.component.ts
        ├── package.json
        └── nativescript.config.ts
```

> `images/` contient les illustrations de ce README ; `b300153405/src/assets/` contient la ressource réellement chargée par l'application.

## ▶️ 5. Création et exécution

### Création du projet

Depuis `6.Animations/300153405/` :

```powershell
ns create b300153405 --template @nativescript/template-drawer-navigation-ng
```

### Lancement sur Android

**Pré-requis :** Node.js, NativeScript CLI, Android SDK, Java JDK et un émulateur Android configuré.

Depuis le répertoire du projet :

```powershell
cd b300153405
ns doctor
ns run android
```

> Si le terminal est déjà ouvert dans `b300153405`, exécuter uniquement `ns doctor` puis `ns run android`.

### Vérification fonctionnelle

1. **Home :** ouvrir la page et observer le passage du bouton du rouge au vert.
2. **Browse :** ouvrir le menu latéral, choisir Browse, puis appuyer sur **Animate**.
3. Observer la disparition, la réapparition, le déplacement, l'agrandissement et la rotation de la caméra.

Les essais ont été effectués avec un **émulateur Android**. La séquence impérative a atteint son terme, comme l'indique le message `Animation finished` dans les journaux d'exécution.

---

## ✅ Bilan

Ce TP illustre deux manières complémentaires de produire des animations avec NativeScript et Angular : une **animation de styles** définie en SCSS et une **séquence interactive** contrôlée en TypeScript.

Les deux réalisations mettent en évidence la différence entre **décrire un résultat** (déclaratif) et **ordonner les opérations** qui mènent à ce résultat (impératif).

<div align="center">
  <strong>INF1083 — TP 6 : Animations · 300153405</strong>
</div>
