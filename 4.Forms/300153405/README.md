# 📱 TP 4 — Forms | Reactive Forms avec NativeScript et Angular

<p align="center"><strong>Collège Boréal · INF1083-200-26A-06</strong></p>

**Nom : Rekaik**  
**Prénom : Khaled**  
**Numéro d'étudiant : 300153405**  
**Application : B300153405 — Reactive Forms**

---

## 1. Présentation du travail pratique

Ce laboratoire consiste à réaliser une application mobile Android avec **NativeScript, Angular et TypeScript** pour comprendre les **conteneurs de mise en page** (*layouts*) et les **formulaires réactifs Angular** (*Reactive Forms*).

L'application présente un formulaire d'inscription avec deux champs : **Courriel** et **Nom d'utilisateur**. Lorsque les deux champs sont remplis et que l'utilisateur appuie sur **S'INSCRIRE**, le formulaire récupère les données et les affiche au format **JSON dans la console JavaScript**.

L'objectif est pédagogique : aucune inscription réelle n'est effectuée, aucun compte n'est créé et les données ne sont pas envoyées à un serveur.

Les consignes se trouvent dans le dossier `4.Forms` du dépôt du cours. Le travail est organisé dans `4.Forms/300153405`.

### Objectifs pédagogiques

- Créer une interface native avec `StackLayout`, `ScrollView`, `TextField` et `Button`.
- Configurer `ReactiveFormsModule` et `NativeScriptFormsModule`.
- Construire un formulaire avec `FormBuilder` et `FormGroup`.
- Vérifier les champs obligatoires avec `Validators.required`.
- Relier le formulaire aux composants natifs avec `[formGroup]` et `formControlName`.
- Traiter un événement `(tap)` avec une méthode TypeScript.
- Afficher les valeurs saisies dans la console avec `JSON.stringify()` et `console.log()`.
- Valider l'application sur un véritable téléphone Android.

## 2. Environnement et technologies

| Outil ou technologie | Version utilisée | Utilité |
| --- | --- | --- |
| Node.js | 24.21.0 | Exécution des outils de développement |
| NativeScript CLI | 9.1.1 | Création et compilation de l'application |
| `@nativescript/core` | 9.1.4 | Composants mobiles natifs |
| Angular | 22.0.8 | Composants et formulaire réactif |
| `@nativescript/angular` | 22.0.2 | Intégration d'Angular dans NativeScript |
| TypeScript | 6.0.3 | Programmation et vérification des types |
| RxJS | 7.8.2 | Infrastructure réactive utilisée par Angular |
| Java JDK | 21 | Compilation Android |
| Android SDK | API 36 | Outils de compilation et de débogage |

Le projet utilise les composants Angular **standalone**, conformément au modèle NativeScript employé.

## 3. Création et organisation du projet

### 3.1. Création de l'application

Dans le dossier de l'étudiant, la commande de création du projet est :

```powershell
ns create B300153405 --template @nativescript/template-blank-ng --no-git
```

Le nom `B300153405` respecte le format de remise. L'option `--no-git` évite la création d'un dépôt indépendant à l'intérieur du dépôt du cours.

### 3.2. Structure du travail

```text
4.Forms/
└── 300153405/
    ├── B300153405/
    │   ├── App_Resources/
    │   │   └── Android/
    │   ├── src/
    │   │   ├── app/
    │   │   │   ├── app.component.ts
    │   │   │   ├── app.component.html
    │   │   │   ├── app.routes.ts
    │   │   │   └── home/
    │   │   │       ├── home.component.ts
    │   │   │       ├── home.component.html
    │   │   │       └── home.component.css
    │   │   ├── main.ts
    │   │   └── app.css
    │   ├── package.json
    │   ├── package-lock.json
    │   ├── tsconfig.json
    │   └── webpack.config.js
    ├── images/
    │   └── 6 captures d'écran réelles
    └── README.md
```

**Rôle des fichiers principaux :** `home.component.html` contient le formulaire, `home.component.ts` gère sa logique et ses validations, et `home.component.css` définit son apparence. `main.ts` initialise l'application Angular ; `app.routes.ts` définit la navigation.

**Capture 1 — Projet NativeScript Angular ouvert dans Visual Studio Code :**

<p align="center"><img src="images/01-structure-projet-vscode.png" alt="Structure du projet B300153405 dans Visual Studio Code" width="780"></p>

## 4. Configuration des formulaires réactifs

Le composant principal du laboratoire est `HomeComponent`. Comme le modèle utilisé repose sur une architecture **standalone**, les modules sont importés dans le composant plutôt que déclarés dans un `AppModule`.

```typescript
imports: [
  NativeScriptCommonModule,
  NativeScriptFormsModule,
  ReactiveFormsModule,
]
```

