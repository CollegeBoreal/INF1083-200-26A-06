# Expliquer SecondMain à l’oral

Ce guide concerne la variante Android Supabase. « Android » signifie que le parcours indiqué a été observé sur l’émulateur. « API » signifie que les requêtes ont été exécutées directement contre Supabase. Les observations viennent du [rapport des tests](VALIDATION-REMISE.md) et les noms des politiques du [catalogue RLS](CATALOGUE-SUPABASE-DEMO.md).

## 1. Inscription

- **Utilité.** L’inscription crée un espace personnel. Le profil permet ensuite d’associer à la bonne personne ses annonces, ses favoris et ses autres données.
- **À l’écran.** Depuis Connexion, toucher **Créer un compte**, renseigner nom, prénom, courriel, mot de passe et confirmation, puis toucher **Créer mon compte**. Choisir au moins douze caractères.
- **Technique.** `src/app/auth/register.component.ts` appelle `src/app/auth/auth.service.ts` et `src/app/remote/supabase-auth.backend.ts`. Supabase Auth gère l’identité. Le déclencheur de `supabase/proposed/202612020002_signup_profile.sql` initialise `public.users`. La politique `secondmain_profile_owner_read` protège la lecture du profil personnel.
- **État et limite.** Vérifié sur Android avec un compte fictif. La confirmation de la propriété du courriel et la récupération réelle par courriel sont hors démonstration.
- **Question.** Où est géré le mot de passe ? **Réponse.** Supabase Auth vérifie les identifiants. L’application conserve une session plutôt que le mot de passe.

## 2. Connexion et déconnexion

- **Utilité.** La connexion ouvre l’espace du compte choisi. Se déconnecter permet de revenir au formulaire et de changer de compte.
- **À l’écran.** Dans **Connexion**, saisir courriel et mot de passe puis **Se connecter**. Pour quitter le compte, toucher **Profil**, faire défiler jusqu’à **Mon compte**, puis toucher **Se déconnecter**. Le formulaire de connexion revient.
- **Technique.** `src/app/auth/login.component.ts` et `src/app/auth/account.component.ts` passent par `src/app/auth/auth.service.ts`. L’adaptateur `src/app/remote/supabase-auth.backend.ts` utilise Auth pour ouvrir ou terminer une session. `src/app/auth/session.component.html` décide quel écran présenter.
- **État et limite.** Connexion et déconnexion vérifiées sur Android dans le rapport de validation. Le bouton se trouve en bas de l’écran Mon compte.
- **Question.** Pourquoi la connexion ne figure-t-elle pas dans les cinq onglets ? **Réponse.** Elle précède l’espace privé. Les onglets apparaissent quand un compte est ouvert.

## 3. Restauration de session

- **Utilité.** L’application retrouve le compte après une fermeture normale ou un arrêt du processus. L’utilisateur peut reprendre sans ressaisir ses identifiants tant que sa session reste récupérable.
- **À l’écran.** Être connecté, fermer l’application sans toucher **Se déconnecter**, puis ouvrir SecondMain. L’Accueil doit revenir si la session est restaurée.
- **Technique.** `src/app/remote/api.service.ts` protège la session avec Android Keystore et peut renouveler le jeton. `src/app/remote/supabase-auth.backend.ts` restaure la session Supabase.
- **État et limite.** Restauration vérifiée sur Android dans les essais précédents. Une session expirée qui ne peut pas être renouvelée peut nécessiter une reconnexion.
- **Question.** Que change la déconnexion ? **Réponse.** Elle retire la session locale, alors que fermer l’application la conserve.

## 4. Accueil

- **Utilité.** L’Accueil présente le projet et les nouveautés. Il donne accès au marché, aux favoris et à la boîte de réception.
- **À l’écran.** Toucher **Accueil**, parcourir les catégories et les articles récents. Toucher une carte pour ouvrir sa fiche ou l’icône de bulle pour les messages.
- **Technique.** `src/app/pages/home/home.component.html`, `src/app/pages/home/home.state.ts` et `src/app/second-main.component.html` présentent les données chargées par `src/app/remote/remote-store.service.ts`. `categories` et `listings` alimentent ces vues. `listings_read` filtre la lecture des annonces.
- **État et limite.** Affichage vérifié sur Android. Le mode hébergé dépend d’Internet.
- **Question.** D’où viennent les nouveautés ? **Réponse.** Le client lit le catalogue Supabase puis en présente les annonces récentes.

