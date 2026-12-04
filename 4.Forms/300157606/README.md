
INF1083 — Développement d’applications

TP04 — Forms : Angular Reactive Forms avec NativeScript

Étudiante : Ouahiba Bouzidi

Matricule : 300157606

Programme : Techniques des systèmes informatiques

Date de réalisation : 3 décembre 2026


INTRODUCTION


	Dans ce travail pratique, j’ai développé une application mobile d’inscription avec NativeScript et Angular. L’objectif est de mettre en pratique les formulaires réactifs (Reactive Forms) pour récupérer les informations saisies par l’utilisateur, vérifier leur validité et afficher les données dans la console au format JSON. Mon formulaire contient une adresse courriel, un nom d’utilisateur et deux boutons : SIGN UP et RESET. J’ai testé l’application sur un émulateur Android, puis j’ai publié mon projet et mes captures sur GitHub dans mon dossier personnel.


ENVIRONNEMENT DE TRAVAIL


Windows, PowerShell, Visual Studio Code, Node.js v24.21.0, npm 11.19.0, NativeScript CLI 9.1.2, Angular, TypeScript, CSS, Android SDK et émulateur Medium_Phone_API_37.0 (emulator-5554).
Dépôt : https://github.com/CollegeBoreal/INF1083-200-26A-06/tree/main/4.Forms/300157606



DESCRIPTION DES CAPTURES D’ÉCRAN

Capture 1 — Préparation du dépôt local 


<img width="1000" height="600" alt="1" src="https://github.com/user-attachments/assets/73cd0cb8-be94-430c-949f-c88e1fadf039" />


J’ai quitté le dossier de mon ancien TP pour accéder au répertoire Developer. La commande git clone m’a indiqué que le dossier INF1083-TP04-PROPRE existait déjà et n’était pas vide. J’ai donc utilisé le dépôt existant au lieu de le recréer. Avec git status, j’ai vérifié que la branche main était à jour et que le répertoire de travail était propre.




Capture 2 — Synchronisation et accès à mon dossier 


<img width="1000" height="600" alt="2" src="https://github.com/user-attachments/assets/af247daa-7af3-4ed3-abbe-5264bf86b9dc" />


J’ai exécuté git pull --ff-only origin main pour vérifier la mise à jour du dépôt. Le message « Already up to date » confirme qu’aucune mise à jour n’était nécessaire à ce moment. Ensuite, je suis entrée dans 4.Forms/300157606. Les commandes Get-Location et Get-ChildItem m’ont permis de vérifier mon emplacement et de constater la présence du dossier images et du fichier README.md avant la création de l’application.


Capture 3 — Vérification de l’environnement  


<img width="1000" height="600" alt="3" src="https://github.com/user-attachments/assets/f1d1dd96-0450-4af6-b5e0-81fb8553a192" />


J’ai vérifié les versions de Node.js, npm et NativeScript avec node -v, npm -v et ns --version. J’ai ensuite exécuté ns doctor android pour contrôler la configuration du SDK Android, d’ADB, de la variable ANDROID_HOME et du JDK. Malgré un avertissement de dépréciation de Node.js, le diagnostic affiche « No issues were detected ». Mon environnement était donc prêt pour le développement Android.



Capture 4 — Création du projet NativeScript Angular 


<img width="1000" height="600" alt="4" src="https://github.com/user-attachments/assets/aeadaeeb-9a4f-4fff-8f94-6410e3f45cc5" />


J’ai créé mon application avec la commande :
ns create B300157606 --template @nativescript/template-blank-ng
Cette commande génère un projet NativeScript utilisant Angular. npm a affiché des avertissements concernant certaines dépendances et leurs scripts d’installation, mais la création a réussi, comme le confirme « Project B300157606 was successfully created ». Je n’ai pas appliqué de correction forcée des dépendances afin d’éviter des changements incompatibles.



Capture 5 — Vérification de la structure du projet 


<img width="1000" height="600" alt="5" src="https://github.com/user-attachments/assets/056e2cf0-3be4-4f35-8754-cb6babfaeab9" />


