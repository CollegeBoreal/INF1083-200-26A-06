
TP06 — Animations avec NativeScript et Angular


Nom : Ouahiba Bouzidi

Matricule : 300157606

Cours : INF1083 — Développement d’applications




Introduction:



	Dans ce travail pratique, je réalise une application mobile NativeScript
avec Angular afin de découvrir les animations déclaratives en SCSS et
les animations impératives en TypeScript. Je teste l’application sur un
émulateur Android et je personnalise la page Browse.



Environnement et commandes

-   NativeScript 9.1.2
-   Node.js v24.21.0
-   npm 11.19.0
-   Visual Studio Code et émulateur Android emulator-5554

    cd C:\Users\DELL\Developer\INF1083-TP06-FINAL
    git status
    cd 6.Animations\300157606
    ns --version
    node -v
    npm -v
    ns create B300157606 --template @nativescript/template-drawer-navigation-ng
    cd B300157606
    code .
    ns run android



Animation déclarative — Home


Le bouton de la page Home utilise une animation SCSS définie par
@keyframes bgAnimation. Sa couleur passe du rouge au vert pendant deux
secondes. La propriété animation-fill-mode: forwards conserve la couleur
finale. Le fichier home.component.scss est associé au composant par
styleUrls.


Animation impérative — Browse


Le bouton Animate déclenche la méthode animate sur une vue NativeScript.
Les transformations utilisent opacity, translate, scale et rotate. La
version améliorée utilise async/await, une gestion des erreurs avec
try/catch/finally et un indicateur is Animating pour contrôler les
exécutions. La dernière transformation rétablit la position, la taille
et la rotation initiales. L’interface affiche mon nom, mon matricule,
une étoile jaune dans un cadre bleu et un bouton personnalisé.


Captures et explications


Capture 1 — Vérification Git


La commande git status indique que la branche main est à jour avec
origin/main et que le dossier de travail est propre avant les
modifications.

<img width="492" height="110" alt="1" src="https://github.com/user-attachments/assets/1029dd3e-b7e6-4ac2-af27-09298cb40e55" />



Capture 2 — Dossier personnel


Je me place dans 6.Animations/300157606 et utilise Get-ChildItem -Force
pour examiner son contenu initial.

<img width="596" height="225" alt="2" src="https://github.com/user-attachments/assets/0bb8fcd0-fecf-4ef6-a620-6bff05b5dbe4" />



Capture 3 — Versions des outils


Les commandes ns –version, node -v et npm -v affichent respectivement
9.1.2, v24.21.0 et 11.19.0.

<img width="505" height="136" alt="3" src="https://github.com/user-attachments/assets/c02a257a-ff1a-4a4e-96a9-66970e461974" />



Capture 4 — Création du projet


Je crée B300157606 avec le modèle de navigation latérale Angular.
Get-ChildItem -Name affiche les fichiers et dossiers générés, notamment
src, App_Resources et package.json.

<img width="850" height="481" alt="4" src="https://github.com/user-attachments/assets/1b149e95-035b-496b-aeb1-24e3c2885b1a" />


Capture 5 — Premier lancement Android

La commande ns run android compile le projet, installe l’APK sur
emulator-5554 et affiche la page Home initiale.

<img width="923" height="499" alt="5" src="https://github.com/user-attachments/assets/a4808850-87e7-48b6-839a-9fa27d7f7a6f" />



Capture 6 — Animation déclarative

La page Home affiche le bouton vert à la fin de l’animation SCSS. La
capture montre l’état final, pas la transition complète. Webpack signale
des avertissements non bloquants.

<img width="917" height="486" alt="6" src="https://github.com/user-attachments/assets/55919e35-55a2-4e0c-b570-5a001a0ea3f7" />


Capture 7 — Première interface Browse

Le cadre bleu et le bouton Animate sont affichés, mais l’image attendue
est absente. Le diagnostic précédent indiquait une ressource res://icon
manquante.

<img width="228" height="488" alt="7" src="https://github.com/user-attachments/assets/aeb797b4-f1c6-4e2e-9449-f18f1673f7ff" />



Capture 8 — Correction et personnalisation

Je remplace la ressource manquante par un Label contenant une étoile
jaune. Le titre, mon nom et mon matricule apparaissent. Le terminal
confirme la compilation et affiche Animation finished.


<img width="938" height="500" alt="8" src="https://github.com/user-attachments/assets/537809db-4685-4d1c-bad4-5ff8917f2ddb" />


Capture 9 — Amélioration TypeScript

Le code montre la méthode asynchrone, le retour à la position et à la
taille initiales, le message personnalisé et la gestion des erreurs avec
catch et finally.


<img width="939" height="485" alt="9" src="https://github.com/user-attachments/assets/a7695064-fcc1-47fb-82db-43376a7d42f1" />



Capture 10 — Validation du résultat

L’application est synchronisée sur l’émulateur. Le terminal affiche
Animation finished - Ouahiba Bouzidi, ce qui confirme la fin de la
séquence.


<img width="697" height="466" alt="10" src="https://github.com/user-attachments/assets/837a309e-8274-4012-8f48-8105ede89085" />



Capture 11 — Tests répétés

Plusieurs messages Animation finished - Ouahiba Bouzidi montrent que la
séquence a été exécutée plusieurs fois. L’étoile revient à son état
initial.


<img width="684" height="476" alt="11" src="https://github.com/user-attachments/assets/ce2741c4-b571-4eeb-9e8e-284bb8e58ccc" />



Capture 12 — Organisation du livrable

Get-ChildItem -Name affiche B300157606, images et README.md dans le
dossier personnel. La commande explorer .ouvre le dossier des captures.


<img width="560" height="101" alt="12" src="https://github.com/user-attachments/assets/9755aa71-7b80-4e04-852f-2fb4c42e1045" />


Capture 13 — Vérification des captures

Get-ChildItem .-Name affiche les fichiers 1.png à 12.png et .gitkeep.
Cette capture supplémentaire doit être enregistrée sous 13.png pour
compléter la documentation.

<img width="617" height="293" alt="13" src="https://github.com/user-attachments/assets/50b80de4-8054-4c4f-bd92-e5031d92bcc4" />


Problèmes rencontrés et solutions

La ressource res://icon ne s’affichait pas. Après vérification des
ressources et un essai avec le logo, j’ai choisi un Label contenant une
étoile jaune pour rendre l’animation visible. Cette adaptation remplace
l’image de l’exemple initial. Les avertissements de dépréciation SCSS
n’ont pas empêché la compilation ni le lancement. La gestion des erreurs
et la remise à l’état initial améliorent la répétabilité de l’animation.



Conclusion


	Ce TP m’a permis de mettre en pratique les deux approches d’animation
NativeScript, de personnaliser une interface et de résoudre un problème
de ressource graphique. Les captures montrent le lancement sur Android
et plusieurs fins de séquence réussies. Les améliorations visent le
niveau Gold; l’évaluation finale appartient au professeur.

