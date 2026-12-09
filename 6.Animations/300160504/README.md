# 300160504 – Animations NativeScript

## 🎯 Objectif

Dans ce laboratoire, j'ai créé une application **NativeScript + Angular** avec un **menu tiroir** (drawer). Elle présente les 2 types d'animations de NativeScript :

| Type | Page | Ce qui est animé |
|---|---|---|
| **Déclarative** (animation CSS) | **Home** | Un bouton `{N}` qui passe du **rouge au vert** en 2 s, et une voiture 🏎️ qui **pulse** sans arrêt |
| **Impérative** (animation en code) | **Browse** | Une voiture 🏎️ qui disparaît, se déplace, grossit et tourne quand on appuie sur **ANIMER** |

▶️ Le code à exécuter se trouve dans le dossier [`b300160504`](b300160504).

| Fichier | Rôle |
|---|---|
| [`home/home.component.html`](b300160504/src/app/home/home.component.html) | Bouton `{N}` et voiture de la page Home |
| [`home/home.component.scss`](b300160504/src/app/home/home.component.scss) | Les `@keyframes` des animations CSS |
| [`home/home.component.ts`](b300160504/src/app/home/home.component.ts) | Ajout de `styleUrls` |
| [`browse/browse.component.html`](b300160504/src/app/browse/browse.component.html) | Zone d'animation, élément `#cible` et bouton ANIMER |
| [`browse/browse.component.ts`](b300160504/src/app/browse/browse.component.ts) | La méthode `animate()` |

---

## 1. Création du projet (patron avec tiroir)

```powershell
ns create b300160504 --template @nativescript/template-drawer-navigation-ng
cd b300160504
ns run android
```

Le patron `template-drawer-navigation-ng` crée une application avec un **menu tiroir** (`RadSideDrawer`) et 5 pages : Home, Browse, Search, Featured et Settings. Le menu s'ouvre avec le bouton **☰**.

![Menu tiroir](images/02-menu-tiroir.png)

---

## 2. Animation déclarative (CSS) – page Home

Une animation **déclarative** se décrit **uniquement en CSS**, avec `@keyframes`, sans écrire de code TypeScript.

### `home.component.scss`

```scss
// 1. Animation demandée : la couleur de fond passe du rouge au vert
@keyframes bgAnimation {
    from { background-color: red; }
    to   { background-color: green; }
}

.background {
    animation-name: bgAnimation;
    animation-duration: 2s;
    animation-fill-mode: forwards;   // garde la couleur finale (vert)
}

// 2. Animation supplémentaire : la voiture grossit puis revient, sans arrêt
@keyframes pulseAnimation {
    0%   { transform: scale(1, 1); }
    50%  { transform: scale(1.4, 1.4); }
    100% { transform: scale(1, 1); }
}

.pulse {
    animation-name: pulseAnimation;
    animation-duration: 1.5s;
    animation-iteration-count: infinite;
}
```

| Propriété | Rôle |
|---|---|
| `@keyframes` | Définit les étapes de l'animation (`from`/`to` ou en `%`) |
| `animation-name` | Nom de l'animation à utiliser |
| `animation-duration` | Durée de l'animation |
| `animation-fill-mode: forwards` | Garde l'état final quand l'animation est terminée |
| `animation-iteration-count: infinite` | Répète l'animation sans arrêt |

### `home.component.html`

Il suffit d'appliquer la classe CSS à l'élément :

```xml
<Button text="{N}" class="background" width="160" height="160"></Button>
<Label text="🏎️" class="pulse" fontSize="60"></Label>
```

### `home.component.ts`

Pour que le composant charge la feuille de style, j'ai ajouté **`styleUrls`** dans le décorateur `@Component` :

```typescript
@Component({
    selector: 'Home',
    standalone: false,
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss']
})
```

### Résultat

Au lancement de l'application, le bouton **{N}** commence **rouge** puis devient **vert** après 2 secondes et le reste (`forwards`). La voiture en dessous grossit et rapetisse sans arrêt.

![Animation CSS - page Home](images/01-home-css.png)

---

## 3. Animation impérative (code) – page Browse

Une animation **impérative** est lancée **dans le code TypeScript**, avec la méthode `view.animate()`.

### `browse.component.html`

L'élément à animer est marqué avec une **variable de référence** `#cible`. Le bouton appelle `animate()` sur l'évènement `(tap)` :

```xml
<AbsoluteLayout width="300" height="300" backgroundColor="#1E3A8A" borderRadius="20">
    <Label #cible text="🏎️" fontSize="60" left="110" top="105"></Label>
</AbsoluteLayout>

<Button text="ANIMER" (tap)="animate()"></Button>
<Label [text]="etat"></Label>
```

![Page Browse](images/03-browse.png)

### `browse.component.ts`

`@ViewChild('cible')` récupère l'élément `#cible`. La méthode `animate()` enchaîne **8 animations** les unes après les autres. Chaque `view.animate()` retourne une **Promise**, et `.then()` lance l'animation suivante quand la précédente est terminée :

```typescript
@ViewChild('cible', { static: false }) cible!: ElementRef<View>;

animate(): void {
    const view = this.cible.nativeElement;
    const duration = 300;
    this.etat = 'Animation en cours...';

    view.animate({ opacity: 0, duration: duration })                               // disparaît
        .then(() => view.animate({ opacity: 1, duration: duration }))              // réapparaît
        .then(() => view.animate({ translate: { x: 80, y: 80 }, duration: duration })) // se déplace
        .then(() => view.animate({ translate: { x: 0, y: 0 }, duration: duration }))   // revient
        .then(() => view.animate({ scale: { x: 3, y: 3 }, duration: duration }))   // grossit
        .then(() => view.animate({ scale: { x: 1, y: 1 }, duration: duration }))   // taille normale
        .then(() => view.animate({ rotate: 180, duration: duration }))             // tourne
        .then(() => view.animate({ rotate: 0, duration: duration }))               // revient
        .then(() => {
            this.etat = 'Animation terminée ✅';
            console.log('Animation finished');
        })
        .catch((e) => console.log(e.message));
}
```

| Propriété animée | Effet |
|---|---|
| `opacity` | Transparence (0 = invisible, 1 = visible) |
| `translate` | Déplacement en x et en y |
| `scale` | Agrandissement ou réduction |
| `rotate` | Rotation en degrés |

💡 J'ai utilisé un **emoji** (🏎️) dans un `Label` au lieu d'une image `res://icon`, pour éviter l'erreur *« Missing Image with resourceID »*. J'ai aussi utilisé **`@ViewChild`** au lieu de passer la référence dans le HTML (`animate(cible)`), pour éviter une erreur de type TypeScript.

### Résultat

Après un appui sur **ANIMER**, le texte devient **« Animation en cours... »**, et la voiture disparaît, revient, se déplace, grossit puis **tourne** (ici pendant la rotation) :

![Animation en cours](images/04-animation-en-cours.png)

À la fin de chaque animation, le message **`Animation finished`** s'affiche dans la console de `ns run android` (ici après 3 appuis sur le bouton) :

![Console](images/05-console.png)

---

## ▶️ Exécuter le projet

```powershell
cd b300160504
npm install
ns run android
```

---

## ✅ Conclusion

- **Animation déclarative** : décrite en CSS avec `@keyframes`, appliquée avec une classe. Elle démarre seule au chargement de la page.
- **Animation impérative** : écrite en TypeScript avec `view.animate()` et enchaînée avec des Promises (`.then()`). Elle démarre sur un évènement (`tap`).
- Les 2 animations fonctionnent sur l'émulateur Android, et la console confirme la fin de l'animation en code.
