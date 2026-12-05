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

## Guide d’utilisation en images

Utiliser un compte vendeur et un compte acheteur pour suivre le guide. Pour chaque étape, placer une capture PNG dans le dossier `images/` sous le nom indiqué. Photographier les formulaires remplis avec des données de démonstration et masquer les mots de passe et les codes.

### 01. Configurer le serveur

1. Ouvrir **Configurer le serveur** depuis Explorer en cas d’erreur, ou **Profil → Adresse du serveur** après connexion.
2. Saisir l’URL HTTPS de l’API terminée par `index.php`, puis toucher **Se connecter au serveur**.

**Capture** · L’adresse HTTPS saisie avant la connexion au serveur.

`01-serveur.png`

### 02. Créer un compte

1. Toucher **Profil → Créer un compte**. Saisir le nom affiché, la ville, le courriel et le mot de passe. Le téléphone est facultatif.
2. Toucher **Créer mon compte**. Explorer s’ouvre avec la nouvelle session.

**Capture** · Le formulaire rempli avec les coordonnées de démonstration et le mot de passe masqué, avant de créer le compte.

`02-inscription.png`

<img src="images/02-inscription.png" width="320" alt="Le formulaire rempli avec les coordonnées de démonstration et le mot de passe masqué, avant de créer le compte.">

### 03. Se connecter et se déconnecter

1. Depuis **Profil**, toucher **Se déconnecter**. Le catalogue reste accessible.
2. Toucher de nouveau **Profil**, saisir le courriel et le mot de passe, puis **Se connecter**. Vérifier le retour sur Explorer.

**Capture** · Le courriel saisi et le mot de passe masqué, juste avant de se connecter.

`03-connexion.png`

### 04. Modifier son profil

1. Dans **Profil**, modifier le nom affiché, la ville ou le téléphone. Pour retirer le numéro, vider le champ.
2. Toucher **Enregistrer**, quitter le profil puis y revenir pour vérifier les valeurs. Le courriel est affiché en lecture seule.

**Capture** · Les nouvelles valeurs du profil avant de toucher Enregistrer.

`04-profil.png`

### 05. Ajouter et organiser les photos

1. Avec le compte vendeur, toucher **Publier → Ajouter des photos** et choisir deux photos du même article.
2. Utiliser **↑** ou **↓** pour choisir la couverture. La première photo est celle du catalogue. Utiliser **×** pour retirer une photo.

**Capture** · Les photos dans leur ordre définitif avec la couverture en première position.

`05-photos.png`

### 06. Ajouter une vidéo facultative

1. Sur la même page, toucher **Ajouter une vidéo** et sélectionner un MP4 dans la limite indiquée.
2. Toucher **Lire la vidéo** pour contrôler le résultat. **Remplacer la vidéo** et **Retirer la vidéo** permettent de corriger la sélection.

**Capture** · La vidéo sélectionnée avec le bouton de lecture visible.

`06-video.png`

### 07. Reprendre un brouillon

1. Commencer une nouvelle annonce, ajouter une photo et saisir un titre à l’étape Détails.
2. Quitter le formulaire avant publication. Revenir dans **Publier** avec le même compte et le même téléphone, puis ouvrir les détails.

**Capture** · Le brouillon rouvert avec le titre déjà saisi.

`07-brouillon.png`

### 08. Remplir les détails de l’annonce

1. Toucher **Continuer vers les détails**. Saisir le titre, le prix, la ville et la description. Choisir la catégorie, l’état et le mode de remise.
2. Renseigner les champs propres à la catégorie, par exemple la taille pour **Vêtements**. Activer **Prix négociable** si nécessaire.

**Capture** · Les détails remplis, avec le titre, le prix et un champ de la catégorie visibles si possible.

`08-details.png`

### 09. Vérifier et publier

1. Toucher **Aperçu de l’annonce**. Vérifier la photo, le prix et la description. Pour corriger un champ, toucher **Revenir au formulaire**.
2. Toucher **Publier l’annonce**. La fiche de l’article s’ouvre.

**Capture** · L’aperçu de l’article avec son prix et le bouton de publication.

`09-apercu.png`

### 10. Modifier une annonce publiée

1. Dans **Profil → Mes annonces**, ouvrir l’article puis toucher **Modifier l’annonce**.
2. Conserver ou remplacer les médias, ouvrir les détails et modifier le prix. Toucher **Aperçu de l’annonce → Enregistrer les modifications**. Rouvrir la fiche pour vérifier le nouveau prix.

**Capture** · Le nouveau prix saisi dans le formulaire de modification.

`10-modification.png`

### 11. Rechercher et filtrer

1. Avec le compte acheteur, ouvrir **Explorer**, saisir un mot du titre et lancer la recherche. Toucher une catégorie pour limiter les résultats.
2. Ouvrir **Filtres**, saisir la ville ou le prix maximum et toucher **Appliquer**. **Effacer** réinitialise les critères. **Afficher la suite** charge les résultats suivants lorsqu’ils existent.

