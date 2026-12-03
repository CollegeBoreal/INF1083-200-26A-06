# Layout et ReactiveForms avec NativeScript Angular
# 300152004

Étape 1 Le template du formulaire
<img width="3840" height="2877" alt="225547c6-30d0-4d3c-9def-288f2ce3d170" src="https://github.com/CollegeBoreal/INF1083-200-26A-06/blob/main/4.Forms/300152004/images/01-template-html.png?raw=true" />
Dans `home.component.html`, j'utilise un `StackLayout` qui empile ses éléments verticalement, et je le lie au formulaire avec `[formGroup]="signUpForm"`. À l'intérieur, je place deux `TextField` liés aux champs du formulaire avec `formControlName` : `email` (avec le clavier de type courriel) et `username`. J'ajoute ensuite un bouton `sign up` dont l'événement `(tap)` appelle la méthode `onButtonTap()`. Je garde aussi l'`ActionBar` avec le titre `Home`.

Étape 2 Le composant
<img width="3840" height="2877" alt="225547c6-30d0-4d3c-9def-288f2ce3d170" src="https://github.com/CollegeBoreal/INF1083-200-26A-06/blob/main/4.Forms/300152004/images/02-composant-ts.png?raw=true" />
Dans `home.component.ts`, j'importe `FormBuilder`, `FormGroup` et `Validators` depuis `@angular/forms`. J'ajoute `ReactiveFormsModule` et `NativeScriptFormsModule` dans les `imports` du composant pour que `[formGroup]` et `formControlName` soient reconnus dans le template. Je déclare l'attribut `signUpForm: FormGroup`, j'injecte `FormBuilder` dans le constructeur, puis j'initialise le formulaire dans `ngOnInit` avec les champs `email` et `username`, tous deux obligatoires grâce à `Validators.required`. Enfin, la méthode `onButtonTap()` affiche la valeur du formulaire dans la console avec `console.log(JSON.stringify(this.signUpForm.value))`.

Étape 3 Test sur l'émulateur
<img width="3840" height="2877" alt="225547c6-30d0-4d3c-9def-288f2ce3d170" src="https://github.com/CollegeBoreal/INF1083-200-26A-06/blob/main/4.Forms/300152004/images/03-formulaire-emulateur.png?raw=true" />
Je lance l'application sur l'émulateur Android. Le formulaire s'affiche avec les deux champs et le bouton `sign up` sous le titre `Home`. Je saisis mon courriel `danielmananga@gmail.com` et le nom d'utilisateur `Daniel`, puis je touche le bouton.

Étape 4 Résultat dans la console
<img width="3840" height="2877" alt="225547c6-30d0-4d3c-9def-288f2ce3d170" src="https://github.com/CollegeBoreal/INF1083-200-26A-06/blob/main/4.Forms/300152004/images/04-resultat-console.png?raw=true" />
Webpack compile le projet avec succès et l'application est synchronisée sur `emulator-5554`. Après l'appui sur le bouton, la console affiche la valeur du formulaire au format JSON : `{"email":"danielmananga@gmail.com","username":"Daniel"}`. C'est bien ce qui était demandé, c'est-à-dire afficher le courriel et l'utilisateur dans la console.