## 5. Recherche et catégories

- **Utilité.** La recherche réduit la liste aux articles pertinents. Les catégories sont utiles quand on cherche un type d’objet sans connaître son nom.
- **À l’écran.** Depuis l’Accueil, saisir une recherche ou toucher une catégorie. Dans **Marché**, ajuster ensuite les filtres ou les réinitialiser.
- **Technique.** `src/app/pages/home/home.state.ts` transmet la sélection à `src/app/pages/marketplace/marketplace.state.ts`. Le filtrage utilise les annonces et catégories déjà chargées par `src/app/remote/remote-store.service.ts`, sous les règles de lecture du catalogue.
- **État et limite.** Présent. Toutes les combinaisons de recherche et de catégories ne sont pas vérifiées pour ce lot de démo.
- **Question.** La recherche interroge-t-elle toute la base à chaque lettre ? **Réponse.** Elle filtre le catalogue chargé par le client.

## 6. Marché

- **Utilité.** Le marché montre les articles à vendre ou à échanger. Le prix, l’état et la ville facilitent la comparaison.
- **À l’écran.** Toucher **Marché**, puis **Tous**, **Vente** ou **Échange**. Ouvrir **Filtres** et choisir les critères utiles. Utiliser le tri à droite du nombre d’articles.
- **Technique.** `src/app/pages/marketplace/marketplace.component.html` et `src/app/pages/marketplace/marketplace.state.ts` affichent et filtrent `listings`. `src/app/remote/remote-store.service.ts` lit aussi leurs métadonnées dans `photos`. Les photos sont téléchargées du compartiment privé `secondmain-photos`.
- **État et limite.** Catalogue et photos vérifiés sur Android. Les filtres s’appliquent à l’ensemble chargé dans l’application.
- **Question.** Une annonce retirée reste-t-elle visible ? **Réponse.** Le masquage fixe une date de retrait et la politique de lecture la filtre.

## 7. Publier une annonce avec photo

- **Utilité.** Le vendeur montre l’objet et indique ses conditions. La prévisualisation permet de vérifier la fiche avant publication.
- **À l’écran.** **Marché → + Publier un article → Ajouter des photos**. Choisir la caméra ou la galerie. Remplir le titre, la description, la catégorie, l’état et la ville, puis choisir le type de transaction et indiquer le prix pour une vente. Toucher **Prévisualiser mon annonce**, puis **Publier mon annonce**.
- **Technique.** `src/app/pages/marketplace/listing-form.component.html`, `src/app/services/photos.service.ts` et `src/app/remote/remote-store.service.ts` préparent le JPEG et l’associent à `listings` et `photos` via `secondmain_save_listing`. La politique `secondmain_upload_jpeg` limite le chemin de dépôt au dossier du compte. La RPC contrôle le propriétaire et l’existence du fichier.
- **État et limite.** Caméra, transfert et retour dans le catalogue vérifiés sur Android. Le sélecteur de galerie s’ouvre. Le retour de la photo dans le formulaire reste à confirmer. Le plafond Storage est de 4 Mo.
- **Question.** Peut-on modifier l’annonce d’un autre compte ? **Réponse.** Le serveur vérifie le propriétaire de l’annonce et refuse cette modification.

## 8. Favoris

- **Utilité.** Le cœur conserve une annonce à retrouver plus tard. Chaque compte a sa propre liste.
- **À l’écran.** Toucher le cœur sur une carte. Ouvrir le cœur dans l’en-tête du Marché ou de l’Accueil. Toucher de nouveau le cœur de l’article pour le retirer.
- **Technique.** `src/app/shared/article-cards.component.html` et `src/app/pages/marketplace/favorites.component.html` utilisent `src/app/services/store.service.ts` et `src/app/remote/remote-store.service.ts`. La table `favorites` est protégée par `secondmain_favorites_owner`.
- **État et limite.** Ajout et retrait vérifiés sur Android. Isolation vérifiée par API.
- **Question.** Que contient un favori ? **Réponse.** Une association entre un compte et une annonce.

## 9. Fiche d’article