**Capture** · La recherche et les filtres remplis avant de toucher Appliquer.

`11-explorer.png`

### 12. Consulter un article

1. Toucher la photo d’un article dans Explorer. Faire glisser la photo ou toucher une miniature pour parcourir la galerie.
2. Lire le prix, l’état et la description. Si le vendeur a joint un MP4, toucher **Lire la vidéo**.

**Capture** · La fiche de l’article avec son prix et le bouton de contact.

`12-fiche.png`

### 13. Partager une annonce

1. Sur la fiche, toucher **Partager l’annonce**.
2. Choisir une application dans le menu Android pour transmettre le résumé, ou revenir à la fiche pour annuler.

**Capture** · Le menu de partage Android avec les contacts personnels masqués.

`13-partage.png`

### 14. Ajouter et retirer un favori

1. Toucher le cœur sur la fiche ou dans Explorer, puis ouvrir **Favoris**.
2. Vérifier que l’article apparaît. Toucher de nouveau le cœur pour le retirer. Pour la suite de la démonstration, le remettre en favori.

**Capture** · L’article enregistré dans Favoris avant son retrait.

`14-favoris.png`

### 15. Écrire au vendeur

1. Sur la fiche de l’article d’un autre compte, toucher **Écrire au vendeur**. Saisir une question ou choisir la suggestion, puis toucher **Envoyer**.
2. Avec le compte vendeur, ouvrir le fil et répondre. Les messages précédents sont accessibles lorsque le bouton correspondant apparaît.

**Capture** · La question saisie dans le champ de message avant de toucher Envoyer.

`15-conversation.png`

### 16. Retrouver une discussion

1. Ouvrir **Messages**. Repérer l’annonce, le nom de l’interlocuteur et le dernier message.
2. Toucher la ligne pour reprendre la conversation. Pour voir un compteur de messages non lus, faire envoyer un nouveau message pendant que le destinataire se trouve hors du fil.

**Capture** · La discussion dans la liste avec le dernier message reçu.

`16-messagerie.png`

### 17. Recevoir une notification Android

1. Sur deux téléphones connectés à la même API, utiliser deux comptes distincts. Configurer Firebase comme indiqué dans la partie installation et autoriser les notifications sur le téléphone destinataire.
2. Placer l’application du destinataire en arrière-plan. Envoyer un message depuis l’autre téléphone. Toucher la notification pour ouvrir la conversation.

**Capture** · La notification reçue avant son ouverture.

`17-notification.png`

### 18. Marquer un article comme vendu

1. Avec le compte vendeur, ouvrir **Profil → Mes annonces**, choisir l’article puis toucher **Marquer comme vendu → Confirmer**.
2. Vérifier la mention **Vendu** dans Mes annonces. L’acheteur qui avait sauvegardé l’article peut aussi voir cette mention dans ses favoris.

**Capture** · L’article portant la mention Vendu.

`18-vendu.png`

### 19. Supprimer une annonce

1. Dans **Profil → Mes annonces**, ouvrir une annonce de démonstration, puis toucher **Supprimer l’annonce**.
2. Observer la boîte de dialogue avant de toucher **Confirmer**. Vérifier ensuite que l’annonce a disparu de Mes annonces.

**Capture** · La demande de confirmation avant la suppression.

`19-suppression.png`

### 20. Réinitialiser un mot de passe

1. Lorsque le service de courriel est configuré, se déconnecter puis ouvrir **Profil → Mot de passe oublié ?**. Saisir le courriel du compte et demander un code.
2. Saisir le code reçu et le nouveau mot de passe, enregistrer puis se connecter avec ce mot de passe.

**Capture** · Le formulaire de réinitialisation rempli, avec le code et le nouveau mot de passe entièrement masqués.

`20-reinitialisation.png`

## ✨ Interactions

Dans la fiche d’un article, un glissement horizontal change la photo affichée. Pendant la création d’une annonce, le vendeur peut déplacer les photos pour choisir la couverture. Le formulaire enregistre le brouillon d’une nouvelle annonce sur le téléphone, ce qui permet de revenir le compléter.

## 🎬 Photos et vidéo

Par défaut, une annonce contient **1 à 3 photos** de **2 Mio maximum chacune** et peut inclure **1 vidéo MP4 de 8 Mio maximum**. La première photo sert de couverture dans Explorer. Les médias sont conservés dans des fichiers sur le serveur. MySQL enregistre leurs références.

Pour autoriser cinq photos, modifier `max_photos` dans `server/config/marketplace.php`. Le formulaire récupère la nouvelle limite à sa prochaine ouverture. Le même fichier contient les catégories, les états des articles et la taille maximale des vidéos.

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
