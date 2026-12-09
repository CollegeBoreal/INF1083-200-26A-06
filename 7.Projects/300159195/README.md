# 🛍️ MarchéLocal

**Étudiant** · 300159195  
**Cours** · INF1083 — Développement d’applications mobiles  
**Projet** · Application Android développée avec NativeScript et Angular

## 📝 Résumé du projet

MarchéLocal permet d’acheter et de vendre des articles près de chez soi. Un visiteur peut explorer les annonces et filtrer les résultats par catégorie, ville ou prix. Avec un compte, il peut publier un article, sauvegarder ses favoris et écrire au vendeur.

Par exemple, un acheteur qui cherche un vélo à moins de 150 $ peut choisir la catégorie **Sports**, fixer son budget, ouvrir une annonce et demander au vendeur si le vélo est encore disponible. Leur conversation reste liée à cette annonce.

## 🏷️ Nom de l’application

**MarchéLocal** apparaît en haut de l’écran d’accueil. Le mot « Local » rappelle que la ville de l’article aide l’acheteur à choisir où faire la transaction. L’identifiant Android du projet est `ca.marchelocal.app`.

## 🎨 Design

L’accueil présente les articles sur deux colonnes. Chaque carte montre la photo de couverture, le prix, le titre et la ville. Le cœur, placé sur la photo, permet de sauvegarder l’article sans quitter les résultats. Le fond clair met les photos en valeur. Le bleu cobalt signale les actions principales, comme publier une annonce ou écrire au vendeur.

## 📱 Pages de l’application

| Onglet | Ce qu’on peut y faire |
|---|---|
| **1. Explorer** | Rechercher un article, sélectionner une catégorie et appliquer les filtres de ville et de prix. C’est aussi la page qui s’ouvre après la connexion. |
| **2. Favoris** | Retrouver les annonces sauvegardées dans son compte. Un deuxième appui sur le cœur retire l’article des favoris. |
| **3. Publier** | Ajouter les photos et la vidéo facultative, remplir les détails, puis vérifier l’aperçu avant de publier. Les champs changent selon la catégorie. Pour un véhicule, on peut préciser l’année et le kilométrage. |
| **4. Messages** | Voir les conversations et les messages non lus. Chaque discussion indique l’article concerné et le nom de l’interlocuteur. |
| **5. Profil** | Consulter son courriel, modifier son nom, sa ville et son téléphone facultatif. **Mes annonces** permet de modifier un article, de le marquer comme vendu ou de le retirer. |

Toucher une annonce ouvre sa **fiche détaillée**. L’acheteur peut faire défiler les photos, lire la description, regarder la vidéo et toucher **Écrire au vendeur**. Le numéro de téléphone enregistré dans le profil reste privé.

## 📸 Parcours de l’application

Les captures suivantes montrent le parcours sur Android. Les annonces et les comptes affichés servent à la démonstration. Les éléments importants sont indiqués dans les légendes ; les flèches entre les captures montrent le résultat de chaque action.

### 1. Créer un compte et se connecter

Depuis **Profil**, ouvrir **Créer un compte**, remplir le nom affiché, la ville, le courriel et le mot de passe, puis toucher **Créer mon compte**. Le téléphone est facultatif. Pour revenir plus tard, ouvrir **Profil**, saisir le courriel et le mot de passe, puis toucher **Se connecter**.

| Créer un compte | Connexion |
|:---:|:---:|
| <img src="images/01-inscription.webp" width="250" alt="Formulaire de création de compte MarchéLocal"> | <img src="images/02-connexion.webp" width="250" alt="Écran de connexion MarchéLocal"> |

Le profil permet ensuite de modifier le nom, la ville et le téléphone avec **Enregistrer**, d’ouvrir **Mes annonces** et de se déconnecter. Le courriel du compte est affiché en lecture seule.

### 2. Explorer les annonces

**Explorer** est l’écran principal après la connexion. La barre de recherche, les catégories et **Filtres** aident à trouver un article. Chaque carte affiche la photo principale, le prix, le titre et la ville. Toucher une carte ouvre sa fiche.

