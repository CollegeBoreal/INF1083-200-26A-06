
TP Native Script — Captures et descriptions

Nom:Bouzidi

Prénom :Ouahiba

Matricule : 300157606 | Projet : B300157606


Travail réalisé

Création du dossier personnel
Création du projet B300157606
Configuration de Java et Android SDK
Exécution de l’application sur Android
Personnalisation de l’interface et gestion des clics
Création d’une liste de destinations touristiques
Navigation vers une page de détails et affichage des images


Introduction

  Dans ce travail pratique, j’ai installé et vérifié les outils nécessaires à Native Script, testé une application sur un émulateur Android et préparé les fichiers du projet avec Git.

Capture 1 — Vérification de Node.js

<img width="467" height="180" alt="etape 1" src="https://github.com/user-attachments/assets/198f0252-05c0-4fcd-86c1-bb765258d635" />

J’ai vérifié la version de Node.js et confirmé que le programme est bien installé.


Capture 2 — Installation de Native Script

<img width="467" height="488" alt="etape2" src="https://github.com/user-attachments/assets/5334d04f-a992-41b4-b559-15b5e126f90f" />

J’ai vérifié npm puis installé Native Script avec npm.cmd. Cette commande évite le blocage des scripts PowerShell.


Capture 3 — Version de Native Script

<img width="460" height="107" alt="etape3" src="https://github.com/user-attachments/assets/eee522a2-fdcc-49df-85c9-9a793b4d0f79" />

J’ai utilisé ns.cmd --version pour confirmer que Native Script est installé et à jour.


Capture 4 — Version de npm

<img width="443" height="71" alt="etape4" src="https://github.com/user-attachments/assets/75c2943c-99f5-4b0d-8255-42e1a5795868" />

J’ai vérifié la version de npm avec la commande npm.cmd --version.


Capture 5 — Vérification de Java

<img width="455" height="148" alt="etape5" src="https://github.com/user-attachments/assets/b0441d00-7136-4e9f-bef3-38f1f3da9327" />

J’ai vérifié les versions de Java et du compilateur javac.


Capture 6 — Recherche du dossier JDK

<img width="454" height="204" alt="etape6" src="https://github.com/user-attachments/assets/cdd0a02a-7563-4c83-a73e-a120d234f025" />

J’ai affiché le dossier Eclipse Adoptium pour retrouver l’installation du JDK.


Capture 7 — Confirmation du JDK

<img width="473" height="152" alt="etape7" src="https://github.com/user-attachments/assets/7ae45328-bf40-438c-b1b7-7ec85d5d6906" />

J’ai confirmé que Java et javac fonctionnent correctement.


Capture 8 — Première configuration JAVA_HOME

<img width="460" height="76" alt="etape8" src="https://github.com/user-attachments/assets/30cde343-082a-4d93-88e7-60b95a2f0b98" />

J’ai renseigné la variable JAVA_HOME dans PowerShell.


Capture 9 — Recherche de java.exe

<img width="452" height="214" alt="etape9" src="https://github.com/user-attachments/assets/b20c087c-2afc-424a-8041-6e859f7c57fa" />

J’ai recherché le fichier java.exe dans le dossier du JDK.


Capture 10 — Configuration du chemin Java

<img width="448" height="202" alt="etape10" src="https://github.com/user-attachments/assets/0871cad4-0755-4175-ad8a-63f0209079c9" />

J’ai corrigé JAVA_HOME et ajouté le dossier bin de Java au PATH de PowerShell.


Capture 11 — Vérification du SDK Android

<img width="468" height="73" alt="etape 11" src="https://github.com/user-attachments/assets/c396eeab-e7b1-4fbe-ac54-ff695df693cf" />

J’ai utilisé Test-Path pour confirmer la présence du SDK Android.


Capture 12 — Diagnostic Native Script

<img width="472" height="291" alt="etape12" src="https://github.com/user-attachments/assets/3d8713e5-e60a-4008-94d1-8a1da18c575c" />

J’ai vérifié la configuration de Native Script et d’Android. Le diagnostic ne signale aucun problème.



Capture 13: Ouverture du projet

J’ai ouvert le dossier B300157606 dans Visual Studio Code.

<img width="752" height="84" alt="1" src="https://github.com/user-attachments/assets/93cc2aaf-547e-4495-b1dc-3656d3dfde46" />


Capture 14: Version de NativeScript

La commande `ns.cmd --version` affiche la version 9.1.2.


<img width="659" height="101" alt="2" src="https://github.com/user-attachments/assets/e8f25678-e41b-4292-ad21-52b660440bd0" />


Capture 15: Vérification du SDK


J’ai vérifié le dossier build-tools du SDK Android. La variable ANDROID_SDK_ROOT ne renvoyait pas encore de valeur.

<img width="668" height="203" alt="3" src="https://github.com/user-attachments/assets/a9fd0297-ec06-40ff-bc91-da007c19ce6f" />


Capture 16: Configuration Android


J’ai configuré ANDROID_HOME et ANDROID_SDK_ROOT. `ns.cmd doctor android` indique « No issues were detected ».

<img width="667" height="404" alt="4" src="https://github.com/user-attachments/assets/aaf1717f-6128-4e37-b4c3-420ebf557bd4" />


Capture 17: Variables persistantes


