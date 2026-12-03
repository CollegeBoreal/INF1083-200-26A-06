# 300160504 – Introduction à Angular

## 🎯 Objectif

Dans ce laboratoire, j'ai créé une application web **Angular** nommée **`B300160504`**. Elle contient :

- un **menu de navigation** avec le **routage** entre 2 pages (Accueil et Utilisateurs) ;
- un composant **`accueil`** qui montre le **data binding**, les **évènements**, une **condition** (`@if`) et une **liste** (`@for`) ;
- un composant **`utilisateurs`** qui **consomme une API REST** avec `HttpClient` ;
- du **style CSS** propre à chaque composant.

▶️ Le code à exécuter se trouve dans le dossier [`B300160504`](B300160504).

---

## 1. Installation d'Angular CLI

Node.js et npm étaient déjà installés (`node --version` : v24.21.0, `npm --version` : 11.19.0). J'ai installé **Angular CLI** globalement, puis vérifié la version :

```powershell
npm install -g @angular/cli
ng version
```

![ng version](images/01-ng-version.png)

---

## 2. Création du projet

Dans mon répertoire `3.Angular/300160504`, j'ai créé le projet avec mon identifiant comme nom :

```powershell
ng new B300160504 --routing --style=css --ssr=false --skip-git
```

- `--routing` : active le routage ;
- `--style=css` : utilise des fichiers CSS ;
- `--ssr=false` : pas de rendu côté serveur ;
- `--skip-git` : ne crée pas de dépôt Git, parce que le projet est déjà dans le dépôt du cours.

Angular CLI a créé les fichiers du projet (`angular.json`, `package.json`, `src/app/app.ts`, `app.routes.ts`…) puis installé les paquets.

![ng new](images/02-ng-new.png)

J'ai démarré le serveur de développement. La page par défaut s'est ouverte sur `http://localhost:4200` :

```powershell
cd B300160504
ng serve -o
```

![Page par défaut](images/03-hello.png)

---

## 3. Génération des composants

Chaque écran de l'application est un **composant**. Je les ai générés avec la CLI :

```powershell
ng generate component accueil
ng g c utilisateurs
```

Pour chaque composant, Angular crée 4 fichiers : le code TypeScript (`.ts`), le gabarit HTML (`.html`), le style (`.css`) et le test (`.spec.ts`).

![ng generate component](images/04-ng-generate.png)

---

## 4. Le routage et le menu

Dans `src/app/app.routes.ts`, chaque chemin (URL) est associé à un composant :

```typescript
export const routes: Routes = [
  { path: '', component: Accueil },
  { path: 'utilisateurs', component: Utilisateurs },
  { path: '**', redirectTo: '' }
];
```

Dans `src/app/app.html`, le menu utilise `routerLink` pour naviguer **sans recharger la page**, et `<router-outlet />` affiche le composant de la page active :

```html
<nav>
  <a routerLink="/" routerLinkActive="actif">Accueil</a>
  <a routerLink="/utilisateurs" routerLinkActive="actif">Utilisateurs</a>
</nav>
<router-outlet />
```

La page **Accueil** s'affiche avec la barre de navigation rouge en haut :

![Page Accueil](images/05-accueil.png)

---

## 5. Composant Accueil : data binding, évènements, @if et @for

Voici le gabarit `accueil.html` :

![Code accueil.html](images/08-code-accueil.png)

Et la classe `accueil.ts`, qui contient les données et les méthodes :

```typescript
export class Accueil {
  titre = 'Bienvenue INF1083';
  nom = 'Mounir - 300160504';
  compteur = signal(0);
  connecte = signal(false);
  technologies = ['Angular', 'TypeScript', 'NativeScript', 'RxJS', 'Git et GitHub'];

  saluer() { this.compteur.update(n => n + 1); }
  basculerConnexion() { this.connecte.update(c => !c); }
}
```

| Notion | Dans le HTML | Rôle |
|---|---|---|
| **Data binding** | `{{ titre }}`, `{{ nom }}` | Affiche une valeur du TypeScript dans la page |
| **Évènement** | `(click)="saluer()"` | Appelle une méthode quand on clique |
| **Condition** | `@if (connecte()) { … } @else { … }` | Affiche un bloc ou un autre selon une valeur |
| **Liste** | `@for (techno of technologies; track techno)` | Répète un élément pour chaque valeur du tableau |
| **CSS** | `accueil.css` : `h1 { color: blue; }` | Style propre au composant |

`compteur` et `connecte` sont des **signals** : quand leur valeur change, Angular met automatiquement la page à jour.

**Test :** j'ai cliqué 3 fois sur **Cliquez-moi** (le compteur affiche **3**), puis sur **Se connecter**. La condition `@if` affiche alors ✅ **Connecté** et le bouton devient **Se déconnecter**.

![Accueil après les clics](images/06-accueil-clics.png)

---

## 6. Composant Utilisateurs : consommer une API REST

Pour utiliser `HttpClient`, je l'ai activé dans `src/app/app.config.ts` :

```typescript
providers: [
  provideBrowserGlobalErrorListeners(),
  provideRouter(routes),
  provideHttpClient(withFetch())
]
```

Dans `utilisateurs.ts`, au chargement du composant (`ngOnInit`), je fais une requête **GET** vers l'API `jsonplaceholder`. La réponse est un **Observable**, et `subscribe` reçoit les données quand elles arrivent :

```typescript
ngOnInit() {
  this.http
    .get<Utilisateur[]>('https://jsonplaceholder.typicode.com/users')
    .subscribe({
      next: data => {
        this.utilisateurs.set(data);
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set("Impossible de charger les utilisateurs.");
        this.chargement.set(false);
      }
    });
}
```

Dans `utilisateurs.html`, `@if` affiche « Chargement… » pendant la requête, puis `@for` construit une ligne du tableau pour chaque utilisateur reçu.

**Résultat :** la page **Utilisateurs** affiche les **10 utilisateurs** reçus de l'API, avec leur nom, courriel, ville et téléphone.

![Page Utilisateurs - API REST](images/07-utilisateurs-api.png)

---

## ▶️ Exécuter le projet

```powershell
cd B300160504
npm install
ng serve -o
```

Puis ouvrir `http://localhost:4200`.

---

## ✅ Conclusion

- J'ai installé Angular CLI et créé le projet `B300160504`.
- J'ai généré 2 composants avec `ng generate component`.
- J'ai mis en place le **routage** avec un menu (`routerLink`, `router-outlet`).
- J'ai utilisé le **data binding**, les **évènements**, `@if`, `@for` et le **CSS** de composant.
- J'ai consommé une **API REST** avec `HttpClient` et affiché les données dans un tableau.
