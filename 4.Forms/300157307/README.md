# Laboratoire 4 — Forms : Angular ReactiveForms

**Étudiante :** Djida Amara  
**Matricule :** 300157307  
**Cours :** INF1083  
**Projet :** B300157307

## 1. Objectif

L'objectif de ce laboratoire est de créer un formulaire d'inscription avec NativeScript et Angular en utilisant les formulaires réactifs (ReactiveForms), afin de récupérer et de traiter les données saisies par l'utilisateur.

## 2. Préparation de l'environnement

Avant de commencer, j'ai vérifié les outils nécessaires au développement de l'application.

- NativeScript CLI : 9.1.2
- Node.js
- npm
- Visual Studio Code
- Environnement Android

J'ai vérifié la configuration Android avec la commande :

```bash
ns doctor android
```

Aucun problème de configuration Android n'a été détecté.

## 3. Création du projet

J'ai créé mon projet NativeScript avec Angular à l'aide des commandes suivantes :

```bash
ns create B300157307 --template @nativescript/template-blank-ng
cd B300157307
npm install
code .
```

Le projet a été créé avec succès après l'installation des dépendances.

## 4. Création du formulaire ReactiveForms

Dans le fichier `home.component.html`, j'ai remplacé le GridLayout par un StackLayout pour organiser les éléments verticalement.

Le formulaire contient :

- Un champ Email.
- Un champ Username.
- Un bouton sign up.

```html
<StackLayout [formGroup]="signUpForm">
    <TextField hint="Email" keyboardType="email"
        formControlName="email"></TextField>

    <TextField hint="Username"
        formControlName="username"></TextField>

    <Button text="sign up"
        (tap)="onButtonTap()"></Button>
</StackLayout>
```

Dans le fichier `home.component.ts`, j'ai utilisé FormBuilder, FormGroup et Validators.required pour gérer les champs du formulaire.

La méthode suivante permet de récupérer les données saisies et de les afficher dans la console :

```typescript
onButtonTap(): void {
    console.log(JSON.stringify(this.signUpForm.value));
}
```

## 5. Difficultés rencontrées

Lors du lancement de l'application, j'ai rencontré un problème lié à l'absence du fichier `webpack.config.js`.

J'ai créé ce fichier et ajouté la configuration Webpack nécessaire. Cette correction a permis de compiler et de lancer correctement l'application sur Android.

## 6. Exécution et résultat

J'ai lancé l'application avec la commande suivante :

```bash
ns run android
```

Après avoir rempli les champs Email et Username, j'ai cliqué sur le bouton **sign up**.

Les données ont été affichées dans la console au format JSON :

```json
{"email":"djida@example.com","username":"djida"}
```

<img width="233" height="502" alt="1" src="https://github.com/user-attachments/assets/4d5870a5-b0d7-442c-82dd-678c77fb128f" />

<img width="960" height="540" alt="2" src="https://github.com/user-attachments/assets/0005c9d3-51eb-4798-b5d4-ca6b11aec8d2" />


## 7. Publication sur GitHub

Après avoir vérifié le fonctionnement de l'application, j'ai publié mon projet sur GitHub dans mon dossier personnel :

`4.Forms/300157307/B300157307`

La publication a été réalisée avec succès sous mon compte GitHub `amaradjida7-hub`.

## 8. Conclusion

Ce laboratoire m'a permis de comprendre le fonctionnement des formulaires réactifs d'Angular, la validation des champs obligatoires, la gestion des événements et la récupération des données dans une application NativeScript.

J'ai également appris à résoudre un problème de compilation et à publier mon projet sur GitHub.
