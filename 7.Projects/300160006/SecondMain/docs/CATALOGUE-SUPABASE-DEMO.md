# Catalogue Supabase en lecture seule

Relevé du 3 décembre 2026 sur le projet SecondMain par le MCP de lecture seule. Aucune ligne métier ni donnée de compte dans cette annexe.

21 tables publiques, 28 politiques, 106 colonnes et 85 contraintes recensées. La publication Realtime ne contient aucune table.

| Table | RLS | Colonnes publiques | Politiques |
| --- | --- | --- | --- |
| `public.blocks` | Active | actor_id, target_id | Aucune |
| `public.categories` | Active | id, name | `categories_read` (SELECT) |
| `public.comments` | Active | id, post_id, author_id, body, created_at | `secondmain_comments_insert` (INSERT), `secondmain_comments_read` (SELECT) |
| `public.conversation_participants` | Active | conversation_id, user_id, read_through | Aucune |
| `public.conversations` | Active | id, listing_id, buyer_id, seller_id | `conversations_read` (SELECT) |
| `public.favorites` | Active | user_id, listing_id | `secondmain_favorites_owner` (ALL) |
| `public.garments` | Active | id, owner_id, name, kind, color, season, deleted_at | `secondmain_read_garments` (SELECT) |
| `public.inspirations` | Active | id, owner_id, name, room, style, deleted_at | `secondmain_read_inspirations` (SELECT) |
| `public.listings` | Active | id, owner_id, category_id, title, description, price, city, condition_label, transaction_type, status, deleted_at, created_at, size | `listings_read` (SELECT) |
| `public.messages` | Active | id, conversation_id, sender_id, body, sent_at | `messages_read` (SELECT) |
| `public.notifications` | Active | id, user_id, actor_id, kind, message_id, post_id, read_at, created_at | `secondmain_notification_owner_read` (SELECT), `secondmain_notification_owner_update` (UPDATE) |
| `public.outfit_items` | Active | outfit_id, garment_id, active | `secondmain_read_outfit_items` (SELECT) |
| `public.outfits` | Active | id, owner_id, name, deleted_at | `secondmain_read_outfits` (SELECT) |
| `public.photos` | Active | id, mime, object_path, profile_id, listing_id, post_id, message_id, garment_id, inspiration_id, hidden_at | `photos_read` (SELECT), `secondmain_community_photos` (SELECT), `secondmain_hidden_photos` (SELECT), `secondmain_private_collection_photos` (SELECT) |
| `public.posts` | Active | id, author_id, body, topic, advice_requested, created_at, deleted_at | `secondmain_posts_insert` (INSERT), `secondmain_posts_read` (SELECT), `secondmain_posts_update` (UPDATE) |
| `public.presentation_pairs` | Active | owner_id, code, expires_at, thread_id | Aucune |
| `public.reactions` | Active | post_id, user_id | `secondmain_reactions_owner` (ALL) |
| `public.reports` | Active | id, reporter_id, target_id, post_id, conversation_id, reason, created_at | Aucune |
| `public.saved_posts` | Active | user_id, post_id | `secondmain_saved_posts_owner` (ALL) |
| `public.secondmain_saved_decor` | Active | owner_id, label, active | `secondmain_read_saved_decor` (SELECT) |
| `public.users` | Active | id, first_name, last_name, display_name, city, bio, created_at | `secondmain_profile_owner_read` (SELECT), `secondmain_profile_owner_update` (UPDATE) |
| `storage.objects` | Active | Hors schéma public | `secondmain_photos_read` (SELECT), `secondmain_upload_jpeg` (INSERT), `secondmain_uploaded_owner_read` (SELECT) |

## Prédicats