Je suis entrée dans B300157606 avec cd B300157606, puis j’ai utilisé Get-ChildItem pour afficher les fichiers générés. J’ai retrouvé le dossier src pour le code source, App_Resources pour les ressources mobiles, node_modules pour les dépendances locales, ainsi que package.json, package-lock.json et les fichiers de configuration. Cette vérification m’a permis de confirmer que le projet avait bien été créé dans mon dossier personnel.



Capture 6 — Personnalisation de l’interface 


<img width="1000" height="600" alt="6" src="https://github.com/user-attachments/assets/59aa2086-10a8-4c72-9e14-509318125cda" />


J’ai travaillé dans les fichiers home.component.html, home.component.ts et app.css. Sur cette capture, le fichier app.css montre notamment les classes error, student-name et student-info. J’ai choisi une couleur rouge pour les erreurs, une couleur bleue et une police en gras pour mon nom, ainsi qu’une couleur grise pour les informations complémentaires. J’ai également ajusté les marges et l’alignement afin d’obtenir une interface claire et lisible.




Capture 7 — Démarrage de l’émulateur Android 


<img width="1000" height="600" alt="7" src="https://github.com/user-attachments/assets/326b8591-c6c7-4986-bd37-635e44e3c784" />



J’ai démarré l’appareil virtuel Medium_Phone_API_37.0. Le terminal affiche les vérifications des ressources graphiques et de l’espace disque, ainsi que plusieurs avertissements de l’émulateur. L’écran d’accueil Android est visible, ce qui confirme que l’appareil virtuel a démarré. Cette étape m’a permis de préparer l’environnement de test avant l’utilisation de mon application.



Capture 8 — Test d’inscription valide 


<img width="1000" height="600" alt="8a" src="https://github.com/user-attachments/assets/7d26f1d8-9ad7-4010-8d8f-1579eea6c20e" />



J’ai ouvert mon application « Inscription - TP04 » sur l’émulateur Android. J’ai saisi l’adresse de test ouahiba2026@gmail.com et mon nom d’utilisateur, puis j’ai appuyé sur SIGN UP. Le message vert « Inscription réussie ! » confirme que le formulaire accepte les données valides. J’ai refait ce test avec la nouvelle adresse afin de ne pas afficher mon ancienne adresse personnelle dans la version actuelle des captures.




Capture 9 — Validation des champs obligatoires 


<img width="1000" height="600" alt="9" src="https://github.com/user-attachments/assets/77fef533-3550-4db8-aa69-253cc81c6581" />



J’ai testé le formulaire en laissant les deux champs vides, puis en appuyant sur SIGN UP. L’application affiche en rouge « Veuillez saisir un email valide et un nom utilisateur. ». Ce résultat confirme que le formulaire refuse une soumission lorsque les informations obligatoires sont absentes. Ce test porte sur les champs vides ; il ne constitue pas à lui seul un test séparé du format d’une adresse invalide.




Capture 10 — Réinitialisation du formulaire 


<img width="1000" height="600" alt="10" src="https://github.com/user-attachments/assets/d379c1b3-ba7b-4727-9499-758005853727" />


J’ai appuyé sur RESET pour remettre le formulaire dans son état initial. Les champs sont vides et le message d’erreur a disparu. Cette fonctionnalité permet à l’utilisateur de recommencer la saisie sans conserver les anciennes informations ni le message de validation.




Capture 11 — Affichage des données JSON dans la console 


<img width="1000" height="600" alt="11a" src="https://github.com/user-attachments/assets/c07f7507-f453-4fcb-b51d-d4b954c8c351" />


J’ai utilisé ADB et logcat pour consulter les journaux de mon application Android. Après avoir refait le test avec la nouvelle adresse, j’ai exécuté :
& "$env:ANDROID_HOME\platform-tools\adb.exe" logcat -d | Select-String 'CONSOLE LOG.*ouahiba2026'
Le résultat obtenu contient les données suivantes :
{"email":"ouahiba2026@gmail.com","username":"Ouahiba Bouzidi"}
Cela confirme que les valeurs du formulaire sont récupérées et affichées dans la console sous forme d’objet JSON. Il ne s’agit pas d’une preuve de création d’un compte sur un serveur ou dans une base de données.




Capture 12 — Enregistrement des captures dans Git 


<img width="1000" height="600" alt="12" src="https://github.com/user-attachments/assets/660d7c64-4226-4fee-8bf0-1c0ef6385a41" />


