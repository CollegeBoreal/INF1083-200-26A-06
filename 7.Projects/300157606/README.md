
ArtizaNova

                  				  Quand les mathématiques deviennent de l’art

                    
							<img width="413" height="413" alt="logo" src="https://github.com/user-attachments/assets/9ece08f0-0397-42e8-b62b-91d9ab970885" />


Étudiante : Ouahiba Bouzidi 

Matricule : 300157606 

Cours :INF1083 – Développement d’applications 


Établissement _ Collège Boréal – Toronto 

Session :Automne 2026 

Plateforme testée : Android 



1. Présentation et but du projet


ArtizaNova est une application mobile éducative, artistique et culturelle qui rapproche les mathématiques de la vie quotidienne. Son objectif est de permettre à chacun de transformer une équation, un prénom, une date, un mot, un symbole ou une photographie en une création visuelle personnalisée.

L’idée est de montrer que les mathématiques ne se limitent pas aux calculs : elles peuvent devenir un langage de création, d’expression personnelle et de découverte culturelle. Un souvenir, un prénom ou un symbole peut ainsi servir de point de départ à une œuvre numérique.

Le projet s’adresse notamment aux étudiants, aux enseignants et aux personnes curieuses de découvrir les liens entre mathématiques et art, sans nécessiter de connaissances avancées en programmation.



Objectifs


- Rendre les fonctions mathématiques plus accessibles grâce aux tableaux et graphiques.
- Explorer les rotations, les symétries et les répétitions sous forme artistique.
- Convertir des textes, nombres et symboles en expressions mathématiques.
- Valoriser la diversité linguistique et le patrimoine algérien et amazigh.
- Permettre la conservation et le partage des créations.



2. Identité visuelle et originalité

Le nom ArtizaNova évoque l’art et la nouveauté. Le logo original est réutilisé dans les interfaces afin de maintenir une identité cohérente. Le symbole amazigh ⵣ et les couleurs vert, blanc et rouge rappellent l’inspiration culturelle algérienne et amazighe. Le fond bleu nuit et les accents dorés donnent une identité visuelle commune aux pages.

L’originalité réside dans le parcours continu : **entrée personnelle → équation → graphique → création artistique → conservation ou partage**. Les conversions sont des conventions de création numérique, et non des propriétés mathématiques intrinsèques des mots.


3. Fonctionnalités

 Module  | Fonctionnalités 
Accueil | Logo, slogan et navigation vers les six modules principaux. 
 Math Studio | Saisie d’une expression, calcul de valeurs pour x de −3 à 3, accès au graphique et à Art Studio. 
Graphique | Représentation de la fonction sur un intervalle de x allant de −5 à 5, avec axes et grille. 
Art Studio | Composition de courbes par rotations et symétrie, réglage de 4 à 60 rotations, animation, arrêt, sauvegarde et partage PNG. 
Dictionnaire | Recherche dans un lexique intégré, catégorie, définition disponible, origine et conversion mathématique. 
Conversions | Transformation de mots, lettres, dates, nombres et symboles en polynômes, puis graphique ou art. 
 Galerie | Conservation locale des paramètres des créations, réouverture, suppression et partage textuel. 
Importation d’images | Sélection d’une photo, extraction des couleurs dominantes, détection de contours, composition artistique, export PNG et partage. 



4. Principe mathématique

Pour les lettres latines, la conversion utilise A = 1, B = 2, …, Z = 26. Les accents sont normalisés, les chiffres deviennent des coefficients et les séparateurs courants sont ignorés. Certains symboles possèdent une valeur conventionnelle ; d’autres caractères utilisent leur point de code Unicode.

Les coefficients sont associés à des puissances décroissantes de x. Par exemple, YEMA donne 25, 5, 13, 1, soit :

               f(x) = 25x³ + 5x² + 13x + 1


Entrée | Expression obtenue .
Exemples:

