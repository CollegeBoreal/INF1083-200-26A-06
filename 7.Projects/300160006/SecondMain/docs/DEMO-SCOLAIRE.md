# Présentation SecondMain · bilan et fiche de test

## A1. Diagnostic en lecture seule

Les quatre variantes sont présentes sur Pixel_Android_36. Le projet courant produit `org.nativescript.SecondMain.supabase`. La variante locale incorpore huit annonces de `src/app/services/seed.ts` avec des photographies JPEG déjà créditées. Ces annonces locales ne sont pas automatiquement copiées dans PostgreSQL. La variante Express/MySQL se connecte par son propre adaptateur. La variante de présentation historique utilise ses propres données de jumelage.

Le catalogue Supabase contenait trois annonces visibles et cinq masquées avant l’ajout des annonces de démonstration. Aucune annonce visible ne manquait de profil vendeur ou d’objet Storage. Le défaut précis signalé lors de l’essai personnel reste inconnu faute de l’annonce et du message d’erreur d’origine. Le test positif a reproduit le parcours sur une annonce fictive appartenant à Sophie, ouverte par Lucie. [Catalogue des tables et règles RLS](CATALOGUE-SUPABASE-DEMO.md).

## A2. Conformité de la démo

| Promesse | État et nuance pour l’oral | Fichier |
| --- | --- | --- |
| Accueil beige, catégories, nouveautés et recherche | Présent et testé pour l’affichage. Le filtre de recherche n’a pas été rejoué pendant ce lot. | `pages/home/home.component.html` |
| Marché, vente et échange, photos et favoris | Présent et testé pour la publication avec caméra, la lecture Storage, l’ajout et le retrait de favoris. Galerie et combinaisons complètes de filtres à distinguer des essais réussis. | `pages/marketplace`, `remote/remote-store.service.ts` |
| Prix, localisation, état et vendeur | Présent. Le vendeur affiché peut être générique dans certains écrans. La transaction de la démo est convenue par texte. | `pages/marketplace/article-detail.component.html` |
| Communauté, photo, commentaires, réactions, sauvegarde | Photos lues sur Android, envoi et commentaire contrôlés via API. Les sauvegardes privées suivent RLS. | `pages/community`, `shared/post-feed.component.html` |
| Garde-robe et tenues | Présent et testé sur Android avec photo caméra et enregistrement d’une tenue. Le classement complet reste à rejouer. | `pages/inspiration/wardrobe.component.html` |
| Décoration, styles, couleurs et suggestions | Pièce photographiée et ambiance enregistrée sur Android. Les suggestions suivent des règles prédéfinies. | `pages/inspiration/room-decor.component.html`, `models/models.ts` |
| Profil et paramètres | Profil affiché sur Android. Photo de profil et isolation testées sur l’API. Mot de passe modifiable via Auth. | `pages/profile`, `remote/supabase-auth.backend.ts` |
| Messagerie privée, texte, photo, blocage et signalement | Présent. Photo, blocage et signalement testés sur Android. Deux sens du texte testés via l’API avec Sophie et Lucie. Fonctionnement par actualisation périodique. | `pages/messages`, `remote/supabase-messaging.backend.ts` |
| Notifications | Présentes dans les paramètres. Les notifications push sont hors périmètre. | `pages/profile/notifications.component.ts` |
| Sécurité du compte | Partiel. Courriel non vérifié à l’inscription, récupération SMTP et suppression complète hors périmètre. | `auth`, `remote/supabase-auth.backend.ts` |

## Photos de démonstration

| Annonce locale ou usage | Photo actuelle | Décision pour le catalogue hébergé |
| --- | --- | --- |
| Chaise en bois | `chair.jpg` | Gardée. Objet entier, identifiable. Démo Sophie à 40 $. |
| Sac beige | `basket.jpg` | Gardée. Sac tressé propre et identifiable, décor de plage. |
| Vaisselle | `dishes.jpg` | Gardée. Céramiques bien cadrées, objet principal identifiable. |
| Veste en jean | `denim.jpg` | Gardée. Veste propre sur cintre, avec d’autres vêtements au fond. |
| Baskets blanches | `sneakers.jpg` | Source locale conservée. Pour une annonce dédiée, préférer une paire seule sur fond clair, sans personne. |
| Table de nuit | `night.jpg` | Source locale conservée. Pour une annonce dédiée, choisir une table seule en plan rapproché. |
| Pull en laine | `sweater.jpg` | Source locale conservée. Pour une annonce dédiée, préférer un pull entier, net, à plat. |
| Sac en cuir | `bag.jpg` | Source locale conservée. Pour une nouvelle annonce, préférer un fond clair et un éclairage uniforme. |

