# Forms · Inscription

Collège Boréal · INF1083 · 300151863 · [Hannibalcarthage](https://github.com/Hannibalcarthage)

## Objectif

Relier deux champs à un formulaire réactif Angular et afficher les valeurs dans la console au clic sur Sign up. Le projet B300151863 utilise le patron @nativescript/template-blank-ng.

## Fonctionnement

Dans src/app/home, home.component.ts utilise FormBuilder pour créer signUpForm. Les contrôles email et username portent Validators.required. Le composant importe ReactiveFormsModule pour activer les directives du formulaire. Dans home.component.html, StackLayout dispose les champs verticalement. formControlName associe chaque TextField au contrôle correspondant.

onButtonTap vérifie la présence des deux valeurs avant de les convertir en JSON. Le clavier courriel facilite la saisie sans vérifier le format. Le laboratoire ne crée pas de compte et n’envoie rien à un serveur. Utiliser des valeurs fictives car elles apparaissent dans les journaux.

## Essais Android

Compilation et installation sur Pixel_Android_36. Lors du premier lancement, la vue était vide et le journal signalait NG01203 sur email. L’ajout de NativeScriptFormsModule aux imports du composant a fourni la liaison nécessaire aux TextField natifs. Après recompilation et réinstallation, les deux champs sont apparus. L’appui à vide a affiché « Les deux champs sont obligatoires. ». Avec des valeurs fictives, le journal de l’application a affiché exactement `{"email":"test@example.org","username":"demo"}`.

## Installation et exécution

Depuis le dossier contenant ce README, utiliser Node.js et npm avec NativeScript CLI, le JDK 17, le SDK Android et un émulateur démarré. Adapter le numéro de l’appareil si nécessaire.

```powershell
cd B300151863
npm install
adb devices
ns build android --no-hmr
ns run android --device emulator-5554 --no-hmr --no-watch
```

Le fichier nativescript.config.ts définit l’identifiant Android propre à cet exercice. Les dépendances et leurs versions figurent dans package.json.

## Captures du 13 décembre 2026

![Formulaire initial](images/accueil.png)

![Validation des champs vides](images/obligatoires.png)

![Saisie fictive et confirmation](images/valide.png)

## Assistance déclarée

Exemple de tutorat préparé avec Codex à partir des consignes et des modèles du cours. Codex a adapté le code, effectué les essais décrits et rédigé cette documentation. La validation des conditions de remise et de l’usage de l’IA reste en attente.