- **Utilité.** La fiche regroupe les photos et les renseignements utiles. Elle permet de décider si l’on veut contacter le vendeur.
- **À l’écran.** Ouvrir une carte du Marché. Lire le prix, la description, l’état et la localisation. Utiliser les contrôles de la fiche pour consulter les photos ou le vendeur.
- **Technique.** `src/app/pages/marketplace/article-detail.component.ts` et son fichier HTML présentent l’article chargé par `src/app/remote/remote-store.service.ts`. `listings_read` et `photos_read` encadrent la lecture. `secondmain_seller_profile` limite les informations du vendeur à un profil associé à une annonce visible.
- **État et limite.** Fiche et images vérifiées sur Android. Certains écrans emploient un libellé générique pour le vendeur.
- **Question.** Pourquoi utiliser un compartiment privé pour une annonce visible ? **Réponse.** La lecture de la photo dépend de l’annonce et de l’accès du compte.

## 10. Contact du vendeur

- **Utilité.** Un acheteur peut ouvrir une discussion liée à l’objet. La conversation garde le contexte de l’annonce.
- **À l’écran.** Avec le compte acheteur, ouvrir l’annonce d’un autre compte, puis toucher **Contacter le vendeur**.
- **Technique.** `src/app/pages/marketplace/article-detail.component.ts` passe par `src/app/services/messaging.service.ts` et `src/app/remote/supabase-messaging.backend.ts`. La RPC `secondmain_start_conversation` associe `conversations`, `conversation_participants` et `listings`, et contrôle l’annonce et les blocages.
- **État et limite.** Ouverture depuis la fiche vérifiée sur Android. Contact Sophie–Lucie vérifié par API. Sur sa propre annonce, le vendeur ne peut pas se contacter.
- **Question.** Pourquoi tester avec deux comptes ? **Réponse.** Le serveur doit reconnaître un acheteur distinct du vendeur.

## 11. Messagerie privée

- **Utilité.** On échange du texte et des photos au sujet de l’article. La boîte de réception montre les fils et leur aperçu.
- **À l’écran.** Toucher la bulle de l’Accueil ou passer par la fiche. Dans le fil, saisir un texte et toucher **Envoyer**, ou toucher l’icône photo.
- **Technique.** `src/app/pages/messages/messages.component.ts` et `src/app/pages/messages/conversation.component.ts` utilisent `src/app/remote/supabase-messaging.backend.ts`. Les RPC `secondmain_send_text` et `secondmain_send_photo` contrôlent le fil. Les règles de `conversations`, `messages`, `photos` et Storage limitent la lecture aux participants.
- **État et limite.** Texte et photo envoyés sur Android. Échange dans les deux sens et refus pour un tiers vérifiés par API. Les messages s’actualisent périodiquement et les non-lus dépendent de l’appareil.
- **Question.** Est-ce du temps réel ? **Réponse.** L’application relit périodiquement les données, sans abonnement Realtime.

## 12. Blocage et signalement

- **Utilité.** Le blocage désactive les nouveaux envois dans la conversation. Le signalement permet d’enregistrer un motif.
- **À l’écran.** Dans un fil, ouvrir **⋯**, choisir **Bloquer** et confirmer, ou choisir **Signaler**, saisir un motif et l’enregistrer.
- **Technique.** `src/app/pages/messages/conversation.component.ts` et `src/app/remote/supabase-messaging.backend.ts` appellent `secondmain_block_thread` et `secondmain_report`. Les fonctions déduisent le destinataire du fil et écrivent dans `blocks` ou `reports`. Les RPC d’envoi refusent les messages si un blocage existe.
- **État et limite.** Blocage, déblocage et signalement vérifiés sur Android. Ces essais démontrent l’enregistrement du signalement, pas son examen par un modérateur.
- **Question.** Peut-on signaler au nom d’un autre compte ? **Réponse.** Le serveur prend l’identité dans la session authentifiée.

## 13. Communauté

