# Résumé — TP 6 : Animations (INF1083)

- **Étudiant :** Khalil Rouabah (`300153416`)
- **Projet :** `b300153416` (`6.Animations/300153416/b300153416`)
- **Technologies :** NativeScript, Angular, TypeScript, SCSS, Git

## 1. Mise en place et exécution du projet
- Création du dossier `300153416`, du fichier `README.md` et du dossier `images`.
- Initialisation du projet `b300153416` avec le modèle `Drawer Navigation` Angular sous NativeScript.
- Compilation et lancement de l'application sur l'émulateur Android `emulator-5554` après résolution des erreurs `NG6008` liées aux composants *standalone*.

## 2. Animation déclarative (CSS) — Composant `Home`
- **Vue (`src/app/home/home.component.html`) :** ajout du bouton `<Button text="{N}" class="background"></Button>`.
- **Style (`src/app/home/home.component.scss`) :** définition de `@keyframes bgAnimation` faisant passer `background-color` de `red` à `green` en `2s` avec `animation-fill-mode: forwards`.
- **Logique (`src/app/home/home.component.ts`) :** liaison de la feuille de style via `styleUrls: ["./home.component.scss"]`.
- **Module (`src/app/home/home.module.ts`) :** déplacement de `HomeComponent` de `declarations` vers `imports`.

## 3. Animation impérative — Composant `Browse`
- **Vue (`src/app/browse/browse.component.html`) :** ajout d'un `AbsoluteLayout` contenant l'image référencée (`#cible`, `src="res://icon"`) et le bouton `Animate` lié à `(tap)="animate(cible)"`.
- **Logique (`src/app/browse/browse.component.ts`) :** implémentation de la méthode `animate(view: View)` enchaînant des animations `view.animate(...)` (`opacity`, `translate`, `scale` et `rotate`).
- **Module (`src/app/browse/browse.module.ts`) :** déplacement de `BrowseComponent` de `declarations` vers `imports`.

## 4. Publication sur GitHub
- Synchronisation de la branche `main`, ajout du dossier `6.Animations/300153416` avec `git add`, puis validation (`git commit`) et envoi (`git push origin main`).
<img width="2040" height="1536" alt="e" src="https://github.com/user-attachments/assets/76f7df05-0375-4f31-bd6e-04fc1872f5ea" />
<img width="2040" height="1536" alt="ee" src="https://github.com/user-attachments/assets/310cf0b8-5d37-4072-9951-d10928cfac90" />
<img width="2040" height="1536" alt="eee" src="https://github.com/user-attachments/assets/aa03d0aa-f0e2-4f00-be50-4fa2740ceca8" />
<img width="2040" height="1536" alt="eeee" src="https://github.com/user-attachments/assets/177c984b-5031-415d-9dc4-44663a1686c8" />
<img width="2040" height="1536" alt="eeeee" src="https://github.com/user-attachments/assets/f3d4624f-2dd3-4edd-bb99-2b8959bf7ea9" />
<img width="2040" height="1536" alt="eeeeee" src="https://github.com/user-attachments/assets/de17adbb-38c2-479c-86a9-c58b208eb372" />


