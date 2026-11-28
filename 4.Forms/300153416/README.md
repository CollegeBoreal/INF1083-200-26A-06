# Laboratoire 4 : Forms – Khalil Rouabah (300153416)

## Présentation et objectif
Ce laboratoire s'inscrit dans le cadre du cours *INF1083* et porte sur la conception et l'utilisation des formulaires dans une application hybride développée avec *NativeScript Angular* (B300153416). L'objectif principal est de mettre en place un formulaire réactif structuré, de valider les champs obligatoires et de récupérer les données saisies par l'utilisateur lors de l'interaction avec l'interface.

## Architecture et mise en œuvre
* *Interface utilisateur (home.component.html) :* Mise en place d'un conteneur StackLayout lié à un FormGroup (signUpForm), incluant un champ TextField pour l'adresse courriel (email avec keyboardType="email"), un champ TextField pour le nom d'utilisateur (username) et un bouton sign up déclenchant l'événement (tap).
* *Logique réactive (home.component.ts) :* Importation de ReactiveFormsModule, FormBuilder, FormGroup et Validators, initialisation du formulaire dans ngOnInit() avec Validators.required sur les deux champs, puis affichage des valeurs dans la console via console.log(JSON.stringify(this.signUpForm.value)) dans la méthode onButtonTap().
* *Tests et exécution :* Déploiement et test du projet B300153416 sur l'émulateur Android, saisie des informations de test et vérification de la sortie JSON générée dans la console.

## Organisation dans le dépôt
Les fichiers de documentation (README.md) et la capture d'écran du résultat (images/resultat.png) sont organisés dans le dossier 4.Forms/300153416/ sur la branche main, tandis que le projet local reste hors du dépôt.

cd C:\Users\Sam\INF1083-200-26A-06\4.Forms

Set-Content -Path "300153416\README.md" -Encoding UTF8 -Value @"
# Laboratoire 4 : Forms – Khalil Rouabah (300153416)

## Présentation et objectif
Ce laboratoire s'inscrit dans le cadre du cours *INF1083* et porte sur la conception et l'utilisation des formulaires dans une application hybride développée avec *NativeScript Angular* (B300153416). L'objectif principal est de mettre en place un formulaire réactif structuré, de valider les champs obligatoires et de récupérer les données saisies par l'utilisateur lors de l'interaction avec l'interface.

## Architecture et mise en œuvre
* *Interface utilisateur (home.component.html) :* Mise en place d'un conteneur StackLayout lié à un FormGroup (signUpForm), incluant un champ TextField pour l'adresse courriel (email avec keyboardType="email"), un champ TextField pour le nom d'utilisateur (username) et un bouton sign up déclenchant l'événement (tap).
* *Logique réactive (home.component.ts) :* Importation de ReactiveFormsModule, FormBuilder, FormGroup et Validators, initialisation du formulaire dans ngOnInit() avec Validators.required sur les deux champs, puis affichage des valeurs dans la console via console.log(JSON.stringify(this.signUpForm.value)) dans la méthode onButtonTap().
* *Tests et exécution :* Déploiement et test du projet B300153416 sur l'émulateur Android, saisie des informations de test et vérification de la sortie JSON générée dans la console.

## Organisation dans le dépôt
Les fichiers de documentation et la capture d'écran du résultat sont classés dans le dossier 4.Forms/300153416/ afin de conserver l'historique et l'organisation des autres travaux du cours sur la branche main.

## Résultat dans la console
![Résultat](./images/resultat.png)
"@

git pull origin main --rebase
git add 300153416
git commit -m "Mise a jour README 4.Forms - 300153416"
git push origin main
<img width="2040" height="1536" alt="$" src="https://github.com/user-attachments/assets/fb1be363-1b13-44c6-b230-09e165b6a3b4" />
<img width="2040" height="1536" alt="$$" src="https://github.com/user-attachments/assets/d9151a2b-96f0-4732-b19a-1a7c510696c5" />
<img width="2040" height="1536" alt="$$$" src="https://github.com/user-attachments/assets/eae78a62-7411-429e-ba4d-f6f6d05a2993" />
<img width="2040" height="1536" alt="$$$$" src="https://github.com/user-attachments/assets/7b7d300a-3776-4f54-80f6-108fcb2b80ca" />
<img width="2040" height="1536" alt="$$$$$" src="https://github.com/user-attachments/assets/a10797fe-1c5f-4127-ac7a-addffc6c1e8a" />
<img width="2040" height="1536" alt="resultas final" src="https://github.com/user-attachments/assets/33b15a2f-68a2-491d-81f3-6c4e9324b3f0" />