<p align="center"><img src="images/03-explorer.webp" width="310" alt="Recherche d’une maison dans Explorer"></p>

**Exemple :** saisir **Maison** dans la recherche ➜ l’annonce de maison apparaît dans les résultats. Les filtres permettent aussi de limiter les résultats selon la ville et le prix.

### 3. Publier : photos et vidéo

Toucher **Publier** dans la barre du bas. À l’étape **1/3**, ajouter les photos ; la première devient la couverture. Les boutons **↑**, **↓** et **×** servent à réordonner ou retirer une photo. On peut ajouter une vidéo MP4 facultative, puis la lire, la remplacer ou la retirer avant de continuer. Les limites affichées par l’application dépendent de la configuration du serveur.

| Au départ | Après sélection |
|:---:|:---:|
| <img src="images/04-medias-vides.webp" width="250" alt="Formulaire de publication sans média"> | <img src="images/05-medias-selectionnes.webp" width="250" alt="Trois photos et une vidéo sélectionnées"> |

**0/8 photos → 3/8 photos**, avec le lien **Lire la vidéo** : la sélection est visible avant publication.

### 4. Renseigner les détails et publier

À l’étape **2/3**, saisir le titre, choisir la catégorie et l’état, définir le prix, la ville et le mode de remise, puis rédiger une description. Activer **Prix négociable** si souhaité. Toucher **Aperçu de l’annonce** pour vérifier l’étape **3/3**, puis publier. La fiche publiée présente la galerie, la vidéo et les informations de l’article.

| Détails de l’annonce | Suite du formulaire | Annonce publiée |
|:---:|:---:|:---:|
| <img src="images/06-details.webp" width="205" alt="Titre, catégorie, état, prix et ville"> | <img src="images/07-details-suite.webp" width="205" alt="Description et aperçu de l’annonce"> | <img src="images/08-annonce-publiee.webp" width="205" alt="Fiche d’un vélo électrique publié"> |

**Remarque :** l’aperçu est une étape de contrôle avant publication ; la dernière capture montre la fiche après enregistrement.

### 5. Modifier une annonce

Dans **Profil → Mes annonces**, ouvrir son annonce et toucher **Modifier l’annonce**. Corriger ses médias, son prix, sa description ou les autres champs, puis enregistrer depuis l’aperçu. Ici, le prix d’une maison a été modifié et la nouvelle valeur apparaît dans sa fiche.

| Formulaire de modification | ➜ Résultat sur la fiche |
|:---:|:---:|
| <img src="images/10-modifier.webp" width="255" alt="Prix de la maison saisi dans le formulaire Modifier"> | <img src="images/12-prix-modifie.webp" width="255" alt="Prix actualisé à 1 000 000 dollars dans la fiche"> |

### 6. Ajouter une annonce aux favoris

Dans **Explorer** ou sur la fiche, toucher le **cœur**. Le cœur rose indique que l’annonce est enregistrée. L’onglet **Favoris** sert à retrouver les annonces sauvegardées ; toucher une deuxième fois le cœur les retire.

| Avant : cœur vide | ➜ Après : cœur rose |
|:---:|:---:|
| <img src="images/13-coeur-avant.webp" width="255" alt="Annonce de maison avec cœur vide"> | <img src="images/14-coeur-apres.webp" width="255" alt="Annonce de maison avec cœur rose"> |

### 7. Échanger avec le vendeur

Depuis la fiche d’un article appartenant à un autre compte, toucher **Écrire au vendeur**, saisir le message et l’envoyer. Le vendeur retrouve la conversation dans **Messages**, répond et peut revenir au même fil plus tard. La conversation reste associée à l’annonce.

| Liste des discussions | ➜ Conversation sur l’annonce Maison |
|:---:|:---:|
| <img src="images/15-messagerie.webp" width="255" alt="Conversations dans la messagerie"> | <img src="images/16-conversation.webp" width="255" alt="Échange de messages à propos de la maison"> |

### 8. Gérer une annonce vendue

