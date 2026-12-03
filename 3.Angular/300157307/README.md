# Projet Angular – INF1083

**Numéro étudiant :** 300157307  
**Cours :** INF1083  
**Technologies :** Angular, TypeScript et CSS

## 1. Présentation du projet

Ce projet consiste à découvrir le framework Angular et à réaliser une première application web. Le travail permet de pratiquer la création de composants, le routage, le style CSS et les requêtes HTTP.

## 2. Composant Accueil et requête HTTP

Le composant `AccueilComponent` contient :
- Un titre de bienvenue : Bienvenue INF1083
- Le nom : Prof
- Un état de connexion
- Une liste de noms
- Une méthode `saluer()` qui affiche un message avec `alert()`.

Le composant utilise également le service `HttpClient` pour effectuer une requête HTTP GET vers l'API JSONPlaceholder.

API utilisée : https://jsonplaceholder.typicode.com/users

Les données récupérées sont affichées dans la console avec `console.log(data)`.
<img width="1920" height="1080" alt="01-accueil-http-client" src="https://github.com/user-attachments/assets/b579d729-a599-49cb-8d3d-b47ce0e5260c" />


## 3. Configuration de l'application Angular

Le fichier `app.config.ts` contient la configuration des fournisseurs de l'application.

On y retrouve notamment :
- `provideBrowserGlobalErrorListeners()`
- `provideRouter(routes)`
- `provideHttpClient()`

Ces éléments permettent de configurer le routage et les requêtes HTTP dans l'application.

<img width="1920" height="1080" alt="02-configuration-angular" src="https://github.com/user-attachments/assets/6de484b7-9488-45b5-9bf1-46403182b01a" />


## 4. Routage Angular

Le routage permet de naviguer entre les différentes pages d'une application Angular.

Dans le fichier `app.routes.ts`, nous avons configuré une route principale :

- `path: ''`
- `component: AccueilComponent`

Cette configuration permet d'afficher le composant Accueil lorsque l'utilisateur accède à la page principale.

<img width="1920" height="1080" alt="03-routage" src="https://github.com/user-attachments/assets/5de7a047-d7df-463c-a39d-f9fad0dbc518" />


## 5. Utilisation de Router Outlet

Le fichier `app.html` contient la directive :

`<router-outlet />`

Cette directive permet d'afficher le composant correspondant à la route active.

<img width="1920" height="1080" alt="04-router-outlet" src="https://github.com/user-attachments/assets/62a0df0c-c26c-4713-a736-c00c36295fc5" />


## 6. Style CSS

Le fichier `accueil.css` permet de personnaliser l'apparence du titre de la page.

Code utilisé :

```css
h1 {
    color: blue;
}
```

Cette règle permet d'afficher le titre en bleu dans le navigateur.

<img width="1920" height="1080" alt="05-style-css" src="https://github.com/user-attachments/assets/880efd59-eb58-4729-8f16-06d160f6117f" />


## 7. Résultat dans le navigateur

Après la configuration du composant et du style CSS, l'application est exécutée localement à l'adresse `http://localhost:4200`.

Le navigateur affiche le titre de bienvenue ainsi que les informations définies dans le composant Accueil.

<img width="1095" height="1014" alt="06-resultat-navigateur" src="https://github.com/user-attachments/assets/f1b09b17-283c-4def-928b-a82fcfeffe80" />

## 8. Conclusion

Ce travail m'a permis de découvrir les bases du framework Angular, de créer un composant, de configurer le routage, d'utiliser `router-outlet`, d'appliquer un style CSS et d'effectuer une requête HTTP avec `HttpClient`.

