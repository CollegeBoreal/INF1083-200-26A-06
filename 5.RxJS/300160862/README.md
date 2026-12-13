
# TP05 — RxJS

**Yamna Cherif — 300160862**  
INF1083 — Développement d’applications, Collège Boréal

## Objectif

Utiliser RxJS dans une application NativeScript Angular pour rechercher un pays à partir de sa capitale. L’application comporte les onglets **Home**, **Browse** et **Search**.

## Fonctionnement

Dans l’onglet **Search**, `ngModel` relie le champ **Capital** à la saisie. Lorsque l’utilisateur appuie sur **Search**, `ApicallService` interroge l’API avec `HttpClient`. RxJS transforme la réponse en `Observable<Country[]>`. La liste affiche le nom du pays et sa capitale.

## Lancement sur Android

1. Démarrer un émulateur Android depuis **Device Manager** dans Android Studio.
2. Ouvrir un terminal dans `b300160862` et exécuter les commandes suivantes.

```powershell
npm install
ns devices
ns run android
```

La capture montre que NativeScript a préparé l’application et l’a synchronisée avec l’émulateur Android `emulator-5554`.

<img width="1920" height="1080" alt="image(20261212-232536)" src="https://github.com/user-attachments/assets/ad0daf9f-9e1c-48da-836a-2fa4c34a9165" />


## Test de recherche

Dans l’onglet **Search**, j’ai saisi `ottawa` dans le champ **Capital**, puis j’ai appuyé sur **Search**. L’application a affiché **Canada** et **Ottawa**.

<img width="1920" height="1080" alt="image(20261212-235242)" src="https://github.com/user-attachments/assets/29bbea4e-ef42-482b-b02b-d00913bee07b" />
