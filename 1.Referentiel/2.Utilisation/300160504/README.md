# 300160504 – Exemple complet d'utilisation de Git

Dans ce travail, j'ai fait le scénario complet d'un projet Git : créer un dépôt, faire des commits, créer une branche, la fusionner, puis publier le projet sur GitHub.

🔗 Mon dépôt : **[github.com/Mmounir07/MonProjet](https://github.com/Mmounir07/MonProjet)**

---

## 1. Créer le dépôt sur GitHub

Sur GitHub, j'ai créé un nouveau dépôt **public** appelé `MonProjet` dans mon compte `Mmounir07`, sans README ni licence, pour pouvoir y envoyer un projet local. GitHub affiche alors l'adresse du dépôt : `https://github.com/Mmounir07/MonProjet.git`.

![Création du dépôt MonProjet](images/01-creation-depot.png)

---

## 2. Créer le projet, initialiser Git et faire des commits

J'ai créé le dossier du projet avec un fichier `README.md`, puis j'ai initialisé Git et fait le premier commit :

```powershell
mkdir ~/Developer/MonProjet
cd ~/Developer/MonProjet
Set-Content README.md "# Mon premier projet"
git init
git add README.md
git commit -m "Premier commit"
git log --oneline
```

Ensuite, j'ai modifié le fichier. `git status` montre que `README.md` est **modifié**, et `git diff` montre exactement la ligne ajoutée (en vert, avec un `+`). J'ai enregistré ce changement dans un deuxième commit :

```powershell
Add-Content README.md "Bienvenue dans INF1083"
git status
git diff
git add .
git commit -m "Ajout de la description du projet"
```

![git log, status, diff et commit](images/02-init-commit-diff.png)

---

## 3. Créer une branche et la fusionner

J'ai renommé la branche principale `master` en `main`, puis j'ai créé la branche `fonctionnalite-login` pour développer une nouvelle fonctionnalité sans toucher à `main` :

```powershell
git branch -M main
git checkout -b fonctionnalite-login
Add-Content README.md "Fonctionnalite : page de connexion"
git add .
git commit -m "Ajout de la fonctionnalite login"
git branch
```

Je suis ensuite revenu sur `main` et j'ai fusionné la branche. Git a fait un **fast-forward**, parce que `main` n'avait pas changé entre-temps. `git log --oneline` montre les 3 commits du projet :

```powershell
git checkout main
git merge fonctionnalite-login
git log --oneline
```

![Branche et fusion](images/03-branche-merge.png)

---

## 4. Connecter le projet à GitHub et l'envoyer

J'ai associé mon dépôt local au dépôt GitHub avec `git remote add`, vérifié la connexion avec `git remote -v`, puis envoyé la branche `main` :

```powershell
git remote add origin https://github.com/Mmounir07/MonProjet.git
git remote -v
git push -u origin main
```

Le message `* [new branch] main -> main` confirme l'envoi. L'option `-u` relie ma branche locale `main` à `origin/main`, donc les prochaines fois un simple `git push` suffira.

![remote et push](images/04-remote-push.png)

---

## 5. Résultat sur GitHub ✅

Sur la page du dépôt, on voit la branche `main`, les **3 commits**, le dernier commit « Ajout de la fonctionnalite login » et le contenu du `README.md`.

![Dépôt MonProjet sur GitHub](images/05-depot-github.png)

---

## 🧠 Résumé du flux de travail

```text
git init → git add → git commit → git checkout -b → git commit → git merge → git remote add → git push
```
