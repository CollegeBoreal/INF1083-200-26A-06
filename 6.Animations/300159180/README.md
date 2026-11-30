
# TP – Animations déclaratives et impératives avec NativeScript Angular

**Étudiant :** Zourane Abdenour  
**Identifiant :** 300159180  
**Nom du projet :** `b300159180`  
**Technologie :** NativeScript avec Angular  
**Version du template :** NativeScript 7.0.1

---

## 1. Objectif du travail

L'objectif de cet exercice est de découvrir deux types d'animations dans une application NativeScript avec Angular :

- **Animation déclarative (CSS Animation)** : l'animation est définie dans un fichier de styles SCSS.
- **Animation impérative** : l'animation est exécutée directement dans le code TypeScript du composant.

L'exercice permet également de découvrir les gestes (*Gestures*) et l'utilisation de la méthode `animate()`.

## 2. Création du projet

Le projet est créé avec le template Drawer Navigation pour NativeScript Angular.

Commande utilisée :

```bash
ns create b300159180 --template @nativescript/template-drawer-navigation-ng
```

Ensuite, ouvrir le dossier du projet :

```bash
cd b300159180
```

Ouvrir le projet dans Visual Studio Code :

```bash
code .
```

## 3. Animation déclarative – CSS Animation

### 3.1 Modification du composant Home

Fichier : `home.component.html`

La ligne initiale est remplacée par un bouton :

```html
<Button text="{N}" class="background"></Button>
```

### 3.2 Création du fichier SCSS

Créer un nouveau fichier nommé :

`home.component.scss`

Ajouter le code suivant :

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

### 3.3 Modification du composant Home

Fichier : `home.component.ts`

Ajouter la propriété `styleUrls` dans le décorateur `@Component` :

```typescript
@Component({
    selector: "Home",
    templateUrl: "./home.component.html",
    styleUrls: ["./home.component.scss"]
})
```

### 3.4 Résultat attendu

Le bouton commence avec une couleur rouge et passe progressivement au vert pendant une durée de 2 secondes. La couleur verte est conservée à la fin de l'animation grâce à `animation-fill-mode: forwards`.

## 4. Animation impérative – TypeScript

### 4.1 Modification du composant Browse

Fichier : `browse.component.html`

Remplacer le contenu demandé par le code suivant :

```html
<StackLayout>
    <AbsoluteLayout width="300" height="300" class="bg-primary m-15" borderRadius="20">
        <Image #cible src="res://icon" class="img-rounded"></Image>
    </AbsoluteLayout>

    <Button
        text="Animate"
        (tap)="animate(cible)"
        class="btn btn-primary btn-active">
    </Button>
</StackLayout>
```

Le bouton permet de déclencher l'animation lorsqu'on appuie dessus.

### 4.2 Modification du composant Browse

Fichier : `browse.component.ts`

Ajouter `View` dans l'importation de NativeScript :

```typescript
import { Application, View } from "@nativescript/core";
```

Ajouter ensuite la méthode `animate(view: View)` dans la classe `BrowseComponent` :

```typescript
animate(view: View) {
    let duration = 300;

    view.animate({ opacity: 0, duration: duration })
        .then(() => view.animate({ opacity: 1, duration: duration }))
        .then(() => view.animate({ translate: { x: 200, y: 200 }, duration: duration }))
        .then(() => view.animate({ translate: { x: 0, y: 0 }, duration: duration }))
        .then(() => view.animate({ scale: { x: 5, y: 5 }, duration: duration }))
        .then(() => view.animate({ scale: { x: 1, y: 1 }, duration: duration }))
        .then(() => view.animate({ rotate: 180, duration: duration }))
        .then(() => view.animate({ rotate: 0, duration: duration }))
        .then(() => {
            console.log("Animation finished");
        })
        .catch((e) => {
            console.log(e.message);
        });
}
```

### 4.3 Explication des animations

| Propriété | Fonction |
|---|---|
| `opacity` | Fait disparaître puis réapparaître l'image. |
| `translate` | Déplace l'image. |
| `scale` | Agrandit puis réduit l'image. |
| `rotate` | Effectue une rotation de 180 degrés puis revient à sa position initiale. |
| `duration` | Définit la durée de chaque animation en millisecondes. |

Les animations sont exécutées successivement grâce aux promesses `.then()`.

### 4.4 Résultat attendu

Lorsque l'utilisateur appuie sur le bouton **Animate**, l'image :

1. Disparaît progressivement.
2. Réapparaît.
3. Se déplace vers une autre position.
4. Revient à sa position initiale.
5. S'agrandit.
6. Retrouve sa taille normale.
7. Effectue une rotation de 180 degrés.
8. Revient à sa position initiale.

Lorsque l'animation est terminée, le message suivant apparaît dans la console :

```text
Animation finished
```

## 5. Conclusion

Ce travail m'a permis de découvrir deux méthodes d'animation dans NativeScript avec Angular.

L'animation déclarative utilise les styles SCSS pour définir les changements visuels, tandis que l'animation impérative utilise TypeScript et la méthode `animate()` pour contrôler les mouvements et les transformations d'un élément.

Ces deux méthodes permettent d'améliorer l'interactivité et l'expérience utilisateur dans une application mobile.

