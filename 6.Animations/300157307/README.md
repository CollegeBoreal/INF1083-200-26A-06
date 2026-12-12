# 🌸 TP 6 — Animations | Pink Motion

## 👩‍💻 Informations personnelles

| Information | Description |
|---|---|
| Nom et prénom | Djida Amara |
| Matricule | 300157307 |
| Cours | INF1083 |
| Établissement | Collège Boréal |
| Projet | b300157307 |
| Application | Pink Motion |

## 🎯 1. Objectif du TP

L'objectif de ce travail pratique est de découvrir et d'implémenter deux types d'animations dans une application mobile NativeScript avec Angular :

- L'animation déclarative avec CSS et SCSS.
- L'animation impérative avec TypeScript.

J'ai personnalisé mon application avec un thème rose et une interface appelée **Pink Motion**.

## 🛠️ 2. Technologies utilisées

- NativeScript
- Angular
- TypeScript
- HTML
- SCSS
- Visual Studio Code
- Émulateur Android
- Git et GitHub

## 🚀 3. Création du projet

Le projet a été créé avec le template Drawer Navigation, qui permet d'utiliser un menu de navigation latéral.

```bash
ns create b300157307 --template @nativescript/template-drawer-navigation-ng
cd b300157307
code .
```

## 🎨 4. Animation déclarative — Home

L'animation déclarative est réalisée dans le composant Home à l'aide des propriétés CSS.

Le bouton contenant mon matricule passe automatiquement du rouge au vert en deux secondes.

```scss
@keyframes bgAnimation {
    from { background-color: red; }
    to { background-color: green; }
}

.background {
    animation-name: bgAnimation;
    animation-duration: 2s;
    animation-fill-mode: forwards;
}
```

### 📸 Résultat de la page Home

![Page Home de Pink Motion](images/1.png)

## 💗 5. Animation impérative — Browse

Dans le composant Browse, j'ai créé une interface interactive permettant d'animer un cœur rose en cliquant sur le bouton **LANCER L'ANIMATION**.

J'ai utilisé un Label NativeScript contenant un cœur à la place de l'image proposée initialement, car celle-ci ne s'affichait pas correctement.

La méthode `animate(view: View)` permet d'enchaîner les animations suivantes :

| Étape | Animation | Durée |
|---|---|---|
| 1 | Disparition | 300 ms |
| 2 | Réapparition | 300 ms |
| 3 | Déplacement | 300 ms |
| 4 | Retour à la position initiale | 300 ms |
| 5 | Agrandissement × 5 | 300 ms |
| 6 | Retour à la taille initiale | 300 ms |
| 7 | Rotation à 180° | 300 ms |
| 8 | Retour à la rotation initiale | 300 ms |

La durée totale programmée est de 2,4 secondes.

### ✨ Démonstration animée

![Animation du cœur Pink Motion](images/gif.gif)

### 🎬 Vidéo complète



https://github.com/user-attachments/assets/847b1c7f-4809-4862-88dc-9ce1045bf840



## 🌷 6. Personnalisation de l'application

Pour rendre mon application originale, j'ai choisi :

- Un fond rose poudré.
- Des boutons aux coins arrondis.
- Une fleur décorative sur la page Home.
- Un cœur rose animé sur la page Browse.
- Mon nom et mon matricule.
- Une interface harmonieuse appelée Pink Motion.

## 📱 7. Tests sur Android

Pour lancer l'application, j'ai utilisé la commande :

```bash
ns run android
```

| Test | Résultat |
|---|---|
| Compilation de l'application | ✅ Réussie |
| Navigation latérale | ✅ Fonctionnelle |
| Animation déclarative | ✅ Couleur finale verte |
| Affichage du cœur | ✅ Réussi |
| Bouton d'animation | ✅ Fonctionnel |
| Fin de la séquence d'animation | ✅ Réussie |

Le terminal affiche le message suivant à la fin de la séquence :

```text
Animation finished
```

## 📝 8. Conclusion

Ce travail pratique m'a permis de comprendre la différence entre les animations déclaratives et impératives dans NativeScript.

J'ai appris à utiliser les animations CSS, la méthode `View.animate()` et les promesses TypeScript pour enchaîner plusieurs transformations.

J'ai également appris à personnaliser une interface mobile et à intégrer un GIF animé dans un fichier README.

---

🌸 **Pink Motion — Réalisé par Djida Amara**

🎓 **Collège Boréal — INF1083 — TP 6**
