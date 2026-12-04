# Audit final de TerangaEco · 4 décembre 2026

## Résumé en cinq lignes

1. **Oui, avec réserves**, pour une démo centrée sur le catalogue, le fauteuil et les écrans déjà vérifiés.
2. Les cinq onglets, le catalogue hébergé et la restauration d’une session existante ont été observés sur Android.
3. Le contact Sophie–Lucie et les messages des deux participants ont été contrôlés par API sur la fiche du fauteuil.
4. Le dernier audit RLS confirmé est daté du 3 décembre. Le renouvellement OAuth empêche de produire un nouvel inventaire complet.
5. Les écritures du parcours complet n’ont pas été rejouées sur Android pendant la phase en lecture seule. Quatre captures restent absentes du README de remise.

## Problèmes et décisions

| ID | Gravité | Où | Constat | Action et risque |
| --- | --- | --- | --- | --- |
| A1 | MINEUR | Communauté | Android affichait une date comme Thu Dec 03 2026 malgré le choix de langue. | Correction locale en ISO AAAA-MM-JJ. Risque faible, seul le rendu de la date change. |
| A2 | IMPORTANT | Émulateur | UIAutomator et le changement de profil ont déjà bloqué. La session active reste le chemin de démonstration le plus stable. | Aucun changement de l’AVD dans l’audit. |
| A3 | IMPORTANT | Supabase MCP | La lecture seule est configurée mais le renouvellement OAuth échoue. La connexion en écriture est absente. | Réautoriser uniquement la lecture lors d’un audit futur. |
| A4 | IMPORTANT | Marché et messages | Nom générique du vendeur et du correspondant à certains endroits. Le profil vendeur est chargé par une requête séparée. | Correction reportée. Modifier la manière de charger les identités demande de retester les droits et les cas d’erreur. |
| A5 | MINEUR | Catalogues et fil | Des titres ou textes de données fictives contiennent l’ancien nom. Les identifiants techniques historiques restent requis. | Conserver les données pendant la démo. Un changement de contenu historique relève d’une décision séparée. |
| A6 | IMPORTANT | Dépendances | Audit npm : 7 alertes modérées et 1 élevée. | Aucune mise à niveau. Validation de compatibilité Angular/NativeScript requise avant modification. |
| A7 | IMPORTANT | README | Connexion, inscription, messagerie et tenue sans capture actualisée. | Reporter la prise d’images au prochain essai stable sur un compte de test. |
| A8 | IMPORTANT | Garde-robe, Storage et médias | Galerie après sélection et collecte des objets sans référence encore à confirmer intégralement. | Aucune purge. Toute correction de conservation ou suppression demande une validation distincte. |
| A9 | IMPORTANT | Récupération de compte | Courriel réellement remis, compte supprimé et push hors périmètre de démo. | Présenter le périmètre actuel sans promettre ces parcours. |

## Parcours et preuves

| Fonctionnalité | À l’écran pendant cet audit | API pendant cet audit | Preuve et contexte |
| --- | --- | --- | --- |
| Inscription, connexion, déconnexion, reconnexion | Non rejouées. Le compte actif a été préservé. | Connexion des deux comptes fictifs vérifiée. | Rapport antérieur pour les actions Android. |
| Restauration après arrêt complet | Réussie avec le compte actif. | Sans objet. | [Accueil restauré](preuves/validation-audit-terangaeco/session-restauree.png). |
| Accueil | Nouveautés, catégories et onglets affichés. | Catalogue hébergé vérifié. | [Accueil](preuves/validation-audit-terangaeco/accueil.png). |
| Marché | Catalogue affiché. Création, modification, suppression et favoris non rejoués pendant cet audit. | Les six annonces de Sophie et le fauteuil à 40 $ sont présents. | [Marché](preuves/validation-audit-terangaeco/marche.png). Les essais antérieurs couvrent caméra et ajout/retrait de favoris. |
| Contact, texte, photo, blocage et signalement | Écritures non rejouées pendant cet audit. | Contact sur la fiche 11 et lecture des messages des deux participants vérifiés. | Essais antérieurs Android disponibles pour la photo, le blocage et le signalement. |
| Communauté | Affichage vérifié et date anglaise reproduite. Publication, commentaires, réactions et sauvegarde non rejoués. | Fil hébergé non vide. | [Communauté avant correction](preuves/validation-audit-terangaeco/communaute.png). |
| Inspiration | Écran ouvert. Créations non rejouées. | Aucun nouveau test d’écriture. | [Inspiration](preuves/validation-audit-terangaeco/inspiration.png). Le rapport antérieur couvre vêtement, tenue et pièce. |
| Profil et notifications | Écrans ouverts. Modification de profil et marquage comme lu non rejoués. | Notifications vérifiées pour Sophie et Lucie. | [Notifications](preuves/validation-audit-terangaeco/notifications.png). |
| Coupure Internet | Non rejouée. | Sans objet. | Échec contrôlé puis retour du catalogue dans le rapport antérieur. |

## RLS, données et sécurité