Tina | `20*x^3+9*x^2+14*x+1` |
Yema | `25*x^3+5*x^2+13*x+1` |
1992 | `x^3+9*x^2+9*x+2` |
200 | `2*x^2` |
سلام | `1587*x^3+1604*x^2+1575*x+1605` |
 ♥ | `14` |

Math.js permet d’évaluer les expressions. Les graphiques et compositions sont dessinés dans un Canvas HTML affiché dans une WebView. Art Studio répète les courbes autour du centre et utilise une animation de rotation. Pour les photographies, une analyse des variations de luminosité permet de sélectionner des points de contour et de les répéter dans une composition circulaire.


5. Technologies et ressources


Technologie | Utilisation .
 [NativeScript](https://nativescript.org/) | Application mobile, navigation et composants natifs. 
 
JavaScript, XML, CSS | Logique, interfaces et styles. 
[Math.js](https://www.npmjs.com/package/mathjs) | Compilation et évaluation des expressions. 

[@nativescript/imagepicker](https://www.npmjs.com/package/@nativescript/imagepicker) | Sélection de photographies. 

 [@nativescript/social-share](https://www.npmjs.com/package/@nativescript/social-share) | Partage natif de texte et d’images. 
 
 HTML Canvas / WebView | Graphiques, compositions et animations. 
 ApplicationSettings | Conservation locale des créations mathématiques. 
 Android Studio / SDK | Émulateur et tests Android. 
 VS Code, Git et GitHub | Développement et gestion du code source. 



Template de départ : projet NativeScript JavaScript (`ns create ArtizaNova --js`). Les versions exactes des dépendances sont consignées dans [package.json](ArtizaNova/package.json) et [package-lock.json](ArtizaNova/package-lock.json). Catalogue des extensions : [NativeScript Marketplace](https://market.nativescript.org/).


6. Organisation du projet


300157606/
├── README.md
├── images/                  # 70 captures
└── ArtizaNova/              # Application ArtizaNova
    ├── app/
    │   ├── assets/logo.gif
    │   ├── main-page.xml
    │   ├── main-page.js
    │   ├── app.css
    │   └── pages/
    │       ├── math-studio/
    │       ├── graphique/
    │       ├── art-studio/
    │       ├── dictionnaire/
    │       ├── conversions/
    │       ├── galerie/
    │       └── importation/
    ├── App_Resources/
    ├── package.json
    ├── package-lock.json
    └── nativescript.config.ts


7. Installation et exécution

Prérequis : Node.js, npm, NativeScript CLI, Android SDK et un émulateur Android ou appareil compatible. Environnement de développement utilisé : Node.js 24.21.0, npm 11.19.0 et NativeScript CLI 9.1.2.


PowerShell:

git clone https://github.com/CollegeBoreal/INF1083-200-26A-06.git
cd INF1083-200-26A-06/7.Projects/300157606/ArtizaNova
npm ci
ns doctor android
ns run android



Lancer un émulateur avant la dernière commande. Les dossiers générés `node_modules` et `platforms` ne doivent pas être versionnés.


8. Captures du développement et démonstration

Les 70 captures de la documentation finale sont conservées dans le dossier [images](images/). Les séries ci-dessous suivent la progression du développement. Les variantes 20a, 20b, 36 a et 36b sont conservées.




		         Préparation, environnement et accueil

Capture 1 — Préparation du dossier personnel

<img width="698" height="191" alt="1" src="https://github.com/user-attachments/assets/532e8e41-ac1d-4d95-ab1f-97ee6a49084b" />


Capture 2 — Vérification de l’environnement NativeScript

<img width="785" height="337" alt="2" src="https://github.com/user-attachments/assets/605cf760-0143-4518-b3e6-de830c7b6f0b" />



Capture 3 — Création du projet


<img width="761" height="476" alt="3" src="https://github.com/user-attachments/assets/9b2d37b3-94fb-445f-8d0c-3f3e8c222c52" />



Capture 4 — Ouverture du projet dans VS Code**

<img width="461" height="342" alt="4" src="https://github.com/user-attachments/assets/3f79c6ba-f048-49c8-b326-cc6e756d4ad7" />


Capture 5 — Vérification de l’émulateur Android

<img width="827" height="220" alt="5" src="https://github.com/user-attachments/assets/1d4e35db-894a-44b8-ab38-e2b9857c0de5" />



Capture 6 — Premier lancement du modèle

<img width="682" height="466" alt="6" src="https://github.com/user-attachments/assets/d3bc211a-91c1-4919-a207-c13be14601fb" />



Capture 7 — Préparation des ressources du projet

<img width="835" height="484" alt="7" src="https://github.com/user-attachments/assets/7e21a6c8-c206-4508-b68c-83fafab31b84" />


Capture 8 — Modification de la page principale
<img width="662" height="308" alt="8" src="https://github.com/user-attachments/assets/9c3d4df3-3bef-4400-87cc-ce8e03054ba4" />



Capture 9 — Compilation et essai de l’interface

<img width="922" height="478" alt="9" src="https://github.com/user-attachments/assets/fbf84dff-136d-43ac-9cec-e8791c6c1d82" />


Capture 10 — Accueil avec le logo ArtizaNova

<img width="239" height="500" alt="10" src="https://github.com/user-attachments/assets/48e607e4-9890-40e9-8023-ac62a9aa18cb" />


        Math Studio, graphiques et Art Studio

Capture 11 — Préparation des pages

<img width="819" height="449" alt="11" src="https://github.com/user-attachments/assets/6b57a6f3-7fca-4ce9-ab19-c99e22851859" />


Capture 12 — Création des fichiers Math Studio


<img width="839" height="445" alt="12" src="https://github.com/user-attachments/assets/7d286a2f-f28a-4ce1-9fdd-db58cbea0a21" />



Capture 13 — Interface Math Studio

<img width="238" height="499" alt="13" src="https://github.com/user-attachments/assets/c0a3de89-c62f-40db-94d4-4e901b234aae" />



Capture 14 — Installation de Math.js

<img width="838" height="478" alt="14" src="https://github.com/user-attachments/assets/1e2a11a0-6fda-4586-a52c-84b6eae5c817" />



Capture 15 — Calcul des valeurs de la fonction

<img width="228" height="480" alt="15" src="https://github.com/user-attachments/assets/abe133d9-ffe0-49d8-926b-e71eb910b772" />



Capture 16 — Préparation du module graphique

<img width="725" height="474" alt="16" src="https://github.com/user-attachments/assets/38018d0f-4f60-4a75-aec8-fb58af6a1c00" />



Capture 17 — Programmation du graphique

<img width="806" height="461" alt="17" src="https://github.com/user-attachments/assets/1fbe4f42-ad8e-4334-b87c-5150aec53feb" />



Capture 18 — Affichage de la courbe

<img width="229" height="505" alt="18" src="https://github.com/user-attachments/assets/ce2c9c20-a44b-4a53-bf7e-e62bec15adba" />


Capture 19 — Préparation du module Art Studio

<img width="796" height="482" alt="19" src="https://github.com/user-attachments/assets/6c45c700-141e-43ac-be85-6649649f9093" />



Capture 20a — Première composition géométrique

<img width="229" height="497" alt="20a" src="https://github.com/user-attachments/assets/1263da70-45a5-40a3-8f43-8cf46ea307a1" />



Capture 20b — Autre composition par rotations

<img width="219" height="500" alt="20b" src="https://github.com/user-attachments/assets/42fc9c52-2370-4feb-ad61-d8f6817d0dff" />



Capture 21 — Création artistique et commandes d’animation

<img width="239" height="504" alt="21" src="https://github.com/user-attachments/assets/a30db743-3526-48e8-b3b0-699c53587315" />


Capture 22 — Calcul d’une fonction polynomiale

<img width="236" height="496" alt="22" src="https://github.com/user-attachments/assets/023cbfab-ba91-40de-ac14-44687ab4edd1" />



Capture 23 — Transformation artistique du polynôme

<img width="230" height="502" alt="23" src="https://github.com/user-attachments/assets/1360ce5f-44d9-44a6-8ade-6d80f8af6bcd" />



Capture 24 — Graphique trigonométrique

<img width="236" height="492" alt="24" src="https://github.com/user-attachments/assets/17d6adfc-2110-496e-880e-8efdbb0cf0c3" />


Capture 25 — Composition artistique trigonométrique

<img width="239" height="500" alt="25" src="https://github.com/user-attachments/assets/64628dbf-89ec-46bf-a682-cc5cb20817bb" />



                Conversions et dictionnaire
                

Capture 26 — Préparation du module Conversions

<img width="827" height="475" alt="26" src="https://github.com/user-attachments/assets/216a96ed-8e0e-4ebf-b972-7eba6e3c1748" />


Capture 27 — Programmation de l’interface de conversion

<img width="830" height="491" alt="27" src="https://github.com/user-attachments/assets/4f43d61e-1b0a-47db-a752-fce295c951ec" />


Capture 28 — Conversion d’un mot en équation

<img width="239" height="494" alt="28" src="https://github.com/user-attachments/assets/d232432e-a1b6-410b-8612-2d147567783f" />


Capture 29 — Création artistique issue d’une conversion

<img width="233" height="485" alt="29" src="https://github.com/user-attachments/assets/040aa754-c60a-4722-b300-5f489430b2bb" />


Capture 30 — Composition avec répétitions et rotations

<img width="235" height="505" alt="30" src="https://github.com/user-attachments/assets/8f1d5ff6-4da8-4157-b55e-88e72f94f95c" />


Capture 31 — Préparation du dictionnaire

<img width="810" height="467" alt="31" src="https://github.com/user-attachments/assets/98db3dde-0790-49e1-86b3-b3878caf0fb0" />



Capture 32 — Premier affichage du dictionnaire

<img width="813" height="497" alt="32" src="https://github.com/user-attachments/assets/13706a58-5890-4b5a-ba33-2b811d8f8eda" />


Capture 33 — Recherche dans le dictionnaire

<img width="230" height="502" alt="33" src="https://github.com/user-attachments/assets/9b48a49b-c8c5-4563-a2d1-cc9f9b948403" />



Capture 34 — Graphique issu du dictionnaire

<img width="237" height="497" alt="34" src="https://github.com/user-attachments/assets/8e1bc941-2fcd-4bcc-bb01-47a15de5e1e2" />



Capture 35 — Transformation artistique issue du dictionnaire

<img width="239" height="497" alt="35" src="https://github.com/user-attachments/assets/3d95c5d1-acdb-487b-99ca-be5712c72a4d" />



Capture 36 — Recherche multilingue

<img width="238" height="499" alt="36" src="https://github.com/user-attachments/assets/4bbc261a-7ad6-4352-bada-66af7bb8ff54" />



Capture 36 a — Graphique de la fonction issue du texte arabe


<img width="236" height="502" alt="36 a" src="https://github.com/user-attachments/assets/bdc6c0dd-7d8c-4d4c-b083-b747206ba3f5" />



Capture 36b — Composition artistique issue du mot arabe

<img width="238" height="497" alt="36b" src="https://github.com/user-attachments/assets/633e690e-c334-419a-9ea8-4ce2b6c587cb" />



               Galerie, sauvegarde et partage
               

Capture 37 — Création des fichiers de la galerie

<img width="813" height="472" alt="37" src="https://github.com/user-attachments/assets/3e7c949e-56ae-43f8-b8da-15462e446fab" />



Capture 38 — Configuration de la navigation vers la galerie

<img width="806" height="361" alt="38" src="https://github.com/user-attachments/assets/8f1cbe97-d0a7-4c7e-8406-0083866065ab" />



Capture 39 — Premier affichage de la galerie vide

<img width="225" height="494" alt="39" src="https://github.com/user-attachments/assets/81e2f5d4-4365-4ad4-98ac-539063823e9f" />


Capture 40 — Ajout de la fonction de sauvegarde

<img width="758" height="219" alt="40" src="https://github.com/user-attachments/assets/c66feb80-2d00-434e-a0c9-024575b246e7" />


Capture 41 — Vérification de la galerie avant sauvegarde

<img width="233" height="497" alt="41" src="https://github.com/user-attachments/assets/1b075468-3287-4164-9d28-5e8f28e054dd" />


Capture 42 — Affichage de deux créations enregistrées

<img width="236" height="503" alt="42" src="https://github.com/user-attachments/assets/6bfdf8fe-46ae-468c-8361-027e6d2d4a46" />



Capture 43 — Réouverture d’une création

<img width="235" height="501" alt="43" src="https://github.com/user-attachments/assets/19d30942-c9b8-4b2d-a10b-2b333d5a18ef" />



Capture 44 — Programmation de la restauration des paramètres

<img width="882" height="473" alt="44" src="https://github.com/user-attachments/assets/9d0149f7-7eeb-4063-b051-acbdb4c66e26" />



Capture 45 — Liste des créations dont Art Amazigh Animation

<img width="232" height="501" alt="45" src="https://github.com/user-attachments/assets/4647e021-a3d9-4fb1-8951-f2cdcc91c214" />



Capture 46 — Réouverture de la composition artistique

<img width="231" height="491" alt="46" src="https://github.com/user-attachments/assets/4d71939b-c61b-4b41-bfa0-970ee814fc0d" />


Capture 47 — Vérification des 49 rotations et des paramètres

<img width="235" height="497" alt="47" src="https://github.com/user-attachments/assets/5ec54af4-e047-43bc-bda4-1a1311324a8e" />



Capture 48 — Installation du plugin Social Share

<img width="823" height="463" alt="48" src="https://github.com/user-attachments/assets/d788fc31-73d2-42fd-8c49-64a68af1152c" />


Capture 49 — Ajout du partage textuel

<img width="813" height="483" alt="49" src="https://github.com/user-attachments/assets/55dc00ee-47cd-4165-b60d-9e0657203526" />



Capture 50 — Menu Android de partage du texte

<img width="236" height="500" alt="50" src="https://github.com/user-attachments/assets/42cb40d3-ac98-4325-a260-6a63c1aab3a2" />



Capture 51 — Programmation du partage d’image

<img width="879" height="478" alt="51" src="https://github.com/user-attachments/assets/fa20d213-be1a-494d-a1d1-388dc1bda97e" />



Capture 52 — Compilation et ouverture du menu de partage d’image

<img width="950" height="506" alt="52" src="https://github.com/user-attachments/assets/a22e7308-1383-4441-a7e4-9abcd5c87403" />



Capture 53 — Aperçu de l’image artistique exportée

<img width="898" height="494" alt="53" src="https://github.com/user-attachments/assets/6e129a7e-4e71-49f5-97fe-71e2017adb5d" />



         Importation et transformation de photographies


Capture 54 — Création des fichiers du module Importation

<img width="911" height="471" alt="54" src="https://github.com/user-attachments/assets/70b7e797-ea81-46eb-83e1-9c1696684a9b" />



Capture 55 — Accueil final avec six modules

<img width="233" height="506" alt="55" src="https://github.com/user-attachments/assets/705f6eb5-5076-440a-99de-90c02321c65a" />



Capture 56 — Interface d’importation artistique

<img width="237" height="499" alt="56" src="https://github.com/user-attachments/assets/d7316a05-a395-4d21-8fa2-d841114849dd" />



Capture 57 — Sélecteur de fichiers Android

<img width="233" height="491" alt="57" src="https://github.com/user-attachments/assets/db26479c-4c86-4398-95ec-7fbb2d74a9f6" />



Capture 58 — Importation d’une image de 1588 × 2056 pixels

<img width="239" height="502" alt="58" src="https://github.com/user-attachments/assets/0b4eb727-7c38-4b27-9630-dfa0f6a697da" />



Capture 59 — Extraction des six couleurs dominantes

<img width="229" height="491" alt="59" src="https://github.com/user-attachments/assets/09d7f22a-1ea2-4f90-a4c7-818350a13069" />


Capture 60 — Transformation : 5293 points de contour et 24 rotations

<img width="239" height="500" alt="60" src="https://github.com/user-attachments/assets/0f9700e6-30f4-48f2-a8fd-89fda1f619b3" />



Capture 61 — Aperçu de la photographie transformée et exportée

<img width="233" height="482" alt="61" src="https://github.com/user-attachments/assets/ad96ab60-87ac-4a9b-a807-34c748741a3a" />



           Conversions complémentaires et vérification finale


Capture 62 — Conversion du mot arabe سلام

<img width="236" height="500" alt="62" src="https://github.com/user-attachments/assets/5e415c4f-8179-41f3-90c6-ef5b7cb08192" />


Capture 63 — Réinitialisation du formulaire

<img width="234" height="496" alt="63" src="https://github.com/user-attachments/assets/adaf3233-3d41-4a49-9993-9af525320a72" />


Capture 64 — Conversion en alphabet Tifinagh

<img width="236" height="497" alt="64" src="https://github.com/user-attachments/assets/8d1d32ef-1374-4f81-ba27-c6328b404a07" />



Capture 65 — Conversion du nombre 200

<img width="234" height="493" alt="65" src="https://github.com/user-attachments/assets/c58cc137-e115-44ba-add8-3b7c584589a5" />



Capture 66 — Conversion de la date 20-03_2000

<img width="237" height="500" alt="66" src="https://github.com/user-attachments/assets/0da110c3-bc69-42b2-af84-59841d3f6625" />



Capture 67 — Vérification du dossier des captures avant ajout de cette dernière image

<img width="921" height="474" alt="67" src="https://github.com/user-attachments/assets/4ad42bc2-6ac5-47cb-9cd8-8a66815dedaa" />



9. Tests et difficultés techniques

Les essais manuels sur l’émulateur Android ont couvert la navigation, les calculs, les graphiques, les conversions, les animations, le dictionnaire, la galerie, le partage et l’importation de photographies. Les fonctionnalités principales ont été validées lors du développement.

Plusieurs difficultés ont été traitées : actualisation de l’application sur l’émulateur, lecture des images sélectionnées et export des compositions Canvas. L’export PNG utilise les données du Canvas plutôt qu’une capture directe de la WebView, qui produisait initialement une image vide.


                  Limites et améliorations envisagées

- Les tests concernent Android ; la compatibilité iOS reste à vérifier.
- Le dictionnaire est un lexique local, non un service encyclopédique exhaustif.
- Les photographies transformées utilisent la palette artistique de l’application ; les couleurs extraites sont présentées séparément.
- Les images importées transformées sont exportées dans le stockage interne de l’application, distinct de la galerie des créations mathématiques.
- L’animation du fichier GIF du logo n’a pas été vérifiée indépendamment de son affichage.
- Des avertissements Webpack et npm ont été observés pendant le développement, sans bloquer les essais. npm a signalé 8 vulnérabilités (3 modérées et 5 élevées) ; une revue de sécurité reste nécessaire.
- Une évolution future pourrait proposer davantage de palettes, de formes, de définitions et de possibilités d’exportation.


10. Conclusion


ArtizaNova concrétise une approche créative des mathématiques en réunissant calcul, visualisation, programmation mobile, art numérique et expression culturelle. Le projet permet de passer d’une idée personnelle à une représentation mathématique puis à une composition artistique interactive.

Ce travail de fin de session a permis de mettre en pratique la navigation NativeScript, les interfaces XML/CSS, la programmation JavaScript, les bibliothèques externes, les animations, le stockage local et la gestion de versions avec Git.


