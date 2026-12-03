
<div align="center">

# ⵣ Azul Voice

### Application mobile de traduction et de découverte de la langue kabyle

![NativeScript](https://img.shields.io/badge/NativeScript-Mobile-blue)
![Angular](https://img.shields.io/badge/Angular-Framework-red)
![TypeScript](https://img.shields.io/badge/TypeScript-Language-blue)
![Android](https://img.shields.io/badge/Android-Application-green)

**Azul fell-awen ! — Bonjour à tous !**

</div>

---

## 👨‍🎓 Informations sur le projet

| Information | Description |
|---|---|
| **Étudiant** | Gaya Mahroug |
| **Matricule** | 300157423 |
| **Établissement** | Collège Boréal |
| **Cours** | INF1083 – Développement d'applications |
| **Projet** | 7.Projects |
| **Application** | Azul Voice |
| **Plateforme** | Android |

---

## 📝 1. Présentation du projet

**Azul Voice** est une application mobile qui permet de découvrir la langue et la culture kabyles.

Elle permet de traduire des mots français et anglais vers le kabyle en utilisant un dictionnaire local. Les résultats sont affichés en alphabet latin et en tifinagh.

Le nom **Azul Voice** est inspiré du mot « Azul », qui signifie « Bonjour ».

L'application utilise une interface simple, avec des couleurs vertes et jaunes et le symbole amazigh **ⵣ**.

---

## 🎯 2. Objectifs du projet

Les principaux objectifs de cette application sont :

- Faciliter l'apprentissage du vocabulaire kabyle.
- Traduire des mots français et anglais vers le kabyle.
- Découvrir l'écriture tifinagh.
- Valoriser la langue et la culture amazighes.
- Mettre en pratique les connaissances acquises en NativeScript et Angular.
- Créer une application mobile simple et facile à utiliser.

---

## ⚙️ 3. Fonctionnalités

| Fonctionnalité | État |
|---|---|
| Navigation entre trois pages | ✅ Fonctionnelle |
| Traduction du français vers le kabyle | ✅ Fonctionnelle |
| Traduction de l'anglais vers le kabyle | ✅ Fonctionnelle |
| Affichage en alphabet latin | ✅ Fonctionnelle |
| Affichage en tifinagh | ✅ Fonctionnelle |
| Dictionnaire local | ✅ Fonctionnelle |
| Recherche de vocabulaire | ✅ Fonctionnelle |
| Réinitialisation des champs | ✅ Fonctionnelle |
| Reconnaissance vocale | 🔜 Amélioration future |
| Prononciation audio | 🔜 Amélioration future |

---

## 🛠️ 4. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| NativeScript | Développement de l'application mobile |
| Angular | Organisation des composants et navigation |
| TypeScript | Logique de traduction et de recherche |
| HTML | Création des interfaces |
| CSS | Personnalisation du design |
| Android Emulator | Exécution et test de l'application |
| GitHub | Gestion et partage du projet |

### Patrons et composants utilisés

| Composant | Rôle |
|---|---|
| `TabView` | Navigation entre les trois pages |
| `StackLayout` | Organisation verticale des éléments |
| `GridLayout` | Organisation des éléments en grille |
| `ScrollView` | Défilement du contenu |
| `TextField` | Saisie des mots |
| `Button` | Exécution des actions |
| `Label` | Affichage des textes et des résultats |

### Modules utilisés

- `@nativescript/core`
- `@nativescript/angular`
- `@nativescript/theme`

L'application utilise un dictionnaire local. Aucune API externe n'est nécessaire pour effectuer les traductions.

---

## 📱 5. Présentation des interfaces

### 🏠 5.1. Page Accueil

La page d'accueil présente l'application Azul Voice, la langue kabyle et les principales fonctionnalités disponibles.

Elle permet à l'utilisateur de découvrir l'objectif de l'application avant de commencer la traduction.

**Éléments principaux :**

- Nom de l'application.
- Symbole amazigh ⵣ.
- Présentation de la langue kabyle.
- Interface aux couleurs vertes et jaunes.
- Navigation vers les autres pages.

---

### 🌐 5.2. Page Traduction

Cette page permet à l'utilisateur de saisir un mot en français ou en anglais et d'obtenir sa traduction en kabyle.

**Étapes d'utilisation :**

1. Saisir un mot dans le champ de texte.
2. Cliquer sur le bouton **TRADUIRE**.
3. Consulter le résultat en alphabet latin et en tifinagh.
4. Cliquer sur **EFFACER** pour recommencer.

#### Exemple de traduction testé

| Mot français | Traduction kabyle |
|---|---|
| Chien | Aqjun |

<div align="center">

<img width="850" alt="Interface de traduction Azul Voice" src="https://github.com/user-attachments/assets/62c2cf55-bd77-4aac-bd1d-8a668d18efea" />

*Figure 1 – Test de traduction du mot chien vers le kabyle.*

</div>

---

### 📚 5.3. Page Dictionnaire

Cette page permet de consulter les mots disponibles dans le dictionnaire local.

Un champ de recherche permet de filtrer le vocabulaire et de retrouver rapidement un mot.

**Fonctionnalités :**

- Consultation du vocabulaire kabyle.
- Recherche de mots.
- Affichage des traductions.
- Apprentissage de nouveaux mots.

---

## 💻 6. Réalisation technique

### 6.1. Création de l'interface

Le fichier `browse.component.html` contient les différents éléments de l'interface du traducteur :

- Le champ de saisie.
- Le bouton TRADUIRE.
- Le bouton EFFACER.
- Les zones d'affichage des résultats.

<div align="center">

<img width="850" alt="Code HTML de la page traduction" src="https://github.com/user-attachments/assets/bf0b75d1-78ab-4943-a40a-3a0e0db7f03c" />

*Figure 2 – Développement de l'interface avec NativeScript et HTML.*

</div>

---

### 6.2. Logique de traduction

Le fichier `browse.component.ts` contient le dictionnaire local et les méthodes nécessaires au fonctionnement du traducteur.

| Méthode | Description |
|---|---|
| `traduire()` | Recherche le mot saisi dans le dictionnaire |
| `effacer()` | Réinitialise les champs et les résultats |

La méthode de traduction normalise le texte saisi avant de rechercher le mot dans le dictionnaire local.

<div align="center">

<img width="850" alt="Code TypeScript du traducteur" src="https://github.com/user-attachments/assets/99429619-81c8-49ff-ba8d-64aa4ad1f81f" />

*Figure 3 – Dictionnaire local et logique de traduction en TypeScript.*

</div>

---

## 🔄 7. Fonctionnement de l'application

```mermaid
flowchart TD
    A[Ouverture de Azul Voice] --> B[Page Traduction]
    B --> C[Saisie d'un mot]
    C --> D[Clic sur TRADUIRE]
    D --> E[Recherche dans le dictionnaire local]
    E --> F{Mot disponible ?}
    F -->|Oui| G[Affichage de la traduction]
    F -->|Non| H[Mot non trouvé]
    G --> I[Nouvelle traduction]
    H --> I
    I --> C
```

Ce schéma représente les principales étapes du fonctionnement du traducteur.

---

## 🚀 8. Installation et exécution

### Prérequis

- Node.js
- NativeScript CLI
- Android Studio
- Émulateur Android
- Visual Studio Code

### Installation des dépendances

Depuis le dossier du projet `AzulVoice`, exécuter :

```bash
npm install
```

### Lancement de l'application

```bash
ns run android
```

L'application peut ensuite être utilisée sur un émulateur Android.

---

## 🎨 9. Design de l'application

Le design est inspiré de la culture amazighe.

| Élément | Description |
|---|---|
| 🟢 Vert | Couleur principale |
| 🟡 Jaune | Couleur secondaire |
| ⵣ | Symbole amazigh |
| Navigation | Trois onglets |
| Interface | Simple et accessible |

L'objectif est de proposer une application agréable, claire et facile à utiliser.

---

## 🔮 10. Améliorations futures

- [ ] Ajouter la reconnaissance vocale en français.
- [ ] Ajouter la reconnaissance vocale en anglais.
- [ ] Ajouter des enregistrements audio en kabyle.
- [ ] Enrichir le dictionnaire local.
- [ ] Ajouter un historique des traductions.
- [ ] Ajouter une liste de mots favoris.
- [ ] Améliorer davantage le design.

---

## 🎓 11. Conclusion

Ce projet m'a permis de mettre en pratique les connaissances acquises pendant le cours INF1083.

J'ai appris à créer une application mobile avec NativeScript et Angular, à organiser plusieurs pages, à utiliser un dictionnaire local et à développer une fonction de traduction.

J'ai également appris à personnaliser une interface graphique et à tester mon application sur un émulateur Android.

Azul Voice représente pour moi une occasion de combiner mes connaissances en informatique avec la découverte et la valorisation de la langue kabyle.

---

<div align="center">

## ⵣ Azul Voice ⵣ

**Développé par Gaya Mahroug**

**300157423 — Collège Boréal**

INF1083 – Développement d'applications

**2026**

</div>