J’ai ajouté mes onze premières captures dans Git, puis j’ai exécuté git commit -m "TP04 - Ajout des captures - 300157606". Le commit 998f8cad a été créé avec succès. La commande git status indiquait que ma branche locale avait deux commits d’avance sur origin/main et que le répertoire de travail était propre. Mes fichiers étaient enregistrés localement, mais pas encore publiés à cette étape.



Capture 13 — Vérification des commits avant publication 


<img width="1000" height="600" alt="13" src="https://github.com/user-attachments/assets/a8485abe-131b-4637-81ac-f63747c03a0e" />


J’ai exécuté git fetch origin main pour récupérer les informations du dépôt distant, puis git log --oneline origin/main..HEAD pour identifier mes deux commits locaux. La commande git diff --name-only origin/main...HEAD m’a permis de consulter les chemins des fichiers concernés. J’ai ainsi préparé la vérification du périmètre de mes modifications avant leur publication.




Capture 14 — Publication du projet sur GitHub 


<img width="1000" height="600" alt="14" src="https://github.com/user-attachments/assets/2b09103e-6ade-499d-854e-85fc57d49655" />


J’ai filtré la liste des fichiers modifiés pour vérifier qu’aucun chemin extérieur à 4.Forms/300157606 n’était concerné. Le filtre n’a affiché aucun résultat. La commande git rev-list --left-right --count origin/main...HEAD a retourné 0 et 2 : aucun commit distant manquant et deux commits locaux à publier. J’ai ensuite exécuté git push origin main. Le message main -> main confirme que le premier envoi de mon application et de mes captures a réussi.




EXPLICATION TECHNIQUE DU FORMULAIRE

Le fichier home.component.html définit l’interface et les champs de saisie. Le fichier home.component.ts contient la logique du formulaire réactif. FormBuilder et FormGroup permettent de construire et de gérer les contrôles du formulaire. Les validateurs servent à vérifier les champs obligatoires et le format du courriel. Le bouton SIGN UP déclenche la validation et l’affichage du résultat ; RESET remet le formulaire à zéro. Le fichier app.css assure la présentation visuelle. L’affichage JSON dans la console permet de vérifier les valeurs récupérées, sans nécessiter de serveur distant.




DIFFICULTÉS RENCONTRÉES ET SOLUTIONS


Au début, le dossier de clonage existait déjà. J’ai réutilisé le dépôt propre après vérification avec git status. Pendant les essais Android, j’ai rencontré des difficultés d’affichage et de saisie avec l’émulateur. J’ai redémarré l’appareil virtuel et relancé l’application à l’aide d’ADB. Les avertissements LF/CRLF de Git concernaient les fins de ligne sous Windows et n’ont pas empêché l’enregistrement des fichiers.

Après le premier envoi, j’ai remplacé les captures 8 et 11 par de nouveaux tests et ajouté les captures 12, 13 et 14. Lors de cette mise à jour, Git a refusé le push parce que le dépôt distant contenait un nouveau commit. J’ai vérifié que mon répertoire était propre, récupéré les modifications distantes et utilisé git pull --rebase origin main. La synchronisation a réussi sans conflit. L’état final communiqué par git status indique que main est à jour avec origin/main et que le répertoire de travail est propre. Je n’ai pas utilisé de push forcé.




BILAN DES TESTS

- Soumission avec des données valides : message de réussite affiché.
- Soumission avec les champs vides : message d’erreur affiché.
- RESET : champs vides et message supprimé.
- Console Android : données email et username affichées en JSON.
- Publication GitHub : application et captures synchronisées.






CONCLUSION


	Ce TP m’a permis de comprendre le fonctionnement des formulaires réactifs Angular dans une application mobile NativeScript. J’ai appris à organiser les champs de saisie, appliquer des règles de validation, personnaliser l’interface et vérifier les données dans la console Android. Les tests réalisés m’ont permis de confirmer le fonctionnement de l’inscription locale et de la réinitialisation du formulaire. J’ai également renforcé mes connaissances de Git en préparant mes commits, en vérifiant les fichiers à publier et en résolvant un problème de synchronisation avec le dépôt distant. 
