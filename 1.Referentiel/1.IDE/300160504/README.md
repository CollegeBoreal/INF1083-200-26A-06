# 300160504 – IDE : Git et GitHub

## 🎯 But du travail

Le but de ce travail est de préparer mon poste de travail pour le cours INF1083 : cloner le dépôt du cours, configurer Git avec mon identité, créer mon répertoire personnel et envoyer mon travail sur GitHub.

---

## 1. Cloner le dépôt du cours

J'ai créé le répertoire `Developer` dans mon dossier personnel, puis j'ai cloné le dépôt du cours avec `git clone` :

```powershell
mkdir ~/Developer -Force
cd ~/Developer
git clone https://github.com/CollegeBoreal/INF1083-200-26A-06.git
```

Git a téléchargé tout le dépôt (17 781 objets) et a créé le dossier `INF1083-200-26A-06`.

![git clone du dépôt du cours](images/01-git-clone.png)

---

## 2. Configurer Git (`~/.gitconfig`)

Pour que mes commits soient signés avec mon identité, Git doit connaître mon nom d'utilisateur GitHub et mon courriel. Cette configuration se trouve dans la section `[user]` du fichier `~/.gitconfig` :

```ini
[user]
        name = Mmounir07
        email = <mon courriel>
```

J'ai vérifié la configuration avec :

```powershell
git config --global user.name
git config --global user.email
```

![Vérification de la configuration Git](images/02-git-config.png)

---

## 3. Créer mon répertoire et envoyer mon travail

Dans chaque travail du cours, je crée un répertoire à mon identifiant (`300160504`) avec un fichier `README.md` et un dossier `images`. Ensuite, j'envoie mon travail sur GitHub avec le cycle de commandes Git :

```powershell
git pull                          # récupérer les changements des autres étudiants
git add 300160504                 # mettre mon répertoire en scène
git status                        # vérifier ce qui sera validé
git commit -m "Mon commentaire"   # valider (commit) avec un commentaire
git push                          # envoyer vers github.com
```

C'est avec ce cycle que j'ai remis mes travaux `0.PlanDeCours` et `2.NativeScript`. Le message `main -> main` à la fin du `git push` confirme que l'envoi a réussi.

---

## ✅ Conclusion

- Le dépôt du cours est cloné dans `~/Developer/INF1083-200-26A-06`.
- Git est configuré avec mon nom d'utilisateur `Mmounir07` et mon courriel.
- Je sais utiliser le cycle `pull` → `add` → `commit` → `push` pour remettre mes travaux.
