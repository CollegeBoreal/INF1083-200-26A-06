# 300159672 — Lab NativeScript

**Cours :** INF1083 — Développement d'applications
**Étudiant :** Amadou Sow (300159672)
**Projet :** `B300159672` (NativeScript + Angular, modèle Hello World)

![Application personnalisée](images/3.png)

## Objectif

L'objectif de ce lab est de créer une première application mobile avec NativeScript et Angular, de la lancer sur un appareil virtuel, puis de la personnaliser. J'ai remplacé la liste d'informaticiens du modèle de départ par une liste de **10 personnalités influentes**, avec une page de détail pour chacune.

## Environnement

| Élément | Version |
|---|---|
| Ordinateur | MacBook Pro (macOS) |
| Éditeur | Visual Studio Code |
| Node.js | 20.20.2 |
| npm | 11.21.1 |
| NativeScript CLI | 9.1.2 |
| `@nativescript/core` | 9.1.3 |
| `@nativescript/ios` | 9.1.0 |
| Appareil de test | Simulateur iOS (iPhone 17) |

## 1. Création du projet

J'ai d'abord créé mon dossier `300159672` dans `2.NativeScript`, avec un fichier `README.md` et un dossier `images`. Node.js était déjà installé, mais pas NativeScript. Je l'ai installé puis vérifié :

```bash
npm install -g nativescript
ns --version
```

J'ai ensuite créé le projet depuis mon dossier :

```bash
cd ~/Developer/INF1083-200-26A-06/2.NativeScript/300159672
ns create B300159672
```

J'ai choisi **Angular** comme style de projet, puis le modèle **Hello World**. Le message `Project B300159672 was successfully created.` confirme la création du projet.

![Création du projet](images/1.png)

## 2. Vérification de l'environnement iOS

```bash
cd B300159672
ns doctor ios
```

Le résultat indique `No issues were detected` : Xcode, CocoaPods et les composants NativeScript sont installés et à jour. Sur Mac, aucune configuration supplémentaire n'a été nécessaire, alors que sur Windows la compilation iOS n'est pas possible.

![ns doctor ios](images/4.png)

## 3. Lancement de l'application

```bash
open -a Simulator
ns run ios
```

Le premier lancement prend du temps : NativeScript compile le code avec webpack, prépare le projet Xcode puis installe l'application dans le simulateur. Le terminal affiche ensuite `Successfully synced application org.nativescript.B300159672`, et la liste d'origine, **Computer Scientists**, s'affiche. Grâce au **HMR** (Hot Module Replacement), chaque fichier enregistré met à jour l'application sans relancer la commande.

![Lancement sur iOS](images/2.png)
## 4. Structure du projet

Les fichiers que j'ai étudiés et modifiés se trouvent dans `src/app/` :

