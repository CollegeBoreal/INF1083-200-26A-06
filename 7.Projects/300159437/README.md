# ⚠️ Attention : la clé API Supabase se trouve dans src/app/config.ts.

# 🎬 LingoScroll

> **Scroll. Laugh. Learn a language.**
> Une application mobile qui transforme l'habitude de scroller (comme sur TikTok) en moments d'apprentissage d'une langue.

**Cours :** INF1083 – Développement d'applications (Automne 2026)
**Étudiant :** 300159437
**Technologies :** NativeScript 9 · Angular 22 · TypeScript · Tailwind CSS

---

## 🎯 Le problème

Les gens passent des heures sur leur téléphone à faire défiler des vidéos courtes, mais trouvent rarement le temps d'apprendre une langue.

- Les cours et les applications classiques demandent de **s'asseoir** et de **se concentrer** longtemps.
- Beaucoup de personnes apprennent du vocabulaire, mais n'osent pas **parler**.
- Scroller sur les réseaux sociaux ne laisse **rien** à la fin de la journée.

**Question :** comment profiter de ce temps passé à scroller pour apprendre vraiment ?

## 💡 La solution

**LingoScroll** reprend le format que tout le monde connaît : un **fil vertical infini** qu'on fait défiler avec le pouce. Mais chaque carte enseigne quelque chose :

1. L'utilisateur choisit **la langue qu'il parle**, **la langue qu'il veut apprendre** et **son niveau**.
2. L'application **génère un fil sans fin** de cartes animées et colorées.
3. Pour qu'il ne scrolle pas « dans le vide », l'app ajoute régulièrement des **mini-quiz** et des **défis pour parler à voix haute**.
4. L'app **s'adapte** : elle montre d'abord les nouveaux mots, puis revient sur ceux que l'utilisateur maîtrise le moins.

## ✨ Fonctionnalités (version 1)

| Fonctionnalité | Description |
| --- | --- |
| 🌍 Choix des langues | Anglais, français et espagnol, dans tous les sens (ex. : français → anglais) |
| 🌱 Niveau | Débutant, intermédiaire ou avancé (change la proportion de mots et de phrases) |
| 📱 Fil vertical façon TikTok | Glisser vers le haut pour la carte suivante, vers le bas pour revenir |
| 🎬 Cartes animées | L'émoji arrive avec une animation (pop, rebond, rotation, balancement) et le texte glisse à l'écran |
| ✨ Carte « Nouveau mot » | Le mot, sa traduction et une phrase d'exemple |
| 💬 Carte « Phrase utile » | Une phrase de tous les jours et sa traduction |
| 🧠 Carte « Quiz » | Toutes les 5 cartes : choisir la bonne traduction parmi 3 réponses |
| 🎤 Carte « Parle ! » | Toutes les 7 cartes : dire une phrase à voix haute |
| ❤️ Mots sauvegardés | Bouton pour garder un mot dans sa liste |
| 🔥 Série de jours | Nombre de jours d'affilée où l'utilisateur est revenu |
| 📊 Profil | Série, mots vus, précision au quiz, phrases dites, mots sauvegardés |
| 💾 Sauvegarde locale | Les choix et les progrès sont gardés sur le téléphone (`ApplicationSettings`) |

## 🖼️ Captures d'écran

> Ajouter les captures dans le dossier [`images`](images/) (à côté de ce README) puis les afficher ici.

| Accueil | Fil | Quiz | Profil |
| --- | --- | --- | --- |
| <img src="images/welcome.png" width="180"> | <img src="images/feed.png" width="180"> | <img src="images/quiz.png" width="180"> | <img src="images/profile.png" width="180"> |

## 🧭 Parcours de l'utilisateur

```mermaid
flowchart LR
    A[Ouverture de l'app] --> B{Langues déjà choisies ?}
    B -- Non --> C[Écran Welcome<br/>langue parlée, langue à apprendre, niveau]
    B -- Oui --> D[Fil LingoScroll]
    C --> D
    D -- glisser vers le haut --> D
    D -- 👤 --> E[Profil<br/>statistiques et mots sauvegardés]
    E -- Changer de langues --> C
```

## 🏗️ Architecture

