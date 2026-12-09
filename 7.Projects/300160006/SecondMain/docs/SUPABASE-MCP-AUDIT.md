# Audit Supabase par MCP · 2 décembre 2026

Le serveur officiel `secondmain-supabase` est enregistré dans Codex. L’autorisation OAuth a réussi. La connexion est limitée au projet SecondMain avec `read_only=true`. Quinze requêtes de catalogue ont été exécutées via l’outil MCP `execute_sql`. Elles ont interrogé les métadonnées et n’ont pas lu les lignes métier.

| Contrôle | Résultat observé |
| --- | --- |
| Tables et intégrité | 20 tables applicatives. 83 contraintes déclarées et validées, 36 index. |
| RLS | Activé pour les 20 tables applicatives et `storage.objects`. Six politiques observées, toutes pour SELECT et réservées à `authenticated`. |
| Privilèges effectifs | Le rôle `authenticated` peut sélectionner cinq tables publiques, `categories`, `listings`, `conversations`, `messages` et `photos`. Aucun droit d’écriture direct sur les tables publiques pour `anon` ou `authenticated`. Les droits génériques de Storage restent filtrés par RLS. |
| Fonctions et déclencheurs | `presentation_pair` et `secondmain_send_text` sont des fonctions SECURITY DEFINER réservées au rôle authentifié côté client. Le texte vérifie le blocage. Aucun déclencheur applicatif sur `auth.users`. Deux déclencheurs système observés sur `storage.objects`. |
| Stockage | Le compartiment `secondmain-photos` est privé. La seule politique Storage observée autorise la lecture d’objets associés à une ligne `photos` visible. Aucune politique d’envoi sur ce compartiment. Pas de plafond par compartiment ni de liste MIME enregistrés. |
| Realtime | La publication `supabase_realtime` ne contient aucune table. |

Les contrôles d’accès frontal effectués précédemment avec trois comptes restent des tests fonctionnels distincts de cet inventaire. L’audit de configuration ne vaut pas test de tous les parcours Android ni de tous les accès Storage.

## Premier lot proposé

1. [Profil propriétaire et ouverture d’un fil associé à une annonce](../supabase/proposed/202612020001_profile_and_conversation.sql). Les clients peuvent consulter et modifier les champs de leur profil. La fonction de messagerie vérifie l’annonce, le vendeur et les blocages avant de créer ou retrouver le fil.
2. [Création du profil à l’inscription](../supabase/proposed/202612020002_signup_profile.sql). Le déclencheur crée une ligne de profil pour les nouveaux comptes. Les profils existants restent intacts.

Les deux migrations ont été appliquées au projet SecondMain le 3 décembre 2026 avec `apply_migration`. Le contrôle MCP en lecture seule confirme les deux politiques, la fonction de messagerie et le déclencheur Auth. La connexion temporaire en écriture a été retirée de Codex après application. Traiter ensuite l’écriture des annonces, publications, ressources privées et photos dans des lots distincts, avec leurs propres tests de propriété et de confidentialité.

Le contrôle préalable a retrouvé quatre comptes Auth sans ligne de profil. Le déclencheur proposé concerne les nouvelles inscriptions. Aucun rattrapage automatique des comptes existants ne fait partie du lot. Les deux scripts ont aussi été exécutés sur une base PostgreSQL locale isolée, avec des données fictives. Le test couvre la création du profil, la conservation d’un profil ancien, le refus d’écrire sur le profil d’un tiers, la réutilisation du même fil et les refus pour le vendeur lui-même, un utilisateur bloqué et un visiteur anonyme.

Sur Supabase, deux nouvelles inscriptions de test ont reçu leur profil. Le propriétaire a lu et modifié le sien. Le tiers n’a pu ni le lire ni le modifier. L’appel de l’ouverture de conversation a aussi été refusé avec une annonce inexistante et sans connexion. Le parcours positif de création d’un fil a été testé avec une annonce fictive sur la base locale isolée. Le premier essai d’édition REST demandait toutes les colonnes dans la réponse et a reçu 403. La reprise avec une projection explicite sur les colonnes autorisées a abouti. Pour l’intégration REST, demander par exemple `select=id,bio` lors d’une mise à jour de biographie.

## Migrations appliquées lors de la reprise OAuth · 3 décembre 2026

La connexion temporaire `secondmain-supabase-write` a été autorisée et est conservée pour la finalisation. La connexion `secondmain-supabase` reste configurée avec `read_only=true`.

| Vérification | Résultat sur Supabase |
| --- | --- |
| Rattrapage des profils historiques | Migration `202612030003_backfill_missing_profiles` appliquée. Quatre profils créés, zéro compte Auth sans profil après migration. |
| Communauté et favoris | Migration `202612030004_community_and_favorites` appliquée. Fonction de fil disponible, huit politiques attendues présentes et RLS active sur les cinq tables du lot. |
| Conservation des données | Comptages et empreintes identiques pour les lignes préexistantes de 21 tables vérifiées, dont Auth et le catalogue Storage. Le calcul exclut les quatre nouveaux profils et la nouvelle colonne technique de masquage. |
| Validation RLS | Trois comptes fictifs existants ont été utilisés avec le rôle PostgreSQL authentifié. Mise à jour par un tiers et usurpation d’auteur refusées. Commentaire et réaction autorisés, favori et publication enregistrée privés, compteur agrégé visible et masquage propriétaire vérifiés. Les lignes de test ont été annulées dans la même transaction. |

Les essais de cette section portent sur la base hébergée. Aucun test d’interface Android supplémentaire n’a été exécuté lors de cette opération.

## Extension Supabase appliquée · 3 décembre 2026

| Script | Changement |
| --- | --- |
| `202612030005_listing_and_community_photos.sql` | Catégories du marché, publication et masquage des annonces, association des JPEG aux annonces et publications. |
| `202612030006_storage_upload_preflight.sql` | Autorisation de dépôt dans le dossier du membre, réponse du contrôle préalable Storage et plafond du compartiment privé à 4 Mo. |
| `202612030007_messaging_photos_and_safety.sql` | Photo de conversation, vérification des participants, blocage et signalements. |
| `202612030008_notifications.sql` | Notifications en application après un message, un commentaire ou une réaction, avec lecture réservée au destinataire. |
| `202612030009_private_collections.sql` | Vêtements, tenues, pièces et idées déco, séparés par propriétaire. |
| `202612030010_profile_photo_and_seller.sql` | Mise à jour du profil avec photo et consultation du profil textuel d’un vendeur du catalogue. |

Les six scripts sont appliqués au projet existant. Le premier transfert hébergé a révélé que Storage contrôle la permission avant d’avoir toutes les métadonnées finales. Le script 006 sépare ce contrôle de la validation de l’objet terminé. Le compartiment reste privé. Le test hébergé avec trois comptes a vérifié les photos d’annonce, de publication, de message, de vêtement, de pièce et de profil. Il a confirmé les refus entre comptes pour les photos privées, le dépôt non publié, la modification d’une annonce, la messagerie bloquée, les favoris et les notifications. Les décomptes de l’audit antérieur concernent les migrations 003 et 004.

Les opérations de masquage des annonces et collections conservent les éléments en base. Un objet transféré dont l’association échoue peut rester dans le dossier privé du membre. La purge des anciens objets et des transferts abandonnés reste à définir.