Sur sa propre fiche, le vendeur peut choisir **Modifier l’annonce**, **Marquer comme vendu**, **Supprimer l’annonce** ou **Partager l’annonce**. Après confirmation de la vente, l’annonce porte la mention **Vendu** dans **Mes annonces**.

| Actions du vendeur | ➜ Statut vendu |
|:---:|:---:|
| <img src="images/09-annonce-actions.webp" width="255" alt="Boutons modifier, marquer comme vendu, supprimer et partager"> | <img src="images/17-vendu.webp" width="255" alt="Annonce marquée Vendu dans Mes annonces"> |

> La suppression demande une confirmation avant de retirer une annonce. Les notifications Android et la réinitialisation du mot de passe exigent respectivement la configuration de Firebase et du service de courriel sur le serveur.

## ✨ Interactions

Dans la fiche d’un article, un glissement horizontal change la photo affichée. Pendant la création d’une annonce, le vendeur peut déplacer les photos pour choisir la couverture. Le formulaire enregistre le brouillon d’une nouvelle annonce sur le téléphone, ce qui permet de revenir le compléter.

## 🎬 Photos et vidéo

Dans la configuration montrée ici, une annonce contient **1 à 8 photos** de **2 Mio maximum chacune** et peut inclure **1 vidéo MP4 de 8 Mio maximum**. La première photo sert de couverture dans Explorer. Les médias sont conservés dans des fichiers sur le serveur. MySQL enregistre leurs références.

Pour modifier la limite des photos, changer `max_photos` dans `server/config/marketplace.php`. Le formulaire récupère la nouvelle limite à sa prochaine ouverture. Le même fichier contient les catégories, les états des articles et la taille maximale des vidéos.

## 🧩 Template utilisé

Le projet est parti du patron **`@nativescript/template-blank-ng`**. La navigation à cinq onglets et les écrans de MarchéLocal ont été construits dans le composant Angular `MarketComponent`.

## 🔌 Plugins et modules utilisés

| Élément | Utilisation |
|---|---|
| `@nativescript/imagepicker` | Choisir les photos dans la galerie du téléphone. |
| Sélecteur de documents Android et `VideoView` | Sélectionner un MP4 et lire la vidéo depuis la fiche de l’annonce. |
| `Http` de NativeScript | Envoyer les requêtes à l’API PHP. |
| `ApplicationSettings` | Mémoriser l’adresse du serveur et les données du brouillon sur l’appareil. |
| Firebase Cloud Messaging | Recevoir une notification Android pour un nouveau message lorsque Firebase est configuré. |

## 🛠️ Technologies

Le client utilise **NativeScript 9, Angular 22 et TypeScript**. L’API fonctionne avec **PHP 8.2 ou supérieur** et **MySQL 8**. La base comprend cinq tables qui représentent les utilisateurs, les annonces, leurs photos, les favoris et les messages.

## 🌐 API et communication avec le serveur

| Opération | Rôle |
|---|---|
| `GET index.php?op=options` | Charger les catégories et les règles de publication. |
| `GET index.php?op=explore` | Obtenir les annonces disponibles selon les filtres. |
| `POST index.php?op=login` | Connecter l’utilisateur et obtenir son jeton de session. |
| `POST index.php?op=publish` | Créer ou modifier une annonce. |
| `POST index.php?op=send` | Envoyer un message dans une conversation. |

Les appels utilisent `async/await`. Lorsqu’un membre publie une annonce, le client envoie les champs et les médias à PHP. Le serveur vérifie le jeton, valide les données et enregistre l’annonce avant de renvoyer sa fiche. Les identifiants MySQL restent sur le serveur.

## 🗂️ Structure du code

| Chemin | Rôle |
|---|---|
| `b300159195/src/main.ts` | Démarrage de l’application Angular. |
| `b300159195/src/app/market.component.html` et `.ts` | Écrans, navigation, recherche et messagerie. |
| `b300159195/src/app.css` | Couleurs, boutons, cartes et mise en page. |
| `b300159195/src/app/api.ts` | Adresse du serveur, requêtes HTTP et gestion de la session. |
| `b300159195/src/app/editor.ts` | Brouillon, photos et validation de l’annonce. |
| `b300159195/src/app/video.ts` | Sélection et lecture des vidéos sur Android. |
| `server/public/index.php` | Point d’entrée de l’API déployée sur le VPS. |
| `database/database.sql` | Création des tables pour une installation neuve. |

