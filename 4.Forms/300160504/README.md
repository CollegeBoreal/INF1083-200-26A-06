# 300160504 – Forms : formulaire réactif (ReactiveForms)

## 🎯 Objectif

Dans ce laboratoire, j'ai créé une application mobile **NativeScript + Angular** qui utilise un **formulaire réactif** (`ReactiveForms`). L'exercice demande d'**afficher le courriel et le nom d'utilisateur dans la console** quand on appuie sur le bouton.

J'ai réalisé un formulaire d'inscription **« Club F1 »** avec :
- 3 champs : **courriel**, **nom d'utilisateur** et **équipe préférée** ;
- des **validations** (courriel obligatoire et valide, nom d'utilisateur d'au moins 3 caractères) ;
- un bouton **S'INSCRIRE** désactivé tant que le formulaire est invalide ;
- un bouton **EFFACER** qui réinitialise le formulaire ;
- l'affichage du résultat **dans l'application** et **dans la console**.

▶️ Le code à exécuter se trouve dans le dossier [`B300160504`](B300160504). Les fichiers modifiés sont [`home.component.ts`](B300160504/src/app/home/home.component.ts) et [`home.component.html`](B300160504/src/app/home/home.component.html).

---

## 1. Création du projet

J'ai créé le projet avec le patron **blank Angular** de NativeScript :

```powershell
ns create B300160504 --template @nativescript/template-blank-ng
cd B300160504
ns run android
```

![ns create](images/01-ns-create.png)

Après la compilation, l'application par défaut (page **Home** avec « Hello ») s'est installée sur l'émulateur Android `emulator-5554` (Pixel 7a).

![Application par défaut](images/02-app-defaut.png)

---

## 2. Le formulaire réactif (`home.component.ts`)

Pour utiliser les formulaires réactifs dans NativeScript, le composant importe deux modules :
- **`ReactiveFormsModule`** : active `[formGroup]` et `formControlName` ;
- **`NativeScriptFormsModule`** : relie les `TextField` de NativeScript aux formulaires Angular.

Le **`FormBuilder`** est injecté dans le constructeur. Dans `ngOnInit`, je crée le groupe de champs avec leurs **validateurs** :

```typescript
constructor(private formBuilder: FormBuilder) {}

ngOnInit(): void {
  this.signUpForm = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    username: ['', [Validators.required, Validators.minLength(3)]],
    equipe: [''],
  });
}
```

La méthode **`onButtonTap()`** affiche les valeurs du formulaire dans la console avec `JSON.stringify`, puis un message de bienvenue dans l'application :

```typescript
onButtonTap() {
  if (this.signUpForm.invalid) {
    this.message = '❌ Formulaire invalide';
    return;
  }
  console.log(JSON.stringify(this.signUpForm.value));
  const v = this.signUpForm.value;
  this.message = '✅ Bienvenue ' + v.username + ' (' + v.email + ')';
}
```

La méthode **`onReset()`** vide le formulaire avec `signUpForm.reset(...)` et écrit « Formulaire réinitialisé » dans la console.

---

## 3. L'interface (`home.component.html`)

Le `StackLayout` est relié au formulaire avec `[formGroup]="signUpForm"`, et chaque `TextField` est relié à un champ avec `formControlName` :

```xml
<StackLayout [formGroup]="signUpForm" padding="24">

  <TextField formControlName="email" hint="nom@exemple.com" keyboardType="email"></TextField>
  <Label *ngIf="email.value && email.invalid" text="Courriel invalide" color="#EF4444"></Label>

  <TextField formControlName="username" hint="Au moins 3 caractères"></TextField>
  <Label *ngIf="username.value && username.invalid" text="Minimum 3 caractères" color="#EF4444"></Label>

  <TextField formControlName="equipe" hint="ex. Ferrari"></TextField>

  <Button text="S'INSCRIRE" (tap)="onButtonTap()" [isEnabled]="signUpForm.valid"></Button>
  <Button text="EFFACER" (tap)="onReset()"></Button>

  <Label [text]="message"></Label>
</StackLayout>
```

- `*ngIf` affiche un message d'erreur rouge seulement si le champ est rempli **et** invalide.
- `[isEnabled]="signUpForm.valid"` désactive le bouton tant que le formulaire n'est pas valide. Le bouton est aussi **gris** dans ce cas et devient **rouge** quand le formulaire est valide.
- `(tap)` est l'évènement de NativeScript (l'équivalent de `(click)` sur le web).

Au départ, le formulaire est vide et le bouton **S'INSCRIRE** est gris (désactivé) :

![Formulaire vide](images/03-formulaire-vide.png)

---

## 4. Test du formulaire

J'ai rempli le formulaire avec un courriel valide (`mounir@boreal.ca`), le nom d'utilisateur `Mmounir07` et l'équipe `Red Bull`. Le bouton est devenu **rouge** (actif). Après avoir appuyé sur **S'INSCRIRE**, l'application affiche **« ✅ Bienvenue Mmounir07 (mounir@boreal.ca) »**.

![Inscription réussie](images/04-inscription-ok.png)

---

## 5. Résultat dans la console ✅

C'est le résultat demandé : à chaque appui sur **S'INSCRIRE**, le **courriel** et le **nom d'utilisateur** (avec l'équipe) sont affichés dans la console de `ns run android` :

```json
{"email":"mounir@boreal.ca","username":"Mmounir07","equipe":"Red Bull"}
```

On voit aussi la ligne **« Formulaire réinitialisé »** après un appui sur **EFFACER**. Les modifications du code ont été appliquées sans recompiler grâce au **HMR** (`Successfully applied update`).

![Console](images/05-console.png)

---

## ▶️ Exécuter le projet

```powershell
cd B300160504
npm install
ns run android
```

---

## ✅ Conclusion

- J'ai créé une application NativeScript Angular avec le patron `template-blank-ng`.
- J'ai construit un **formulaire réactif** avec `FormBuilder`, `FormGroup` et `formControlName`.
- J'ai ajouté des **validations** (`Validators.required`, `Validators.email`, `Validators.minLength`) avec des messages d'erreur et un bouton désactivé.
- Le courriel et le nom d'utilisateur s'affichent **dans la console** et **dans l'application**.
