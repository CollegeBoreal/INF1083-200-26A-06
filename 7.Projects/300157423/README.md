# ⵣ Azul Voice

Étudiant : Gaya Mahroug
Matricule : 300157423
Cours : INF1083 – Développement d'applications
Projet : 7.Projects
📝 Résumé du projet
Azul Voice est une application mobile qui permet de découvrir la langue et la culture kabyles. Elle permet de traduire des mots français et anglais vers le kabyle, en alphabet latin et en tifinagh, à partir d'un dictionnaire local.

L'objectif est de faciliter l'apprentissage du vocabulaire kabyle grâce à une interface simple et accessible.
📱 Nom de l'application
Azul Voice. Le mot Azul signifie bonjour en kabyle.
🛠️ Technologies et patrons utilisés
Élément	Description
NativeScript	Développement mobile Android
Angular	Organisation des composants et navigation
TypeScript	Logique de traduction et recherche
HTML et CSS	Interface et personnalisation graphique
TabView	Patron de navigation à trois onglets
StackLayout, GridLayout, ScrollView	Organisation des interfaces


Modules et plugins
- @nativescript/core : composants natifs.
- @nativescript/angular : intégration Angular.
- @nativescript/theme : thème graphique.
Aucune API externe n'est nécessaire pour la traduction locale. Les plugins vocaux ne sont pas confirmés comme installés ou fonctionnels.
📲 Les trois pages
1. Accueil
Présentation de l'application, de la langue kabyle et de ses fonctionnalités. L'interface utilise le symbole amazigh ⵣ et un thème vert et jaune.
2. Traduction
L'utilisateur saisit un mot en français ou en anglais et clique sur TRADUIRE. Si le mot existe dans le dictionnaire local, sa traduction apparaît en alphabet latin et en tifinagh. Le bouton EFFACER réinitialise les champs.

Exemple testé : chien → Aqjun.

<img width="960" height="540" alt="Capture d’écran 2026-11-29 210637" src="https://github.com/user-attachments/assets/62c2cf55-bd77-4aac-bd1d-8a668d18efea" />


3. Dictionnaire
Cette page présente le vocabulaire kabyle et propose un champ de recherche pour filtrer les mots du dictionnaire.
💻 Réalisation technique
Interface du traducteur
Le fichier browse.component.html contient les champs, les boutons et les zones d'affichage des résultats.

<img width="960" height="540" alt="Capture d’écran 2026-11-29 210835" src="https://github.com/user-attachments/assets/bf0b75d1-78ab-4943-a40a-3a0e0db7f03c" />

Logique de traduction
Le fichier browse.component.ts contient le dictionnaire local et les méthodes traduire() et effacer(). La méthode de traduction normalise le texte saisi et vérifie si le mot existe dans le dictionnaire.
<img width="947" height="540" alt="Capture d’écran 2026-11-29 210856" src="https://github.com/user-attachments/assets/99429619-81c8-49ff-ba8d-64aa4ad1f81f" />

🚀 Exécution du projet
Depuis le dossier AzulVoice :
npm install
ns run android
🔮 Améliorations futures
- Ajouter la reconnaissance vocale en français et en anglais.
- Ajouter des enregistrements audio pour écouter la prononciation kabyle.
- Enrichir le dictionnaire local.
Conclusion
Ce projet m'a permis de pratiquer NativeScript et Angular, de créer trois pages avec une navigation par onglets et de développer une fonction de traduction locale. J'ai également appris à personnaliser l'interface et à tester mon application sur un émulateur Android.
