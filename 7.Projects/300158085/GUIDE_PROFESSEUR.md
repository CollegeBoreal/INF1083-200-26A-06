# SankoTalent — guide pour tester le projet

**Kevin Mayele · 300158085 · INF1083 · Collège Boréal (Toronto)**

Ce guide permet d'installer et de tester l'application en une quinzaine de minutes. Deux modes :

- **Mode A, sans serveur** : rien à configurer. Accueil, talents, formations, profil, langues, thèmes et animations fonctionnent.
- **Mode B, avec le serveur de test** : on se connecte avec un compte de démonstration et on découvre Mon espace. Le serveur de test est séparé de la production et ne contient que des données fictives.

## 1. Prérequis

| Outil | Version utilisée | Vérifier |
|---|---|---|
| macOS avec Xcode | Xcode 27.2, simulateur iPhone 18 Pro | `xcodebuild -version` |
| Node.js | 24 | `node -v` |
| NativeScript CLI | 9.1 | `ns --version` (sinon `npm install -g nativescript`) |

## 2. Mode A — sans serveur

```bash
cd 7.Projects/300158085/sankotalent
npm install
ns run ios
```

Un avertissement jaune indique que l'application est compilée sans serveur : c'est normal. Le simulateur s'ouvre sur l'écran d'ouverture.

## 3. Mode B — avec le serveur de test

Dans le même terminal :

```bash
cd 7.Projects/300158085/sankotalent
export SANKOTALENT_URL='https://lihqvmvruoraimahhzhi.supabase.co'
export SANKOTALENT_PUBLIC_KEY='sb_publishable_k-uLK0qKxd4L_RzkTWT8XQ_H_FBFhkJ'
ns run ios
```

Le terminal affiche « Application compilée pour le projet lihqvmvruoraimahhzhi (PAS la production) ». La clé ci-dessus est une clé publique, faite pour être dans une application.

**Comptes de démonstration**, tous fictifs. Le mot de passe commun est donné avec la remise du travail, pas dans ce dépôt public.

| Profil | Courriel |
|---|---|
| Professionnel | `christelle.mbuyi@demo.sankotalent.test` |
| Apprenant | `emmanuel.kasongo@demo.sankotalent.test` |
| Entreprise vérifiée | `sylvie.mukendi@demo.sankotalent.test` |
| Entreprise en attente | `didier.lumbala@demo.sankotalent.test` |

On peut aussi créer son propre compte depuis l'onglet Mon profil.

## 4. Tests à faire

| N° | Mode | Action | Résultat attendu |
|---|---|---|---|
| 1 | A | Lancer l'application | Écran d'ouverture animé (S et okapi), puis l'Accueil |
| 2 | A | Toucher une catégorie à l'Accueil | Liste des talents filtrée sur ce domaine |
| 3 | A | Ouvrir une fiche de talent | Fiche complète ; « Voir sur la carte » ouvre Plans |
| 4 | A | Onglet Formations : filtrer, ouvrir une formation | Fiche détaillée avec programme |
| 5 | A | Mon profil : photo (galerie) et position | Photo affichée, ville détectée |
| 6 | A | Changer la langue (bouton FR / EN) | Tous les textes changent |
| 7 | A | Simulateur en apparence sombre (Cmd+Shift+A) | Thème sombre appliqué |
| 8 | B | Se connecter avec le compte professionnel | Mon espace s'ouvre avec les fonctions du profil |
| 9 | B | Se connecter avec le compte entreprise vérifiée | Espace entreprise avec offres et candidats |
| 10 | B | Créer un compte entreprise | Le nom de l'entreprise est demandé ; compte en attente de vérification |

Pour la position à Kinshasa : `xcrun simctl location booted set 4.3217,15.3126`.

## 5. Tests automatiques

```bash
cd 7.Projects/300158085/sankotalent
node --test tests/parcours-precandidat.test.cjs
```

Résultat attendu : `# pass 11`, `# fail 0`.

## 6. Où regarder dans le code

| Critère du cours | Fichiers |
|---|---|
| Navigation à onglets (template) | `src/app/app.component.html`, `src/app/app-routing.module.ts` |
| Pages | `src/app/browse` (Accueil), `src/app/home` (Talents), `src/app/formations`, `src/app/search` (Mon profil) |
| Plugins caméra, galerie, position, courriel | `src/app/search/search.component.ts`, `src/app/shared/courriel.ts`, `src/app/shared/carte.ts` |
| Animations | `src/app/shared/animations.ts` |
| Bilinguisme | `src/app/shared/langue.service.ts` |
| Design et thèmes | `src/_app-common.scss` |

## 7. En cas de problème

| Symptôme | Solution |
|---|---|
| Erreur après une mise à jour | `ns clean`, puis `npm install` et `ns run ios` |
| « Comptes indisponibles » | Normal en mode A ; en mode B, refaire les deux `export` dans le même terminal |
| L'icône ne change pas | Supprimer l'application du simulateur, puis relancer |

Contact : Kevin Mayele — kevinmayele@gmail.com
