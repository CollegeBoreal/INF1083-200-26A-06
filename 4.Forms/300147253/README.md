# Laboratoire 8 — Formulaires Angular

**Ameur Azzeddine (300147253)** · Collège Boréal · INF1083 – Développement d’applications

## Objectif

Saisir un courriel et un nom d’utilisateur dans un formulaire réactif NativeScript Angular, puis afficher les deux valeurs au format JSON dans la console.

## Réalisation

Le [gabarit de la page d’accueil](B300147253/src/app/home/home.component.html) utilise un `StackLayout` pour disposer les deux champs et le bouton « sign up ». Le champ Email utilise le clavier courriel.

Dans le [composant Home](B300147253/src/app/home/home.component.ts), `FormBuilder` crée le `FormGroup`. Les deux champs utilisent `Validators.required`. Le composant autonome importe `ReactiveFormsModule` pour les directives du formulaire et `NativeScriptFormsModule` pour la liaison avec les champs natifs. L’événement `tap` appelle `onButtonTap()`, qui journalise les valeurs avec `console.log(JSON.stringify(this.signUpForm.value))`.

## Exécution et vérification

Depuis `4.Forms/300147253/B300147253`, sur Windows avec le SDK Android et le JDK 17 configurés :

```powershell
npm.cmd ci
ns.cmd doctor android
ns.cmd run android
```

La compilation Android a réussi. Sur l’émulateur `Medium_Phone`, j’ai saisi `lab8@example.com` et `boreal`, puis appuyé sur « sign up ». Le journal Android a affiché :

```json
{"email":"lab8@example.com","username":"boreal"}
```

### Formulaire sur l’émulateur

![Formulaire rempli sur l’émulateur Android](images/formulaire.png)

### Sortie de la console

![Extrait du journal Android montrant le JSON](images/console.png)
