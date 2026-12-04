# Validation de SecondMain · 3 décembre 2026

Le livrable présente une **version Supabase partielle**. Le projet scolaire demande un dossier portant l’identifiant étudiant, un README, un dossier d’images, la liste des patrons et plugins employés, et au moins trois pages. L’archive suit cette structure et l’application conserve ses cinq onglets.

## Réalisé

- Les écrans d’inscription et de connexion utilisent Supabase Auth avec la session principale de l’application. Les jetons de session sont conservés avec Android Keystore et l’adaptateur renouvelle le jeton lorsque nécessaire.
- Le catalogue, les catégories et le profil textuel passent par PostgREST. Le texte de messagerie s’appuie sur les fonctions SQL existantes. La messagerie principale peut lister les fils autorisés et donne accès au contact depuis l’annonce, sans demander le code de jumelage. La lecture des photos existantes suit les politiques de Storage. Le compteur de lecture est local à l’installation.
- Le code et les chemins des services Express historiques ont été conservés dans la sauvegarde. L’APK Supabase utilise uniquement l’URL hébergée et une clé publishable configurée à la compilation.

## Tests exécutés

| Vérification | Résultat |
| --- | --- |
| Angular | `ngc --noEmit` a réussi dans le dossier de travail. |
| NativeScript Android | Compilation réussie. APK de débogage signé v2, API minimale 24, cible 36 et identifiant `org.nativescript.SecondMain.supabase`. Installation ADB réussie. |
| API Supabase | Trois comptes fictifs ont obtenu une session dès l’inscription. Deux clients ont échangé un message chacun et le compte tiers a obtenu zéro ligne au moment de lire le fil. Son envoi a reçu HTTP 403. Le test utilisait le jumelage de présentation pour créer le fil de contrôle. |
| Migrations | Les deux migrations du 3 décembre étaient déjà appliquées et attestées dans l’audit MCP. Le rattrapage proposé pour les quatre comptes historiques a été exécuté deux fois dans PostgreSQL isolé avec des comptes fictifs, en préservant le profil existant. Ce script reste en attente d’application sur Supabase. |
| Dépendances | `npm audit --omit=dev` signale sept alertes modérées et une élevée. Les avis élevés du routeur concernent Angular SSR sur Node. L’APK est un client natif. La mise à niveau n’a pas été incluse dans cette compilation. [Avis Angular](https://github.com/angular/angular/security/advisories/GHSA-62vg-58rm-qff7) |

## En attente

Écritures d’annonces, favoris, communauté, garde-robe et décoration hébergées, envoi de photos, notifications, blocage et signalement depuis Android, lecture synchronisée entre installations et Realtime. La suppression du compte Auth demande une fonction privilégiée et un parcours d’autorisation serveur. La récupération par code est préparée côté client et requiert une configuration de courriel compatible. La publication d’annonces et les envois de photos restent hors des tests de bout en bout. Aucun abonnement, serveur personnel ni projet Supabase supplémentaire n’a été créé.

Le [guide Android](REMISE-ANDROID.md) détaille les essais possibles. Le [rapport RLS](SUPABASE-MCP-AUDIT.md) retrace les migrations appliquées et les contrôles hébergés. Le [guide oral](PRESENTATION-ORALE.md) présente l’architecture et les modèles.

## Validation Android et installation propre

L’installation de l’APK sur le profil de test Android a réussi et l’écran de connexion s’est affiché. Une alerte système de l’émulateur a interrompu le pilotage de l’interface. Après redémarrage, ADB a signalé l’émulateur hors ligne. La capture 00 documente cet incident. L’inscription, la connexion, les cinq onglets, la persistance après redémarrage, le changement de mot de passe et la récupération par code restent à valider dans l’interface Android. Les contrôles de messagerie et d’isolation ci-dessus ont été réalisés directement sur l’API.

L’installation des dépendances à partir du verrouillage npm a réussi dans une copie propre à partir du cache local. La compilation Android indiquée ci-dessus a été exécutée depuis le dossier de travail.

## Reprise de finalisation · 3 décembre 2026

| Vérification | Résultat |
| --- | --- |
| MCP Supabase en lecture seule | Réponse reçue. Les deux premières migrations restent présentes. Quatre comptes historiques restent sans profil. Le MCP en écriture demande une autorisation OAuth distincte. |
| Communauté texte et favoris | Migration proposée et adaptateur Angular compilés. PostgreSQL isolé, avec trois comptes fictifs et un visiteur anonyme. Publication, commentaire, réaction, compteur, masquage sans effacement, absence de lecture des favoris d’un tiers et refus de modification par un autre compte vérifiés. Le lot doit encore être appliqué puis testé sur Supabase et Android. |
| Mot de passe | Changement vérifié sur Supabase Auth avec un compte fictif. Ancien mot de passe refusé et nouveau accepté. Récupération par code et changement depuis l’interface Android non exécutés. |
| Émulateur | Après reprise et démarrage de l’APK existant, les écrans Connexion et Inscription ont été capturés sur le profil Android de test. UIAutomator sort avec le code 137 et la saisie tactile par ADB a expiré. L’inscription dans l’interface et le parcours des cinq onglets restent à valider. |
| Audit npm | Huit alertes Angular examinées. La proposition npm indique 22.3.2 alors que le projet fixe la série 22.0.x. Version et verrouillage conservés faute de validation Android complète de la mise à niveau. |
| Dépôt scolaire | Branche locale main et branche par défaut main sur origin, vérifiée par ls-remote. Les fichiers sont dans le dossier d’origine, encore non suivis par Git. Un contrôle des textes candidats au dépôt a relevé uniquement des valeurs d’exemple. Aucun ajout à l’index, commit ou push. |

Le rattrapage des profils et la migration Communauté/Favoris restent dans `supabase/proposed`. L’archive et l’APK de la livraison partielle sont conservés. Les annonces et transferts de photos, la garde-robe et la décoration hébergées, la messagerie photo, les notifications, les blocages, les signalements et la suppression de compte restent à terminer.

## Résultat de la reprise OAuth

Le blocage d’autorisation est levé. Le rattrapage des quatre profils historiques et le lot Communauté et Favoris sont appliqués sur Supabase. Les tests RLS transactionnels avec trois comptes fictifs et la comparaison des données préexistantes sur 21 tables ont réussi. Voir le [détail dans l’audit MCP](SUPABASE-MCP-AUDIT.md).

## Émulateur Pixel_Android_36 · 3 décembre 2026

ADB ciblait bien Pixel_Android_36 sur emulator-5554. Avant redémarrage, le panneau de notifications détenait le focus et les journaux enregistraient des ANR de services Google. Après un redémarrage Android, ADB est resté hors ligne au-delà du délai de contrôle. L’AVD a été arrêté par sa console et relancé à froid, avec 3 Go de RAM et SwiftShader pour la session, sans effacement ni chargement d’instantané.

Pendant le démarrage à froid, le journal Android a identifié un ANR du service Keyguard de System UI après 22 858 ms. L’alerte système a été capturée. Sa fermeture a arrêté le processus bloqué et Android a relancé System UI. Le retour d’ADB, le démarrage Android et le profil de test 12 ont été vérifiés. Ces blocages expliquent la perte de focus et les lenteurs des commandes tactiles. Les essais UIAutomator ont produit un dépassement de 30 secondes et une sortie 137. Le processus responsable de cette terminaison n’a pas été identifié. Après récupération, UIAutomator a de nouveau retourné un arbre de 33 nœuds.

La compilation Angular et la compilation NativeScript Android ont réussi. L’APK Supabase a été installé en mise à jour sur le profil 12. Empreinte SHA-256 de cette compilation : `33B90B5E239DA1DE5A359D72DF294F93E51CF24047DFBC287C9F7D612BA76872`.

Les autorisations réseau INTERNET et ACCESS_NETWORK_STATE sont accordées. Android résout les intentions de capture et d’ouverture d’images vers Camera et DocumentsUI. SecondMain délègue la capture et la sélection à ces applications. Aucun accès global à la galerie n’est requis par ce parcours. Cette vérification porte sur la disponibilité des intentions et des autorisations.

La saisie des cinq champs d’inscription a réussi par ADB, avec environ 3 à 7 secondes par champ. L’inscription depuis Android a abouti à l’accueil. Un contrôle indépendant sur l’API Supabase a validé la publication texte, le commentaire, la réaction et leur lecture par un autre compte fictif. Le marché n’a retourné aucune annonce disponible pour ce contrôle, ce qui a empêché l’essai de création d’un favori et du contact depuis une annonce.

Les cinq onglets ont ensuite été ouverts depuis l’APK installé et identifiés par leur contenu. Les captures `30-*` documentent Accueil, Marché, Communauté, Inspiration et Profil. Le compte fictif a retrouvé sa session après arrêt et redémarrage du processus. Une relance Android intermédiaire avait affiché une page blanche avant qu’un lancement à froid de l’application ne rétablisse l’interface. Le fil Communauté a affiché la publication, la réaction et le compteur de commentaire issus du contrôle API. L’écran Favoris s’est ouvert et le bouton Retour Android a ramené à l’accueil.

Le bouton de déconnexion a ramené le compte fictif vers la page Connexion. Une publication texte créée depuis le formulaire Android est apparue dans le fil. L’option Android d’affichage du clavier visuel en présence d’un clavier matériel est passée de 0 à 1 pour le profil de test 12. Gboard a ensuite été affiché et capturé. Deux tentatives automatisées de connexion ont été rejetées par la validation de formulaire. Le contrôle visuel a montré que la seconde séquence de saisie avait laissé le focus sur le courriel. Le scénario de reprise contrôle le focus du champ avant d’envoyer les frappes.

| Parcours final | Résultat |
| --- | --- |
| Connexion | Réussie depuis Android après vérification du focus du courriel et du mot de passe. Retour à l’accueil d’un second compte fictif. |
| Messagerie texte | Le fil a été préparé depuis l’API avec deux comptes fictifs. Android a affiché le message entrant et le badge non lu, puis a envoyé une réponse. La réponse a été retrouvée dans Supabase par une lecture indépendante. Le bouton Retour Android a ramené à la liste. |
| Favoris | Écran accessible depuis Android. Ajout et retrait depuis une annonce non exécutés, faute d’annonce disponible dans le catalogue pendant le test. |
| Appareil photo et galerie | Applications Android associées aux intentions détectées. Capture et sélection complètes non exécutées dans ce contrôle. |
| Démarrage | Le froid de l’AVD a duré environ 111 secondes. Un démarrage ultérieur de l’application a rétabli l’interface après l’écran blanc. La stabilité sur de futurs redémarrages n’a pas été mesurée. |

Captures de preuve dans `validation-emulateur-supabase`. Aucun changement de code, de design ou d’architecture, aucun effacement des données de l’AVD, aucun commit ni push.

## Parcours hébergés après les migrations 005 à 010

- **Compilation** · Angular et NativeScript Android réussis après correction de la lecture asynchrone des photos de vêtements. APK de débogage signé v2 et installé par mise à jour sur le profil 12. SHA-256 `7C5B6FCFF3352131189A8C7FEDA19A093AA04A5203F959BC085284A3EFD553E9`.
- **Supabase Storage et marché** · JPEG réel transféré. Photo de brouillon inaccessible à un autre compte. Photo publiée lisible. Modification et masquage de l’annonce refusés à un tiers. Favori visible uniquement pour le membre qui l’a créé.
- **Communauté et messagerie** · Photo communautaire publiée et lue. Contact direct via l’annonce. Photo de conversation lisible par les deux participants et refusée pour le troisième compte. Après blocage, texte et photo refusés. Signalement accepté pour le participant.
- **Notifications** · Création d’une notification de message et lecture par son destinataire vérifiées sur le serveur. Compte tiers sans notification. Déclencheurs pour commentaires et réactions et protection du marquage comme lu vérifiés sur PostgreSQL isolé.
- **Collections et profil** · Vêtement avec photo, tenue, pièce avec photo et ambiance enregistrée sur Supabase. Les lectures de vêtements, tenues, pièces et ambiances de l’autre compte sont vides. Les photos privées de vêtement, pièce et profil sont refusées à un tiers.
- **Limites connues** · La suppression Auth en libre-service et la réception effective d’un code de récupération restent à terminer. Les anciens objets remplacés et les uploads dont l’association échoue restent dans le stockage privé. La messagerie actualise par polling et les notifications sont intégrées à l’application.

### Android et absence de serveur local

Après installation, le DNS de l’AVD échouait aussi pour des domaines hors application. La résolution Supabase a repris après le redémarrage de l’émulateur avec des résolveurs DNS explicites. Android a affiché les annonces et leurs JPEG hébergés sans URL d’API locale dans la configuration de compilation et sans redirection ADB active. L’alerte System UI réapparue pendant le démarrage a été fermée et le profil de test déverrouillé.

| Parcours Android | Résultat |
| --- | --- |
| Marché et favoris | Annonce avec photo hébergée affichée. Ajout aux favoris puis retrait réussis. |
| Contact depuis la fiche | Ouverture de la conversation et du champ de composition réussie. |
| Communauté avec photo | Publication et photo hébergées affichées. |
| Garde-robe, décoration et notifications | Écrans ouverts et capturés. Les créations et vérifications d’isolation détaillées ci-dessus ont été réalisées sur l’API hébergée. |

Les captures de cette compilation sont dans `validation-finalisation-supabase`. Les fichiers de développement sont dans `7.Projects/300160006/SecondMain` du dépôt scolaire, branche `main`. La livraison antérieure est conservée séparément.

La caméra Android a été ouverte depuis Nouvelle annonce. La photo a été récupérée dans le formulaire, prévisualisée puis publiée avec l’annonce fictive « Annonce photo Android ». L’annonce est apparue dans le marché après relecture des données hébergées.

Une deuxième capture caméra réalisée depuis la conversation Android est revenue dans l’application et est apparue comme photo envoyée après transfert Supabase. La photo privée et le refus d’accès d’un troisième compte ont également été testés directement sur l’API, avec un fil distinct.

Depuis Inspiration sur Android, un vêtement a été créé avec une photo de la caméra, puis sélectionné et enregistré dans une tenue. Une pièce a aussi été créée avec la caméra et une ambiance a été enregistrée. Les éléments étaient visibles après la relecture des données. La deuxième connexion indépendante utilisée par le test Supabase a confirmé l’isolation de ces types de ressources.

Après une dernière recompilation pour corriger le libellé de confirmation du signalement, le nouvel APK a été installé. Android a confirmé le blocage du compte fictif, la réapparition du champ de message après déblocage et l’enregistrement d’un signalement. Les captures 20 et 21 proviennent de ce dernier APK. Empreinte SHA-256 de l’APK livré `35687523B648ED5A6B64D75CF2326955E36343227BC273B175374CE09A02C685`.

La caméra a été utilisée de bout en bout. La sélection de galerie, la suppression Auth, la récupération réelle par code et la réception d’une nouvelle notification dans l’interface Android figurent parmi les parcours encore à valider. Le contrôle des notifications côté Supabase et l’ouverture de l’écran Android ont réussi.

### Présentation INF1083

La démo dispose désormais de quatre annonces hébergées avec photos et vendeuse fictive valide. L’API a confirmé le contact et les deux sens des messages sur une annonce de Sophie, ainsi que l’isolation du fil pour un troisième compte. Sur Android, le détail d’une annonce et la récupération du catalogue après coupure Internet ont été observés. Le sélecteur de galerie s’est ouvert. Le retour de la photo sélectionnée dans le formulaire reste à vérifier. Voir le [scénario, les limites et le tableau des visuels](DEMO-SCOLAIRE.md).