## 🗄️ Installation sur un VPS neuf

1. Dans phpMyAdmin, créer une **base vide** nommée `marchelocal` avec le jeu de caractères `utf8mb4`. Sélectionner cette base, ouvrir **Importer** et choisir `database/database.sql`. Cet import crée les cinq tables, avec le téléphone et la vidéo.
2. Créer un utilisateur MySQL pour l’API et lui accorder SELECT, INSERT, UPDATE et DELETE sur cette base. Copier `server/config/local.example.php` vers `server/config/local.php`, puis renseigner le DSN, le nom d’utilisateur et le mot de passe.
3. Déployer le dossier `server/` sur le VPS. Configurer le site HTTPS avec `server/public/` comme racine Web et transmettre l’en-tête Authorization à PHP. Accorder à PHP le droit d’écrire dans `server/storage/photos/` et `server/storage/videos/`.
4. Utiliser PHP 8.2 ou supérieur avec PDO MySQL, mbstring, GD (JPEG), fileinfo, ctype, cURL et OpenSSL. Pour les limites de médias par défaut, régler `post_max_size=32M` et `memory_limit=192M`. Si un proxy précède PHP, y autoriser des requêtes de 32 Mio. Recharger les services concernés.
5. Ouvrir l’URL HTTPS de votre `index.php` en ajoutant `?op=options`, puis `?op=explore`. Le premier appel affiche les paramètres. Le second doit renvoyer `{"ok":true,"data":{"items":[],"more":false}}` pour une base neuve.
6. Pour activer les notifications Android, enregistrer `ca.marchelocal.app` dans Firebase, activer Firebase Cloud Messaging HTTP v1, placer `google-services.json` dans `b300159195/App_Resources/Android/` avant la compilation et renseigner `firebase_credentials` avec le chemin privé de la clé serveur autorisée. Pour la récupération du mot de passe, configurer le transport de courriel PHP et `mail_from`.

## ▶️ Lancer le projet sur un téléphone

Dans `b300159195/src/app/api.ts`, remplacer l’adresse par défaut par l’URL HTTPS du VPS qui se termine par `index.php`.

1. Installer Node.js 24 (24.15 ou supérieur dans la série 24), le JDK 21 et le SDK Android 36.
2. Activer le **débogage USB** sur le téléphone, le connecter au PC et accepter l’autorisation affichée sur le téléphone.
3. Ouvrir le dossier `b300159195` dans VS Code, puis exécuter ces commandes dans son terminal.

```powershell
npm ci
npm run typecheck
adb devices
npm run android
```

4. Au premier lancement, si la connexion échoue, toucher **Configurer le serveur**. Saisir l’adresse HTTPS de l’API qui se termine par `index.php`. Après connexion, ce réglage est accessible dans **Profil → Adresse du serveur**.

## 🧯 Difficultés rencontrées et solutions

| Problème observé | Vérification ou solution |
|---|---|
| Import `@nativescript/core` souligné en rouge dans VS Code | Ouvrir le dossier contenant `package.json`, installer les dépendances avec `npm ci`, puis vérifier avec `npm run typecheck`. |
| Erreur de syntaxe dans `index.php` sous WampServer | Sélectionner PHP 8.2 ou supérieur pour Apache et redémarrer les services. |
| Les options se chargent, mais Explorer renvoie une erreur serveur | Consulter le journal PHP. L’opération `options` lit la configuration, tandis que `explore` interroge aussi MySQL. |
| Le profil s’ouvrait après la connexion | La navigation revient désormais à Explorer et recharge le catalogue. |

## 📁 Fichiers à garder hors du dépôt

Les dossiers générés `b300159195/node_modules/` et `b300159195/platforms/` peuvent être recréés. Conserver également hors du dépôt les identifiants MySQL de `server/config/local.php`, la clé privée du compte de service Firebase et les médias téléversés par les utilisateurs.
