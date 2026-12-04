# TerangaEco · Validation et installation

## Technologies et architecture

NativeScript Core 9.1, Angular 22 et TypeScript 6, avec Webpack et Tailwind CSS. Les versions exactes sont verrouillées dans package-lock.json. Le client Android communique par HTTPS directement avec Supabase Auth, PostgreSQL et Storage. Les politiques RLS protègent notamment les conversations, favoris et collections privées. Les adaptateurs Auth et Messages, l’injection de dépendances et les signaux Angular structurent le projet.

Le nom visible est TerangaEco. Le dossier scolaire SecondMain, l’identifiant Android de la version connectée et les références techniques Supabase sont conservés pour les mises à jour et la compatibilité avec les données.

## Installation et lancement

Pour installer le binaire fourni, ouvrir un émulateur Android 7 ou ultérieur puis exécuter :

```powershell
adb devices -l
adb install -r "TerangaEco.apk"
adb shell monkey -p org.nativescript.SecondMain.supabase -c android.intent.category.LAUNCHER 1
```

Pour compiler depuis le sous-dossier SecondMain, installer Node.js 24, JDK 17, Android SDK 36 et NativeScript CLI 9.1.1. Puis :

```powershell
npm ci
ns doctor android
$env:SECONDMAIN_SUPABASE_URL='https://mawfqwprbolgldobhtqg.supabase.co'
$env:SECONDMAIN_SUPABASE_PUBLISHABLE_KEY='<clé publishable fournie par la propriétaire>'
ns build android
```

Les noms de variables historiques sont conservés. La version Supabase nécessite Internet. Les consignes d’installation ne demandent aucune clé privilégiée.

## Limites connues

Récupération par courriel et suppression complète du compte hors périmètre. Notifications dans l’application, messagerie interrogée périodiquement. Inscription sans validation de la propriété du courriel. Les alertes npm relevées auparavant sont documentées dans le rapport de validation. Les données de démonstration hébergées sont fictives.

Le [rapport précédent](VALIDATION-REMISE.md), les [migrations et contrôles Supabase](SUPABASE-MCP-AUDIT.md) et les [crédits des photos](CREDITS-IMAGES.md) détaillent les vérifications avant renommage.

## Validation du 4 décembre 2026

| Étape | Résultat observé |
| --- | --- |
| Compilation depuis le dépôt | `ns build android` réussi. Android SDK 36. |
| Paquet et signature | `aapt dump badging` confirme TerangaEco sur l’application et l’activité de lancement. Paquet `org.nativescript.SecondMain.supabase`. Signature vérifiée par `apksigner`. |
| Installation et session | Mise à jour avec `adb install -r` sur le profil existant. Démarrage à froid. Accueil TerangaEco affiché avec la session et les données hébergées existantes. |
| Navigation Android | Accueil, Marché, Communauté, Inspiration et Profil contrôlés visuellement. Formulaire d’annonce, garde-robe, espace déco, notifications, paramètres et À propos ouverts. Le profil est anonymisé dans la capture et le fil communautaire recadré. |
| Supabase | Connexion de Sophie et Lucie, catalogue à six annonces, contact du fauteuil à 40 $, messages des deux comptes, notifications et fil communautaire contrôlés via API. Aucun projet, schéma ou compte existant recréé. |
| Contrôles antérieurs | Caméra, publication, favoris, messagerie photo, blocage, signalement, création de vêtements, tenues et pièces réalisés avant le renommage. Les écritures de ces parcours n’ont pas toutes été rejouées après le changement de libellé. |

SHA-256 de l’APK livré : `96730E38F55EA7D7A19AFF726541A7D2D9ECA0BAE7A275503422B7556A7DDFC1`. Taille : 112 332 729 octets. Les anciennes mentions dans les données historiques et les identifiants techniques sont conservées pour assurer la continuité.

## Contenu du rendu

```text
300160006/
  README.md
  images/
  SecondMain/
    src/
    App_Resources/
    supabase/
    docs/
    package.json
    package-lock.json
    fichiers de configuration
```

L’archive scolaire est une sélection de remise. Le développement et ses références restent dans le dossier d’origine et dans la sauvegarde externe. `node_modules`, `platforms`, les APK antérieurs, les archives intermédiaires, les journaux et les paramètres secrets sont exclus de la remise. La branche est `main`, le dépôt distant est `CollegeBoreal/INF1083-200-26A-06`, et le dossier SecondMain est encore non suivi. Aucun ajout Git, commit ni push.

### Reproduction et captures

Installation des 852 dépendances depuis le verrou npm dans une copie temporaire propre. `ngc --noEmit` et `ns build android` ont ensuite réussi. La compilation propre ne dépendait pas des répertoires générés du projet original.

Les captures Android référencées sont celles du binaire renommé. La capture des formulaires de connexion et d’inscription sur un profil Android isolé a été bloquée par l’écran noir et les échecs UIAutomator. Les anciennes captures de ces formulaires ne sont pas utilisées. La création d’un nouveau compte n’a pas été réexécutée après renommage. L’affichage du départ, des parcours secondaires et les tests historiques restent documentés séparément. Les deux vues Supabase montrent l’infrastructure conservée.

Aucune ancienne marque ne figure dans les libellés Supabase modifiés. Les noms présents dans les données saisies historiquement, les identifiants de compatibilité et les rapports antérieurs peuvent encore contenir SecondMain.
