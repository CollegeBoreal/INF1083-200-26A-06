
TP03 – Angular

Cours : INF1083 – Développement d’applications

Étudiante : Ouahiba Bouzidi

Matricule : 300157606

Date : 3 décembre 2026

Introduction

	Ce travail pratique consiste à créer une application web avec Angular. L’objectif est de mettre en pratique la création de composants, l’interpolation des données, les styles CSS, la gestion des événements, l’affichage conditionnel, les listes dynamiques, la consommation d’une API REST et le routage entre les pages.


Étapes de réalisation

1. Vérification de l’environnement

J’ai vérifié les versions des outils avec node -v, npm -v et ng version. Le terminal affiche Node.js 24.21.0, npm 11.19.0 et Angular CLI 22.2.2 sous Windows 64 bits.


<img width="1200" height="900" alt="1" src="https://github.com/user-attachments/assets/8cf4bd60-0c45-4a1d-831b-bc675018c6a1" />



2. Création du projet Angular

J’ai créé le projet avec la commande ng new B300157606 --routing --style=css --skip-git. Après une première interruption, la création a été relancée. Le routage et les styles CSS sont configurés, sans SSR ni SSG.


<img width="1200" height="900" alt="2" src="https://github.com/user-attachments/assets/399d9e31-f41e-439c-bbda-6708b517d040" />



3. Installation des dépendances et démarrage

Les dépendances npm ont été installées avec succès. J’ai accédé au dossier B300157606 et exécuté ng serve. Le serveur de développement est accessible sur http://localhost:4200/.


<img width="1200" height="900" alt="3" src="https://github.com/user-attachments/assets/98d94091-55ad-4240-abd8-9a114a8261be" />



4. Création du composant Accueil

La commande ng generate component accueil a généré les fichiers accueil.ts, accueil.html, accueil.css et accueil.spec.ts.


<img width="1200" height="900" alt="4" src="https://github.com/user-attachments/assets/76b82fc7-501a-4297-a80e-f6ee4eba62c8" />



5. Personnalisation de la page Accueil

J’ai affiché le titre Bienvenue INF1083, mon nom et mon matricule grâce à l’interpolation Angular. Le titre est mis en bleu avec CSS.


<img width="1200" height="900" alt="5" src="https://github.com/user-attachments/assets/41e57e83-07d8-4806-8c04-6f44500ead12" />



6. Gestion des événements et styles CSS

J’ai ajouté un bouton Cliquez-moi et associé son événement (click) à une méthode affichant le message Bonjour !. La capture montre la boîte de dialogue et les styles du composant.


<img width="1200" height="900" alt="6" src="https://github.com/user-attachments/assets/17bb9255-2aa2-4232-a6e4-6f3101fec86c" />


7. Affichage conditionnel et liste dynamique

J’ai utilisé les blocs Angular @if et @for pour afficher l’état de connexion et parcourir la liste des étudiants : Djida, Yamna, Yanis et Islem.


<img width="1200" height="900" alt="7" src="https://github.com/user-attachments/assets/81798a5a-85d5-4ea3-ad8d-35ef7efaf7d8" />



8. Intégration de l’API REST

J’ai utilisé HttpClient pour récupérer les données de https://jsonplaceholder.typicode.com/users. L’application indique 10 utilisateurs. Les noms sont personnalisés localement et les adresses électroniques de démonstration sont conservées. La capture montre une partie de la liste.


<img width="1200" height="900" alt="8" src="https://github.com/user-attachments/assets/afb6596b-9d24-415a-a171-9ff3d8faaa76" />



9. Création de la page Contact

J’ai ajouté un composant Contact contenant mon nom, mon matricule, mon établissement, mon programme et le code du cours. Le menu permet de naviguer entre les deux pages.


<img width="1200" height="900" alt="9" src="https://github.com/user-attachments/assets/799cc950-17da-41d8-9b60-0f346cf70d11" />



10. Vérification du routage

La page Accueil s’affiche avec le menu Accueil – Contact. Le routage Angular permet de changer de composant tout en conservant les fonctionnalités de la page Accueil.


<img width="1200" height="900" alt="10" src="https://github.com/user-attachments/assets/a56d3de8-2e0d-4703-b89a-58a6ae5ef8c4" />




11. Compilation finale

J’ai exécuté ng build. La compilation a réussi en 2,080 secondes, avec une taille initiale de 235,68 kB. Les fichiers compilés sont générés dans dist/B300157606.


<img width="1200" height="900" alt="11" src="https://github.com/user-attachments/assets/549b1dd0-4b34-4739-9b81-e05a02c8c171" />




Exécution du projet

Depuis le dossier étudiant :

cd B300157606

npm ci

ng serve


Ouvrir http://localhost:4200/ pour la page Accueil et http://localhost:4200/contact pour la page Contact. Une connexion Internet est nécessaire pour récupérer les données de l’API REST.

Pour compiler le projet :

ng build


Conclusion

	Ce TP m’a permis de mettre en pratique les principales fonctionnalités d’Angular et de développer une application composée de deux pages. J’ai personnalisé l’interface, affiché des données dynamiques et intégré une API REST. Les captures montrent le fonctionnement des pages Accueil et Contact ainsi que la réussite de la compilation finale.