- **`ReactiveFormsModule`** fournit les directives `[formGroup]` et `formControlName`.
- **`NativeScriptFormsModule`** assure la liaison entre les contrôles Angular et les champs natifs.
- **`NativeScriptCommonModule`** apporte les éléments communs nécessaires aux modèles NativeScript Angular.

L'application utilise également les éléments natifs NativeScript et leur prise en charge par Angular. Les vérifications de TypeScript et des modèles Angular sont configurées en mode strict.

## 5. Développement du formulaire HTML

Dans `src/app/home/home.component.html`, un `ScrollView` permet de consulter le formulaire sur différentes tailles d'écran. Un `StackLayout` organise les éléments verticalement.

Le fragment essentiel du formulaire est le suivant :

```xml
<StackLayout [formGroup]="signUpForm">
    <TextField
        formControlName="email"
        hint="Votre adresse courriel"
        keyboardType="email">
    </TextField>

    <TextField
        formControlName="username"
        hint="Votre nom d'utilisateur">
    </TextField>

    <Button
        text="S'INSCRIRE"
        (tap)="onButtonTap()">
    </Button>
</StackLayout>
```

La directive `[formGroup]` associe le conteneur au groupe de contrôles Angular. Chaque `formControlName` lie un champ natif à une propriété du formulaire : `email` ou `username`. L'événement `(tap)` appelle `onButtonTap()` quand l'utilisateur appuie sur le bouton.

L'interface finale présente le titre **« Formulaire d'inscription »**, deux libellés explicites et un bouton vert contrasté. Les textes de validation apparaissent directement sous le champ concerné.

**Capture 2 — Formulaire initial affiché sur le téléphone Android :**

<p align="center"><img src="images/02-formulaire-initial.jpg" alt="Formulaire réactif vide au démarrage sur Android" width="340"></p>

## 6. Programmation TypeScript : FormBuilder et FormGroup

Le composant utilise les éléments de `@angular/forms` demandés par le professeur : `FormBuilder`, `FormGroup` et `Validators`.

```typescript
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
```

Le constructeur reçoit `FormBuilder` par injection de dépendances. La méthode `ngOnInit()` initialise les deux contrôles :

```typescript
signUpForm!: FormGroup;

constructor(private formBuilder: FormBuilder) {}

ngOnInit(): void {
    this.signUpForm = this.formBuilder.group({
        email: ['', Validators.required],
        username: ['', Validators.required],
    });
}
```

- **`FormBuilder`** simplifie la construction du formulaire.
- **`FormGroup`** regroupe les valeurs et l'état de validation des deux champs.
- **`Validators.required`** impose une valeur pour chaque champ.
- **`ngOnInit()`** prépare le formulaire lorsque le composant est initialisé.

La validation demandée porte sur la **présence des valeurs**. `Validators.required` ne contrôle pas à lui seul le format du courriel : cela demanderait une validation supplémentaire, hors des exigences principales du laboratoire.

## 7. Validation des champs obligatoires

Lorsque l'utilisateur appuie sur le bouton sans remplir tous les champs, le programme signale les valeurs manquantes. Le mécanisme utilise l'état des contrôles et `markAllAsTouched()` pour afficher les messages.

### 7.1. Les deux champs sont vides

Le formulaire affiche **« Veuillez saisir votre courriel. »** et **« Veuillez saisir votre nom d'utilisateur. »**. Aucune soumission valide n'est enregistrée.

**Capture 3 — Messages de validation des deux champs obligatoires :**

<p align="center"><img src="images/03-validation-champs-obligatoires.jpg" alt="Validation des champs Courriel et Nom d'utilisateur laissés vides" width="340"></p>

### 7.2. Seul le courriel est rempli

Le message concernant le courriel disparaît ; celui du nom d'utilisateur demeure visible. L'utilisateur sait précisément quel champ compléter.

**Capture 4 — Validation du nom d'utilisateur manquant :**

<p align="center"><img src="images/04-validation-nom-utilisateur.jpg" alt="Courriel rempli, nom d'utilisateur manquant et message d'erreur" width="340"></p>

## 8. Gestion du bouton S'INSCRIRE

Le bouton déclenche la méthode `onButtonTap()`. La logique vérifie l'état du formulaire avant de transmettre les valeurs à la console :

```typescript
onButtonTap(): void {
    this.submitted = true;
    this.confirmationMessage = '';
    this.signUpForm.markAllAsTouched();

    if (this.signUpForm.invalid) {
        return;
    }

    console.log(JSON.stringify(this.signUpForm.value));
    this.confirmationMessage = 'Les données ont été affichées dans la console.';
}
```

Le traitement est le suivant : les champs sont marqués comme touchés ; si une valeur obligatoire manque, la méthode s'arrête. Dans le cas contraire, les données de `signUpForm` sont converties en JSON et affichées par `console.log()`.

