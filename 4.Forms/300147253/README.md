# Laboratoire 8 — Formulaires Angular

**Ameur Azzeddine (300147253)** · Collège Boréal · INF1083 – Développement d’applications

## Objectif

Saisir un courriel et un nom d’utilisateur dans un formulaire réactif NativeScript Angular, puis afficher les deux valeurs au format JSON dans la console.

## Réalisation

Le [gabarit de la page d’accueil](B300147253/src/app/home/home.component.html) utilise un `StackLayout` pour disposer les deux champs et le bouton « sign up ». Le champ Email utilise le clavier courriel.

Dans le [composant Home](B300147253/src/app/home/home.component.ts), `FormBuilder` crée le `FormGroup`. Les deux champs utilisent `Validators.required`. Le composant autonome importe `ReactiveFormsModule` pour les directives du formulaire et `NativeScriptFormsModule` pour la liaison avec les champs natifs. L’événement `tap` appelle `onButtonTap()`, qui journalise les valeurs avec `console.log(JSON.stringify(this.signUpForm.value))`.

## Exécution et vérification

Exécuter les commandes suivantes depuis la racine du dépôt, dans PowerShell, avec le SDK Android et le JDK 17 configurés.

```powershell
Set-Location 4.Forms/300147253/B300147253
npm.cmd ci
ns.cmd doctor android
ns.cmd run android
```

La compilation Android a réussi. Sur l’émulateur `Medium_Phone`, j’ai saisi `lab8@example.com` et `boreal`, puis appuyé sur « sign up ». Le journal Android a affiché :

```json
{"email":"lab8@example.com","username":"boreal"}
```

## Captures d’écran

### 1. Structure du projet dans Visual Studio Code

L’Explorateur montre la racine de `B300147253`, les fichiers de configuration et le dossier `src/app/home`.

![Structure du projet B300147253 dans Visual Studio Code](images/structure-vscode.png)

### 2. Gabarit home.component.html

Le gabarit affiche le `StackLayout`, les deux champs liés au formulaire et le bouton relié à l’événement `tap`.

![Code HTML dans Visual Studio Code](images/home-component-html.png)

### 3. Composant home.component.ts

Le composant importe les modules de formulaire, initialise les champs obligatoires et écrit leurs valeurs dans la console.

![Code TypeScript dans Visual Studio Code](images/home-component-ts.png)

### 4. Formulaire vide sur l’émulateur Android

À l’ouverture, les champs affichent les indications « Email » et « Username ».

![Formulaire vide sur l’émulateur Android](images/formulaire-vide.png)

### 5. Formulaire rempli sur l’émulateur Android

Le formulaire contient le courriel de test `lab8@example.com` et le nom d’utilisateur `boreal`.

![Formulaire rempli sur l’émulateur Android](images/formulaire.png)

### 6. Résultat JSON dans la console

Le terminal affiche la sortie de `adb logcat` après l’appui sur « sign up ».

![Sortie JSON dans le terminal Windows](images/console.png)

## Conclusion

Le laboratoire relie une interface NativeScript à un formulaire réactif Angular. Sur l’émulateur, l’appui sur « sign up » a confirmé que les valeurs saisies dans les deux champs remontent au `FormGroup` et sont affichées ensemble dans la console Android.
