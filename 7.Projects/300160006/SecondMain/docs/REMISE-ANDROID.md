# SecondMain · installation et essai

SecondMain facilite la réutilisation d’articles. Ses cinq onglets sont Accueil, Marché, Communauté, Inspiration et Profil.

1. Sur Android 7 ou ultérieur, installez l’APK Supabase. Sur un émulateur, utilisez `adb install -r SecondMain-Supabase.apk`.
2. Avec Internet, créez un compte fictif distinct et choisissez un mot de passe de douze caractères ou plus. L’inscription du projet ne demande pas de confirmation par courriel.
3. Publiez une annonce avec une photo, puis connectez-vous avec un deuxième compte fictif pour l’ajouter aux favoris et contacter le vendeur. Dans la conversation, essayez le texte et une photo. Testez les publications, les vêtements et les ambiances depuis leurs onglets. Les notifications sont accessibles depuis les paramètres du profil.
4. Pour examiner les fonctionnalités locales sur des exemples, compilez sans les variables Supabase. Les exemples et les comptes de démonstration restent propres au mode local.

## Compiler

Installer Node.js 24, le JDK 17, le SDK Android API 36 et la CLI NativeScript. La clé publishable doit être obtenue auprès du propriétaire du projet.

```powershell
npm.cmd ci
$env:SECONDMAIN_SUPABASE_URL='https://mawfqwprbolgldobhtqg.supabase.co'
$env:SECONDMAIN_SUPABASE_PUBLISHABLE_KEY='CLE_PUBLIQUE_A_REMPLACER'
ns.cmd build android
adb install -r platforms/android/app/build/outputs/apk/debug/app-debug.apk
```

Le mode Supabase utilise l’identifiant `org.nativescript.SecondMain.supabase`. Il appelle l’API hébergée directement. Retirer les deux variables pour compiler la démonstration.

Les non-lus sont propres à l’appareil. Les messages sont actualisés par des requêtes périodiques. Les notifications sont consultables dans l’application. La suppression du compte reste à connecter. La récupération par code requiert un modèle de courriel Supabase compatible et un relais autorisé.