| Politique | USING | WITH CHECK |
| --- | --- | --- |
| `categories.categories_read` | `true` | — |
| `comments.secondmain_comments_insert` | — | `((author_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT FROM posts p WHERE ((p.id = comments.post_id) AND (p.deleted_at IS NULL)))))` |
| `comments.secondmain_comments_read` | `(EXISTS ( SELECT FROM posts p WHERE ((p.id = comments.post_id) AND (p.deleted_at IS NULL))))` | — |
| `conversations.conversations_read` | `((( SELECT auth.uid() AS uid) = buyer_id) OR (( SELECT auth.uid() AS uid) = seller_id))` | — |
| `favorites.secondmain_favorites_owner` | `(user_id = ( SELECT auth.uid() AS uid))` | `(user_id = ( SELECT auth.uid() AS uid))` |
| `garments.secondmain_read_garments` | `((owner_id = ( SELECT auth.uid() AS uid)) AND (deleted_at IS NULL))` | — |
| `inspirations.secondmain_read_inspirations` | `((owner_id = ( SELECT auth.uid() AS uid)) AND (deleted_at IS NULL))` | — |
| `listings.listings_read` | `(deleted_at IS NULL)` | — |
| `messages.messages_read` | `(EXISTS ( SELECT 1 FROM conversations c WHERE (c.id = messages.conversation_id)))` | — |
| `notifications.secondmain_notification_owner_read` | `(user_id = ( SELECT auth.uid() AS uid))` | — |
| `notifications.secondmain_notification_owner_update` | `(user_id = ( SELECT auth.uid() AS uid))` | `(user_id = ( SELECT auth.uid() AS uid))` |
| `outfit_items.secondmain_read_outfit_items` | `(active AND (EXISTS ( SELECT FROM outfits o WHERE (o.id = outfit_items.outfit_id))) AND (EXISTS ( SELECT FROM garments g WHERE (g.id = outfit_items.garment_id))))` | — |
| `outfits.secondmain_read_outfits` | `((owner_id = ( SELECT auth.uid() AS uid)) AND (deleted_at IS NULL))` | — |
| `photos.photos_read` | `((profile_id = ( SELECT auth.uid() AS uid)) OR (EXISTS ( SELECT 1 FROM listings l WHERE (l.id = photos.listing_id))) OR (EXISTS ( SELECT 1 FROM messages m WHERE (m.id = photos.message_id))))` | — |
| `photos.secondmain_community_photos` | `((post_id IS NOT NULL) AND (EXISTS ( SELECT FROM posts p WHERE ((p.id = photos.post_id) AND (p.deleted_at IS NULL)))))` | — |
| `photos.secondmain_hidden_photos` | `(hidden_at IS NULL)` | — |
| `photos.secondmain_private_collection_photos` | `((EXISTS ( SELECT FROM garments g WHERE (g.id = photos.garment_id))) OR (EXISTS ( SELECT FROM inspirations i WHERE (i.id = photos.inspiration_id))))` | — |
| `posts.secondmain_posts_insert` | — | `(author_id = ( SELECT auth.uid() AS uid))` |
| `posts.secondmain_posts_read` | `((deleted_at IS NULL) OR (author_id = ( SELECT auth.uid() AS uid)))` | — |
| `posts.secondmain_posts_update` | `(author_id = ( SELECT auth.uid() AS uid))` | `(author_id = ( SELECT auth.uid() AS uid))` |
| `reactions.secondmain_reactions_owner` | `(user_id = ( SELECT auth.uid() AS uid))` | `(user_id = ( SELECT auth.uid() AS uid))` |
| `saved_posts.secondmain_saved_posts_owner` | `(user_id = ( SELECT auth.uid() AS uid))` | `(user_id = ( SELECT auth.uid() AS uid))` |
| `secondmain_saved_decor.secondmain_read_saved_decor` | `((owner_id = ( SELECT auth.uid() AS uid)) AND active)` | — |
| `users.secondmain_profile_owner_read` | `(id = ( SELECT auth.uid() AS uid))` | — |
| `users.secondmain_profile_owner_update` | `(id = ( SELECT auth.uid() AS uid))` | `(id = ( SELECT auth.uid() AS uid))` |
| `objects.secondmain_photos_read` | `((bucket_id = 'secondmain-photos'::text) AND (EXISTS ( SELECT 1 FROM photos p WHERE (p.object_path = objects.name))))` | — |
| `objects.secondmain_upload_jpeg` | — | `((bucket_id = 'secondmain-photos'::text) AND (name ~ (('^'::text &#124;&#124; (( SELECT auth.uid() AS uid))::text) &#124;&#124; '/[0-9a-f-]{36}\.jpg$'::text)))` |
| `objects.secondmain_uploaded_owner_read` | `((bucket_id = 'secondmain-photos'::text) AND (name ~ (('^'::text &#124;&#124; (( SELECT auth.uid() AS uid))::text) &#124;&#124; '/[0-9a-f-]{36}\.jpg$'::text)))` | — |

Les lectures communautaires sous compte authentifié exposent les contenus communautaires. Les collections, favoris, notifications et messages ont des restrictions par compte ou participant. Les politiques de lecture et de suppression n’ont pas besoin de WITH CHECK. Une règle ALL avec USING et sans WITH CHECK explicite réutilise USING selon PostgreSQL. Le compartiment `secondmain-photos` est privé et plafonné à 4 Mo. Les marqueurs de présentation historique coexistent avec les données de démonstration.