Les autres ressources servent aux bannières et à l’inspiration. `hero`, `bedroom`, `living`, `plants`, `shirt` et `loafers` sont adaptés à ces usages. `boots` est flou et `cover` est un extrait graphique. `outfit1` et `red` montrent une personne ou une partie de visage, `outfit2` et `pants` montrent des vêtements portés. `leaf` et `sophie` sont des éléments graphiques. Aucun de ces visuels supplémentaires n’a été transféré pour les quatre annonces. [Sources Pexels et licence](CREDITS-VISUELS.md).

## Versions et essais

| Version | Résultat dans ce lot |
| --- | --- |
| Locale | Identifiant installé vérifié. Fonctionnement non retesté. |
| Présentation | Identifiant installé vérifié. Fonctionnement non retesté. |
| Express/MySQL | Identifiant installé vérifié. Fonctionnement non retesté. |
| Supabase | Quatre annonces de démo et contact Sophie–Lucie vérifiés via HTTP. Le compte témoin reçoit zéro message pour leur fil. L’historique des tests Android se trouve dans le rapport de validation. |

## Scénario de cinq minutes

1. **0:00–0:40 · Accueil.** Présenter l’idée de réutilisation et montrer les cinq onglets.
2. **0:40–1:40 · Sophie et le marché.** Montrer le fauteuil beige à 40 $, sa photo et le formulaire de publication.
3. **1:40–2:45 · Lucie.** Rechercher le fauteuil, l’ajouter aux favoris, ouvrir le contact et lire les deux messages.
4. **2:45–3:45 · Communauté.** Ouvrir une publication illustrée et son espace commentaires. Mentionner que Lucie peut montrer son salon.
5. **3:45–5:00 · Inspiration et profil.** Montrer la tenue, une ambiance de décoration et le profil. Présenter brièvement RLS et le compartiment privé.

Pour chaque essai Android, en cas d’échec, relever l’écran exact, le compte fictif utilisé, l’étape précédente, l’heure et le message affiché. Partager une capture sans identifiants ou mots de passe. Les tests de récupération SMTP, de suppression complète, de push et de Realtime restent hors démonstration.

## Commandes de test

```powershell
& "$env:ANDROID_HOME\emulator\emulator.exe" -avd Pixel_Android_36 -no-snapshot-load -dns-server 1.1.1.1,8.8.8.8
adb devices -l
adb install -r "<chemin de l’APK>"
adb shell monkey -p org.nativescript.SecondMain.supabase -c android.intent.category.LAUNCHER 1
adb logcat -d -s AndroidRuntime JS
```

Ouvrez uniquement l’APK portant l’identifiant `org.nativescript.SecondMain.supabase`. L’application exige Internet pour son mode hébergé.

### F et G · Exécution Android et livraison

L’AVD a été relancé en mode fenêtré sans effacement. Après fermeture d’une alerte System UI, le mode Supabase a affiché ses annonces. Le détail d’une annonce a été capturé sur Android. Le sélecteur de galerie a été ouvert, mais le retour d’une photo dans le formulaire n’a pas été confirmé lors de l’essai. Lors de la coupure Wi-Fi et données mobiles, l’application a affiché l’erreur de connexion. Après restauration et nouvel essai, le marché a chargé la veste en jean hébergée.

Le paquet `org.nativescript.SecondMain.supabase` a été recompilé avec `ns build android` et son identifiant a été confirmé via `aapt dump badging`. L’empreinte est identique à celle de l’APK installé et démarré sur l’AVD. Les variantes locale, présentation et Express/MySQL ont été inventoriées via ADB et leurs APK n’ont pas été touchés. Les autres résultats Android vérifiés dans des parcours antérieurs sont séparés dans le rapport de validation.

### H à L · Rendu scolaire

Le README de l’étudiante reprend son texte transmis, avec des captures Android et deux vues cadrées du vrai tableau de bord Supabase. Les règles de débordement, de galerie et les limites Auth sont distinguées du parcours de démonstration. La connexion MCP en écriture a été déconnectée et retirée de Codex. La connexion en lecture seule reste disponible. Aucun commit ni push.