| Fichier | Rôle |
|---|---|
| `app.routes.ts` | Définit les pages : `items` (la liste) et `item/:id` (le détail d'une personne) |
| `people/person.ts` | Interface `Person` : `id`, `name`, `nationality`, `notableAchievements` |
| `people/person.service.ts` | Service qui contient la liste des personnes |
| `people/person.component.html` / `.ts` | Page de la liste |
| `people/person-detail.component.html` / `.ts` | Page de détail d'une personne |

## 5. Fonctionnement

1. **Les données** sont dans `PersonService`, déclaré avec `@Injectable({ providedIn: 'root' })`. Angular crée une seule instance du service pour toute l'application. La liste est stockée dans un `signal<Person[]>`, une valeur réactive qui met l'écran à jour quand elle change.
2. **La liste** : `PersonComponent` récupère le service avec `inject(PersonService)`. Dans le HTML, une `ListView` affiche `personService.items()` et un `Label` montre le nom de chaque personne.
3. **La navigation** : chaque ligne a un `[nsRouterLink]="['/item', item.id]"`. Toucher un nom ouvre la route `item/:id`.
4. **Le détail** : `PersonDetailComponent` lit l'`id` dans l'adresse avec `ActivatedRoute`, puis appelle `personService.getPerson(id)`. La page affiche le nom, la nationalité et les réalisations, numérotées par la méthode `formatAchievements()`.

## 6. Personnalisation

Dans `person.component.html`, j'ai remplacé le titre :

```html
<ActionBar title="Computer Scientists" iosLargeTitle="true"> </ActionBar>
```

par :

```html
<ActionBar title="Personnalités influentes" iosLargeTitle="true"> </ActionBar>
```

Dans `person.service.ts`, j'ai remplacé la liste par 10 **personnalités influentes**, en gardant la même structure de données, avec **Nelson Mandela en première position** :

```typescript
{ id: 1, name: "Nelson Mandela", nationality: "Sud-africaine", notableAchievements: ["Leader de la lutte contre l'apartheid", "Premier président noir d'Afrique du Sud", "Prix Nobel de la paix en 1993"] },
```

Les autres personnalités sont Marie Curie, Albert Einstein, Martin Luther King Jr., Malala Yousafzai, Wangari Maathai, Tim Berners-Lee, Mahatma Gandhi, Rosa Parks et Ada Lovelace.

![Personnalités influentes](images/3.png)

En touchant un nom, la page de détail s'ouvre avec sa nationalité et ses réalisations :

![Page de détail](images/5.png)
## 7. Lancer le projet

Depuis la racine du dépôt :

```bash
cd 2.NativeScript/300159672/B300159672
npm install
ns run ios       # sur Mac
ns run android   # sur Windows ou Linux, avec un émulateur Android
```

Les dossiers `node_modules`, `platforms` et `hooks` ne sont pas envoyés sur GitHub (ils sont dans `.gitignore`) : `npm install` et `ns run` les recréent.

## 8. Problèmes rencontrés

**Erreur pendant `ns create`.** L'installation des dépendances s'est arrêtée avec :

```text
npm error Cannot read properties of null (reading 'edgesOut')
Command npm failed with exit code 1
```

`npm cache verify` n'a rien changé. Le problème venait de npm 10.8.2. Je l'ai mis à jour avec `npm install -g npm@11` ; avec npm 11.21.1, `ns create B300159672` s'est terminé correctement.

**Avertissements après l'installation.** Le terminal affiche des avertissements `EBADENGINE` (certains paquets Angular préfèrent Node 22) et des vulnérabilités npm. Ce ne sont pas des erreurs : le projet compile et fonctionne. Je n'ai pas lancé `npm audit fix --force`, comme demandé par le professeur.

**Mauvais dossier.** J'avais deux dossiers `300159672` sur mon ordinateur et `cd B300159672` échouait dans le mauvais. J'ai utilisé le chemin complet : `~/Developer/INF1083-200-26A-06/2.NativeScript/300159672/B300159672`.

**Fichier remplacé par un autre commit.** Le commit `df84bc68` (« Update NativeScript Forms », 5 novembre), envoyé par un autre étudiant, a remplacé mon fichier `src/app/people/person.component.ts` par un formulaire du lab Forms. La page de la liste utilisait toujours `personService`, qui n'existait plus, et la compilation échouait :

```text
person.component.html:4 - error TS2339: Property 'personService' does not exist on type 'PersonComponent'.
```

J'ai retrouvé l'origine du problème avec `git log` et `git show`, puis j'ai remis ma version du fichier (avec `personService = inject(PersonService)`). Le projet compile de nouveau sans erreur et la liste comme la page de détail s'affichent.

## 9. Ce que j'ai appris

- Créer, vérifier (`ns doctor`) et lancer un projet NativeScript Angular sur iOS.
- Le rôle d'un service Angular et de l'injection de dépendances (`inject`).
- Afficher une liste avec `ListView` et naviguer vers une page de détail avec `nsRouterLink` et `ActivatedRoute`.
- Utiliser Git pour retrouver quel commit a modifié un fichier et le corriger.

## Conclusion

J'ai créé et lancé une application NativeScript Angular sur le simulateur iOS, puis je l'ai personnalisée avec une liste de personnalités influentes et une page de détail. Les principales difficultés ont été la version de npm et un fichier écrasé par un autre commit ; les deux sont résolues et l'application fonctionne.