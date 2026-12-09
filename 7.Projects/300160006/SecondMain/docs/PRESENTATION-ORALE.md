# Présenter SecondMain

1. Expliquez le besoin de réutiliser des articles et présentez les cinq onglets. Montrez le design beige, l’authentification et une fiche du marché.
2. Présentez les composants Angular et le rendu natif NativeScript. Les interfaces Auth et Messages choisissent un adaptateur selon le mode. Le client HTTP contacte Supabase Auth et PostgREST. Android Keystore protège la session conservée sur l’appareil.
3. Expliquez qu’un fil associe un acheteur, un vendeur et une annonce. PostgreSQL applique la confidentialité à la lecture. La fonction SQL vérifie les blocages et la disponibilité de l’annonce. Le mode de démonstration dispose de ses propres données.
4. Présentez une preuve d’essai. Distinguez les parcours vérifiés sur Android, ceux éprouvés côté serveur et les fonctionnalités en attente.

## MCD et MLD Supabase

Un compte Auth possède au plus un profil. Un profil peut publier plusieurs annonces, chacune rattachée à une catégorie. Une annonce peut avoir plusieurs conversations, chacune rattachée à deux participants. Un fil peut avoir plusieurs messages. Une publication peut recevoir plusieurs commentaires et réactions. Un profil peut posséder plusieurs vêtements, tenues et inspirations. Une tenue regroupe plusieurs vêtements. Une photo a une seule ressource propriétaire.

- `auth.users(id)` porte l’identité. `public.users(id)` la référence pour le profil.
- `listings(id,owner_id,category_id)` référence `users` et `categories`.
- `conversations(id,listing_id,buyer_id,seller_id)` possède une clé d’unicité annonce–acheteur. `conversation_participants(conversation_id,user_id)` associe les participants au fil. `messages` y rattache son expéditeur.
- `photos` rattache la référence d’objet du compartiment privé à une annonce, une publication, un message, un vêtement, une pièce ou un profil.
- `posts`, `comments`, `reactions`, `saved_posts` et `favorites` relient les membres au fil communautaire et au marché.
- `garments`, `outfits` et `inspirations` sont rattachés au propriétaire. `outfit_items(outfit_id,garment_id,active)` regroupe les vêtements d’une tenue. `secondmain_saved_decor(owner_id,label,active)` conserve les ambiances choisies.
- `notifications` appartient au destinataire. `blocks(actor_id,target_id)` conserve les blocages. `reports` relie l’auteur du signalement à une conversation ou une publication.
- Les colonnes de masquage permettent de retirer des contenus de l’interface en conservant leurs lignes. Les politiques RLS régissent la lecture des métadonnées et des images selon le contenu auquel elles sont rattachées.

Les patrons techniques sont les adaptateurs, l’injection de dépendances et les signaux Angular. Les plugins sont NativeScript Angular et NativeScript Core. La caméra et la galerie utilisent les API Android. Codex a assisté le développement, les essais et la documentation. L’application n’intègre aucune IA.
