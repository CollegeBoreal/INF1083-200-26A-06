TP06_README_avec_captures.zip[Télécharger le README du TP06 avec ses trois captures](sandbox:/workspace/scratch/d465e9b9187f/TP06_README_avec_captures.zip)

Pour la remise, décompresse le ZIP et place le `README.md` et le dossier `images` dans **`6.Animations\300160862`**, à côté de `b300160862`.

# TP06 — Animations NativeScript Angular

**Yamna Cherif — 300160862**  
INF1083 — Développement d’applications, Collège Boréal

## Objectif

Réaliser une animation déclarative en SCSS et une animation impérative en TypeScript dans une application NativeScript Angular avec menu latéral.

## Lancement sur Android

Démarrer le Pixel 7a dans Android Studio. Depuis le dossier `b300160862`, exécuter les commandes suivantes.

```powershell
npm install
ns devices android
ns run android
```

L’application a compilé et démarré sur `emulator-5554`. Le terminal affiche des avertissements Sass et confirme la synchronisation avec l’émulateur.

00-lancement-android.png

## Home — Animation déclarative

Le bouton `{N}` utilise l’animation SCSS `bgAnimation`. Après un délai d’une seconde, son fond passe du rouge au vert en deux secondes. La propriété `animation-fill-mode: forwards` conserve le fond vert à la fin.

01-home-vert.png

## Browse — Animation impérative

Le bouton **Animate** lance une suite de changements d’opacité, de déplacements, de changements d’échelle et de rotations du logo. À la fin, la console affiche **`Animation finished`**.

02-browse-animation.png