- **Utilité.** Le fil sert à partager une idée ou demander un avis. Les autres membres peuvent commenter et réagir.
- **À l’écran.** **Communauté → +**, choisir le thème, écrire, ajouter éventuellement une photo et toucher **Publier**. Sur une publication, utiliser le cœur, le compteur de commentaires ou le bouton de sauvegarde.
- **Technique.** `src/app/pages/community/community.state.ts`, `src/app/pages/community/post-form.component.html` et `src/app/shared/post-feed.component.html` pilotent les appels de `src/app/remote/remote-store.service.ts`. Les tables `posts`, `comments`, `reactions` et `saved_posts` ont leurs politiques de lecture et d’écriture. `secondmain_community_photos` rattache la visibilité d’une photo à celle de la publication.
- **État et limite.** Publication texte et lecture d’une photo vérifiées sur Android. Publication photo, commentaires et réactions contrôlés via API. Une publication communautaire est visible par d’autres membres.
- **Question.** Les publications enregistrées sont-elles publiques ? **Réponse.** Le contenu peut être communautaire, mais la liste enregistrée appartient au compte.

## 14. Garde-robe numérique

- **Utilité.** La garde-robe rassemble les vêtements déjà possédés. Les catégories et saisons aident à les retrouver.
- **À l’écran.** **Inspiration → Ma garde-robe → + Ajouter un vêtement**. Donner un nom, choisir le type, la couleur et la saison, puis prendre ou sélectionner une photo.
- **Technique.** `src/app/pages/inspiration/wardrobe.component.html` et `src/app/pages/inspiration/inspiration.state.ts` utilisent `src/app/services/photos.service.ts` et `src/app/remote/remote-store.service.ts`. `secondmain_read_garments` et `secondmain_private_collection_photos` protègent `garments` et ses photos.
- **État et limite.** Création avec caméra vérifiée sur Android, confidentialité vérifiée via API. Tous les filtres n’ont pas été rejoués.
- **Question.** Un autre membre voit-il mes vêtements ? **Réponse.** Les lignes et les photos sont réservées au propriétaire.

## 15. Composer une tenue

- **Utilité.** Une tenue mémorise une combinaison de vêtements. L’aperçu permet de revoir les pièces sélectionnées.
- **À l’écran.** Dans **Ma garde-robe**, toucher les pièces voulues, faire défiler jusqu’à **Composer une tenue**, puis toucher **Enregistrer la tenue** et donner un nom.
- **Technique.** `src/app/pages/inspiration/inspiration.state.ts` et `src/app/pages/inspiration/wardrobe.component.html` transmettent les pièces à `secondmain_save_personal`. Les tables `outfits` et `outfit_items` relient la tenue et ses pièces. `secondmain_read_outfits` et `secondmain_read_outfit_items` protègent la lecture.
- **État et limite.** Tenue créée sur Android. Les suggestions suivent des règles définies dans le code, sans intelligence artificielle.
- **Question.** Peut-on composer une tenue avec les pièces d’un autre compte ? **Réponse.** Le serveur vérifie que les vêtements appartiennent au compte.

## 16. Décoration intérieure

- **Utilité.** On conserve une photo de pièce et on explore des ambiances. L’application propose une palette et des idées à partir de règles.
- **À l’écran.** **Inspiration → Mon espace déco → + Ajouter une photo de ma pièce**. Choisir le type, nommer la pièce, ajouter une photo, sélectionner une ambiance et toucher **Enregistrer cette inspiration**.
- **Technique.** `src/app/pages/inspiration/room-decor.component.html`, `src/app/pages/inspiration/inspiration.state.ts` et `src/app/models/models.ts` pilotent les styles. `inspirations` et `secondmain_saved_decor` sont protégées par leurs politiques de propriétaire.
- **État et limite.** Création de pièce et sauvegarde d’ambiance vérifiées sur Android. Les conseils ne reposent pas sur une analyse de la photo.
- **Question.** D’où vient la palette ? **Réponse.** Chaque ambiance a une palette et des conseils définis à l’avance.

## 17. Profil

- **Utilité.** Le profil donne accès aux données et réglages du compte. C’est aussi le point de départ pour retrouver ses annonces ou quitter la session.
- **À l’écran.** Toucher **Profil**. Ouvrir **Modifier mon profil** pour les informations, les lignes du menu pour ses contenus ou **Mon compte** pour la session.
- **Technique.** `src/app/pages/profile/profile.component.html` et `src/app/pages/profile/profile-form.component.html` utilisent `src/app/services/store.service.ts` et `src/app/remote/remote-store.service.ts`. `public.users` est protégé par les politiques `secondmain_profile_owner_read` et `secondmain_profile_owner_update`.
- **État et limite.** Profil observé sur Android. La suppression complète du compte et la récupération par courriel restent hors démo.
- **Question.** Quelle différence entre compte et profil ? **Réponse.** Auth gère l’identité de connexion. La table du profil contient les informations de présentation.