```
LingoScroll/src/
├── app.css                         # Styles : dégradés des cartes, boutons, profil
├── main.ts                         # Démarrage de l'application Angular
└── app/
    ├── app.component.*             # Conteneur principal (page-router-outlet)
    ├── app.routes.ts               # Routes + garde « langues choisies ? »
    ├── models/
    │   └── lesson.model.ts         # Types : Concept, FeedCard, UserSettings, ProgressState…
    ├── data/
    │   ├── concepts.ts             # Bibliothèque de contenu (36 mots et phrases en EN / FR / ES)
    │   └── languages.ts            # Langues et niveaux disponibles
    ├── services/
    │   ├── settings.service.ts     # Langues et niveau choisis (sauvegardés)
    │   ├── progress.service.ts     # Progrès, quiz, série de jours, favoris
    │   └── content-generator.service.ts  # Génère le fil infini de cartes
    ├── welcome/                    # Écran de choix des langues
    ├── feed/                       # Fil vertical animé (écran principal)
    └── profile/                    # Statistiques et paramètres
```

### Comment le contenu est généré

Le service `ContentGeneratorService` crée chaque nouvelle carte au moment où l'utilisateur scrolle :

- **Choix du mot :** d'abord les mots jamais vus, puis ceux avec le plus faible score de maîtrise.
- **Type de carte :** selon le niveau (un débutant voit plus de mots, un avancé plus de phrases).
- **Quiz (toutes les 5 cartes) :** sur un mot vu récemment, avec 2 mauvaises réponses tirées au hasard.
- **Défi oral (toutes les 7 cartes) :** une phrase vue récemment à dire à voix haute.
- **Style :** un dégradé de couleurs et une animation différents à chaque carte.

Chaque mot est traduit dans les 3 langues, donc **toutes les combinaisons de langues fonctionnent** avec les mêmes données. Pour ajouter du contenu, il suffit d'ajouter un objet dans `data/concepts.ts`.

### Concepts du cours utilisés

- **Composants Angular autonomes** (`standalone`) avec `ChangeDetectionStrategy.OnPush`
- **Signals** (`signal`, `computed`) pour l'état de l'interface
- **Services injectables** (`inject`) pour séparer la logique de l'affichage
- **Routage** avec une garde (`CanActivateFn`)
- **Gestes** (`swipe`) et **animations** NativeScript (`View.animate`)
- **Nouvelle syntaxe de templates** Angular (`@if`, `@for`, `@switch`)
- **Stockage local** avec `ApplicationSettings`

## ▶️ Lancer le projet

Prérequis : NativeScript CLI installé (`npm install -g nativescript`) et un émulateur Android ou un téléphone branché.

```bash
cd 7.Projects/300159437/LingoScroll
npm install
ns run android
```

Pour repartir de zéro (ex. : revoir l'écran d'accueil), désinstaller l'application de l'émulateur ou utiliser **Profil → Change languages**.

## 🚀 Vision à long terme

LingoScroll commence comme un projet de cours, mais l'idée peut devenir un vrai produit :

| Étape | Objectif |
| --- | --- |
| **1. Version de cours** (maintenant) | Fil animé, quiz, défis oraux, progrès sauvegardés |
| **2. Vraies vidéos** | Remplacer les cartes par de courtes vidéos animées générées par IA, préparées à l'avance dans une bibliothèque |
| **3. Comptes et base de données** | Connexion, progrès synchronisés en ligne (ex. : Supabase) |
| **4. Voix** | Prononciation des mots (text-to-speech) et correction de la prononciation de l'utilisateur |
| **5. Communauté** | Les utilisateurs publient leurs réponses audio, réagissent et s'encouragent |
| **6. Créateurs** | Des profs et créateurs publient leurs propres vidéos éducatives dans le fil |
| **7. Premium** | Contenu illimité, coach IA, parcours spécialisés (entrevue d'embauche, nouveaux arrivants…) |

**Ce qui le rend différent :** les applications classiques ressemblent à des **cours**. LingoScroll ressemble à un **réseau social**, là où les gens passent déjà leur temps.

## 📚 Références

- [NativeScript](https://nativescript.org)
- [NativeScript – Animations](https://docs.nativescript.org/guide/animations)
- [NativeScript – Gestures](https://docs.nativescript.org/guide/gestures)
- [Angular – Signals](https://angular.dev/guide/signals)