Un message de confirmation apparaît également sur l'écran. Il ne remplace pas la sortie console, qui constitue l'objectif principal du TP.

### 8.1. Soumission réussie sur Android

Pour vérifier le fonctionnement, les deux champs ont été renseignés avec des données de démonstration :

| Champ | Exemple saisi |
| --- | --- |
| Courriel | `khaled@example.com` |
| Nom d'utilisateur | `Khaled` |

**Capture 5 — Formulaire rempli et confirmation après la soumission :**

<p align="center"><img src="images/05-soumission-reussie.jpg" alt="Courriel et nom d'utilisateur saisis avec message de confirmation" width="340"></p>

## 9. Affichage du résultat JSON dans la console

Le professeur demande d'afficher les données saisies dans la console. La ligne principale du code est :

```typescript
console.log(JSON.stringify(this.signUpForm.value));
```

Pour les données d'exemple, la sortie attendue est de cette forme :

```json
{"email":"khaled@example.com","username":"Khaled"}
```

La valeur exacte de `username` correspond au texte saisi sur l'appareil, y compris les éventuels espaces. La console Android ajoute un préfixe de journalisation, par exemple `CONSOLE LOG:`.

Sur un téléphone connecté en USB, les logs JavaScript ont été récupérés depuis PowerShell avec les commandes suivantes :

```powershell
adb -d logcat -c
adb -d logcat -v time "JS:*" "*:S"
```

**Capture 6 — Résultat réel affiché dans la console PowerShell :**

<p align="center"><img src="images/06-resultat-json-console.png" alt="Sortie PowerShell confirmant l'affichage JSON email et username" width="780"></p>

Cette capture confirme que l'application transmet bien le courriel et le nom d'utilisateur au journal JavaScript NativeScript.

## 10. Compilation et installation sur Android

### 10.1. Vérifications techniques

Les contrôles ont été exécutés dans le dossier de l'application :

```powershell
cd "C:\Users\PC\Developer\INF1083-200-26A-06\4.Forms\300153405\B300153405"

npm.cmd run typecheck
npm.cmd run check:angular
& "$env:APPDATA\npm\ns.cmd" doctor android
& "$env:APPDATA\npm\ns.cmd" build android
```

Les vérifications TypeScript, Angular et le diagnostic Android ont réussi ; un APK de débogage a été généré. Le fichier se trouve dans :

```text
B300153405/platforms/android/app/build/outputs/apk/debug/app-debug.apk
```

### 10.2. Installation sur un téléphone réel

Activer le **débogage USB**, brancher le téléphone et autoriser la connexion. Puis vérifier et installer l'APK :

```powershell
adb devices
adb -d install -r ".\platforms\android\app\build\outputs\apk\debug\app-debug.apk"
```

Le message `Success` confirme l'installation. Ouvrir ensuite l'application **Reactive Forms** sur le téléphone.

L'identifiant Android déclaré dans le projet est `ca.collegeboreal.forms.b300153405` ; il permet de distinguer cette application des autres TP.

## 11. Bilan des tests réels

Les essais suivants ont été effectués avec un **téléphone Android physique**. Les résultats présentés ci-dessous sont appuyés par les captures de cette documentation.

| Scénario | Résultat constaté | Preuve |
| --- | --- | --- |
| Ouverture de l'application | Formulaire visible, champs initialement vides | Capture 2 |
| Validation de deux champs vides | Deux messages d'obligation affichés | Capture 3 |
| Courriel seul | Message sous le nom d'utilisateur | Capture 4 |
| Courriel + nom d'utilisateur | Message de confirmation affiché | Capture 5 |
| Affichage des données en console | L'objet JSON contient `email` et `username` | Capture 6 |

Ces vérifications confirment l'objectif essentiel du laboratoire : **récupérer les données du formulaire Angular et les afficher dans la console depuis un appareil Android**.

## 12. Conclusion

Ce TP a permis de créer une interface native et un formulaire réactif Angular fonctionnel. Le modèle HTML associe les `TextField` aux contrôles de `FormGroup`, `Validators.required` gère les champs obligatoires et la méthode `onButtonTap()` affiche les données au format JSON dans la console JavaScript.

Les tests sur téléphone démontrent la validation des champs et la récupération effective des données. Le dossier `images` rassemble les captures réelles des étapes de développement et des essais.

## Références

- [Consignes du TP Forms — Collège Boréal](https://github.com/CollegeBoreal/INF1083-200-26A-06/tree/main/4.Forms)
- [Angular — Reactive Forms](https://angular.dev/guide/forms/reactive-forms)
- [NativeScript — Layouts](https://docs.nativescript.org/ui/#layout-containers)
- [NativeScript — Modèles de projets](https://github.com/NativeScript/nativescript-app-templates)