J’ai enregistré les variables au niveau utilisateur et vérifié ANDROID_HOME.

<img width="656" height="136" alt="5" src="https://github.com/user-attachments/assets/e79b0be7-1d24-4dbe-8e54-1cd8950e36fb" />


Capture 18: Détection de l’émulateur


La commande `adb devices` affiche emulator-5554 avec l’état device.

<img width="728" height="179" alt="6" src="https://github.com/user-attachments/assets/b811cb88-758b-4e55-9ce0-167a1ca452ff" />


Capture 19: Application installée


L’icône B300157606 apparaît dans l’émulateur. La commande adb shell monkey sert à lancer l’application.

<img width="905" height="500" alt="7" src="https://github.com/user-attachments/assets/00c59a03-52b9-40d6-bf54-c991b5a04e1a" />


Capture 20: Première exécution


La compilation réussit et l’application initiale affiche le bouton TAP et le compteur.

<img width="908" height="487" alt="8" src="https://github.com/user-attachments/assets/7046b983-8f44-4744-a043-9c591b27d4c1" />


Capture 21: Personnalisation


J’ai affiché mon nom, mon matricule et le titre du TP dans main-page.xml.

<img width="917" height="506" alt="9" src="https://github.com/user-attachments/assets/0253463c-9b31-45b5-861e-701b07702b68" />


Capture 22 : Modification du compteur

J’ai modifié main-view-model.js pour préparer le compteur en français. À cette étape, l’ancien message reste visible.

<img width="918" height="497" alt="10" src="https://github.com/user-attachments/assets/2c006d24-de96-4724-a759-0fb562fb5d76" />


Capture 23: Validation du compteur


Après redémarrage, le message Nombre de clics : 3 confirme le fonctionnement.

<img width="803" height="477" alt="11" src="https://github.com/user-attachments/assets/b1531bea-8191-44d3-8050-ae86044d02e6" />


Capture 24: Création de la liste


J’ai créé l’interface Destinations touristiques avec ListView. La liste est encore vide à cette étape.

<img width="927" height="500" alt="12" src="https://github.com/user-attachments/assets/f1e5441a-7850-4a2e-ad88-1e3663c2610e" />


Capture 25: Affichage de la liste


Les cinq destinations et leurs descriptions apparaissent après la liaison du modèle de données.

<img width="785" height="483" alt="13" src="https://github.com/user-attachments/assets/a585a56f-dbd9-4306-8abd-6af1a3803ba4" />


Capture 26: Navigation vers les détails


La sélection de Toronto ouvre la page de détails. Le nom et la description apparaissent, mais pas encore la photo.

<img width="796" height="473" alt="14" src="https://github.com/user-attachments/assets/9236d7b2-ef25-4a3e-b468-b4cfe8b95b8b" />


Capture 27: Ajout des ressources


J’ai ajouté les fichiers images dans app/images. Le terminal confirme leur transfert.

<img width="884" height="473" alt="15" src="https://github.com/user-attachments/assets/2ff5c245-a70c-4d07-9bb1-c7d7181b494e" />


Capture 28: Correction et test de Toronto


Après correction, la photo de Toronto apparaît avec la description et le bouton Retour.

<img width="672" height="480" alt="16" src="https://github.com/user-attachments/assets/41eb887a-32da-4067-837b-cbce7e2dd431" />


Capture 29: Test de Paris


La photo de Paris, sa description et le bouton Retour sont affichés.

<img width="231" height="454" alt="17" src="https://github.com/user-attachments/assets/2d9255fb-5f50-4ff0-8988-a1f01680fb24" />


Capture 30: Test d’Alger


La photo d’Alger, sa description et le bouton Retour sont affichés.

<img width="235" height="365" alt="18" src="https://github.com/user-attachments/assets/2d04e134-b806-423e-8094-383d958ae9cf" />



Capture 31: Test d’Istanbul


La photo d’Istanbul, sa description et le bouton Retour sont affichés.

<img width="233" height="411" alt="19" src="https://github.com/user-attachments/assets/80d8a170-0163-4a6a-8b4b-1b3417e92d3f" />


Capture 32: Test de Rome


La photo de Rome, sa description et le bouton Retour sont affichés.

<img width="232" height="409" alt="20" src="https://github.com/user-attachments/assets/2d57d3bb-fbd5-401e-9b6c-b83353fd96a4" />



Conclusion


	Ce travail pratique m'a permis de découvrir le développement d'applications mobiles avec NativeScript.
J'ai créé mon projet B300157606, configuré Java et Android SDK, puis corrigé les problèmes rencontrés lors de l'exécution de mon application sur l'émulateur Android.
J'ai ensuite personnalisé mon application avec mon nom, mon prénom et mon matricule. J'ai créé une liste de cinq destinations touristiques : Toronto, Paris, Alger, Istanbul et Rome.
J'ai également ajouté les images, les descriptions et la navigation entre la page principale et les pages de détails.
Après avoir effectué les corrections nécessaires, j'ai testé les cinq destinations et vérifié le bon fonctionnement des images et du bouton Retour.
Ce TP m'a permis d'améliorer mes connaissances en NativeScript, JavaScript, XML et en développement d'applications mobiles.
La partie pratique de mon application est terminée et fonctionne correctement sur l'émulateur Android.


