## 18. Photo de profil

- **Utilité.** La photo personnalise la page de profil. Le membre peut la remplacer depuis son formulaire.
- **À l’écran.** **Profil → Modifier mon profil**, sélectionner la commande de photo, choisir une source, puis enregistrer le profil.
- **Technique.** `src/app/pages/profile/profile-form.component.html`, `src/app/services/photos.service.ts` et `src/app/remote/remote-store.service.ts` transfèrent le JPEG et appellent `secondmain_update_profile`. L’objet privé est associé à `photos.profile_id`. `photos_read` limite la lecture de cette photo au propriétaire.
- **État et limite.** Écriture et refus à un tiers vérifiés via API. Le changement complet de photo n’a pas été retesté sur Android dans le dernier lot.
- **Question.** Où se trouve le fichier ? **Réponse.** Dans le compartiment privé Storage, avec une référence dans PostgreSQL.

## 19. Notifications

- **Utilité.** Le membre peut consulter certaines activités reçues, par exemple un message. Il peut marquer une notification comme lue.
- **À l’écran.** **Profil → roue dentée → Notifications**. Toucher **Actualiser**, puis **Marquer comme lue** sur une ligne non lue.
- **Technique.** `src/app/pages/profile/notifications.component.ts` appelle `secondmain_notifications`. Les déclencheurs de `supabase/proposed/202612030008_notifications.sql` alimentent `notifications`. Les politiques `secondmain_notification_owner_read` et `secondmain_notification_owner_update` limitent l’accès au destinataire.
- **État et limite.** Écran ouvert sur Android et notification reçue vérifiée par API pour Sophie et Lucie. Affichage de ces nouvelles notifications sur Android à confirmer. Pas de notification push dans la démo.
- **Question.** L’application prévient-elle quand elle est fermée ? **Réponse.** La démo propose une liste interne, sans push système.

## Architecture

```text
Application Android NativeScript Angular
    └── Services Angular et requêtes HTTPS
        ├── Supabase Auth  → identité et session
        ├── PostgreSQL    → annonces, profils, messages et données privées, protégés par RLS
        └── Storage      → fichiers JPEG dans un compartiment privé
```

## Glossaire

- **RLS** · Politiques PostgreSQL qui décident quelles lignes un compte peut lire ou modifier.
- **Auth** · Service d’inscription, de connexion et de gestion des sessions.
- **Storage** · Service qui conserve et distribue les fichiers, notamment les photos.
- **RPC** · Appel distant d’une fonction exécutée dans la base de données.
- **API REST** · Interface HTTP que le client utilise pour lire ou envoyer des données.
- **Composant** · Partie d’interface Angular associée à un écran ou à un élément réutilisable.
- **Service** · Code réutilisable qui porte des opérations telles que l’authentification ou les requêtes réseau.

## Cinq questions difficiles

1. **Comment prouves-tu la confidentialité ?** Deux comptes fictifs ont échangé. Un troisième a tenté de lire leur fil et n’a reçu aucun message. Des contrôles similaires couvrent les favoris et les collections privées.
2. **Pourquoi Supabase ?** Il regroupe Auth, PostgreSQL et Storage. Le client Android peut utiliser ces services par HTTPS sans serveur personnel.
3. **Quels tests ont réellement eu lieu ?** Plusieurs actions ont été exécutées sur Android. Des tests séparés ont contrôlé les réponses HTTP et les refus de la base. Le rapport indique le niveau de preuve pour chaque parcours.
4. **Quelle limite montrerais-tu au professeur ?** La messagerie s’actualise périodiquement. Les notifications restent dans l’application et la récupération par courriel ainsi que la suppression complète du compte ne font pas partie de la démo.
5. **Quel a été le rôle de l’IA ?** ChatGPT et Codex ont assisté la conception, le code, les tests et la documentation. L’application ne contient aucune fonctionnalité d’IA.