- Le [catalogue du 3 décembre](CATALOGUE-SUPABASE-DEMO.md) énumère les règles par table et leurs prédicats. RLS est active sur les 21 tables publiques relevées et sur storage.objects. La table historique supplémentaire est public.presentation_pairs. Elle n’a aucune politique de lecture directe dans ce relevé.
- `USING(true)` ou une lecture large peut être prévue pour un fil communautaire destiné aux membres. Sur une politique SELECT, l’absence de WITH CHECK est normale. Les droits effectifs dépendent également des autorisations SQL et des RPC.
- Les migrations versionnées configurent le search_path et dérivent l’acteur de auth.uid() pour les RPC publiques sensibles. Les fonctions auxiliaires et déclencheurs peuvent recevoir l’acteur d’une fonction appelante ou de NEW. L’inventaire actuel de toutes les fonctions déployées n’a pas pu être confirmé après l’échec OAuth.
- Le dernier inventaire confirme un compartiment privé, plafonné à 4 Mo, avec JPEG, PNG et WebP autorisés. La politique d’écriture et la validation de pièce jointe sont détaillées dans les migrations 005 et 006.
- Les refus de lecture/écriture de fils, de modification d’annonces et d’accès transversal aux favoris, notifications, garde-robe, inspirations et photos privées sont documentés dans les lots de tests antérieurs. Un troisième compte n’a pas été réutilisé dans cet audit. Aucun refus nouveau n’est attribué à ce lot.
- Les six annonces de Sophie et le fil correspondant ont été relus via REST. Les décomptes actuels d’objets non référencés, de données fictives résiduelles et d’invitations historiques restent inconnus. Les quatre anciennes images de Sophie ont été conservées au changement du catalogue.
- Le ZIP scolaire compte 264 fichiers et douze captures référencées. CRC valides, aucune dépendance générée, archive imbriquée, APK, fichier .env ou motif de clé privée, JWT ou secret reconnu. Le contrôle textuel du projet a repéré un fichier d’exemple déjà identifié comme tel. Ce contrôle par motifs ne vaut pas preuve exhaustive sur les binaires ou l’historique Git.

## Corrections et prudence pour l’oral

`src/app/pages/community/community.state.ts` formate la date sans dépendre de la langue du moteur Android. `SUIVI_PROJET.md` et ce rapport consignent les résultats. Aucune nouvelle fonctionnalité, migration ou suppression Storage.

- Dire « Les filtres s’appliquent au catalogue chargé », car le client ne parcourt pas l’intégralité de la base à chaque frappe.
- Dire « La décoration suggère des articles selon l’ambiance et des règles prédéfinies », sans présenter une analyse de photo.
- Dire « Les notifications apparaissent dans l’application » et « Les messages s’actualisent périodiquement ».
- Éviter une réinscription en direct, la galerie, la récupération de compte, la suppression du compte, les tests de modération et le changement de profil Android pendant la présentation. Une publication déjà prête et le fil existant sont préférables si le temps est court.

## Démo de cinq minutes

1. **0:00–0:45** · Ouvrir l’Accueil connecté, présenter le nom et les cinq onglets.
2. **0:45–1:45** · Ouvrir le Marché, trouver le Fauteuil beige de Sophie à 40 $ et montrer la fiche.
3. **1:45–2:45** · Avec Lucie, ouvrir le contact et le fil préparé. Identifier un message de chaque participante.
4. **2:45–3:40** · Montrer la communauté et une publication déjà prête.
5. **3:40–5:00** · Ouvrir Inspiration puis Profil. Expliquer le compartiment privé et les limites de la démo.

## Références de livraison

- Archive examinée : `C:/Users/HP/Documents/TerangaEco-remise-2026-12-04/TerangaEco-projet-scolaire.zip`.
- Sauvegarde : `C:/Users/HP/Documents/TerangaEco-audit-2026-12-04-161342/SecondMain-avant-demo-2026-12-04-161341.zip`.
- Historique : [Validation précédente](VALIDATION-TERANGAECO.md) et [Audit Supabase](SUPABASE-MCP-AUDIT.md).

## Résultat de la correction

- `ns build android`, vérification de signature et `adb install -r --user 0` réussis. Après démarrage à froid, la session existante a été retrouvée. Android affiche désormais `2026-12-03` dans le fil. [Preuve après correction](preuves/validation-audit-terangaeco/communaute-apres-correction.png).
- Marché : le premier essai de saisie automatisée a produit `FFauteuil` et zéro résultat. La saisie corrigée `Fauteuil` a rendu une annonce. Le détail avec photo et 40 $ a été confirmé. Le panneau Filtres s’ouvre. Les résultats des combinaisons prix, ville et état restent non testés. [Recherche](preuves/validation-audit-terangaeco/recherche-terme-corrige.png) · [Détail](preuves/validation-audit-terangaeco/detail-fauteuil.png).
- `adb logcat -d -s AndroidRuntime JS` contient les annonces de mode développement Angular et des exceptions fatales anciennes attribuées au lanceur Android. Aucun crash applicatif n’a été observé pendant l’installation et l’affichage de la correction. Les journaux mélangés n’attestent pas l’absence d’erreur sur tous les parcours.
- API après correction : connexion Sophie et Lucie, six annonces, ouverture de la conversation et lectures des messages des deux participants vérifiées.

APK corrigé : `C:/Users/HP/Documents/TerangaEco-correction-2026-12-04-161757/TerangaEco-2026-12-04-161757.apk`. Taille 112 332 729 octets. SHA-256 `A1A9F5E2DA6F50D96271290132C3A16E90F93DEC1A042A7B150E20BE0362B56F`. Le ZIP scolaire inspecté correspond à la livraison précédente.

```powershell
adb install -r "C:\Users\HP\Documents\TerangaEco-correction-2026-12-04-161757\TerangaEco-2026-12-04-161757.apk"
adb shell monkey -p org.nativescript.SecondMain.supabase -c android.intent.category.LAUNCHER 1
```
