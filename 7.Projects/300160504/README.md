# 🏎️ F1 Paddock

**Le classement, le calendrier et la culture de la Formule 1 dans ta poche.**

**Étudiant :** Mounir — 300160504
**Cours :** INF1083 — Projet final
**Établissement :** Collège Boréal

▶️ Le code à exécuter se trouve dans le dossier [`b300160504`](b300160504).

---

## 📝 Résumé

**F1 Paddock** est une application mobile pour les fans de Formule 1. Elle affiche le **vrai classement des pilotes** et le **calendrier de la saison en cours**, chargés en direct depuis une API publique. L'utilisateur peut chercher un Grand Prix par pays ou par ville, tester ses connaissances avec un **quiz F1**, et créer son **profil** avec son écurie préférée. Le profil est sauvegardé sur le téléphone et affiché sur la page d'accueil.

L'application compte **5 pages**, accessibles depuis un **menu tiroir**. Elle réutilise les notions vues dans le cours : navigation, formulaires, HttpClient et RxJS, animations CSS et animations en code.

---

## 🧩 Aspects techniques

### Patron (template)

| Patron | Rôle |
|---|---|
| `@nativescript/template-drawer-navigation-ng` | Application NativeScript + Angular avec un menu tiroir et 5 pages |

```powershell
ns create b300160504 --template @nativescript/template-drawer-navigation-ng
```

### Plugins et bibliothèques

| Plugin / bibliothèque | Utilisation dans l'application |
|---|---|
| `nativescript-ui-sidedrawer` (RadSideDrawer) | Le menu tiroir qui s'ouvre avec ☰ |
| `nativescript-ui-core` | Dépendance du menu tiroir |
| `@nativescript/theme` | Styles de base (barre d'action, tiroir, boutons) |
| `@angular/common/http` + `NativeScriptHttpClientModule` | Appels à l'API F1 |
| `rxjs` (`map`, `catchError`, `throwError`) | Transformer les réponses de l'API et gérer les erreurs |
| `NativeScriptFormsModule` (`ngModel`) | Champ de recherche et formulaire du profil |
| `ApplicationSettings` (`@nativescript/core`) | Sauvegarder le profil sur le téléphone |

### API utilisée

| API | Adresse | Données |
|---|---|---|
| **Jolpica F1** (successeur gratuit d'Ergast, sans clé) | `https://api.jolpi.ca/ergast/f1/current/driverstandings.json` | Classement des pilotes |
| | `https://api.jolpi.ca/ergast/f1/current.json` | Calendrier des Grands Prix |

### Structure du code

| Fichier | Rôle |
|---|---|
| [`app.component.html`](b300160504/src/app/app.component.html) | Le menu tiroir (en-tête F1 Paddock et 5 liens) |
| [`app.module.ts`](b300160504/src/app/app.module.ts) | Ajout de `NativeScriptHttpClientModule` |
| [`shared/f1.service.ts`](b300160504/src/app/shared/f1.service.ts) | **Service** qui appelle l'API et retourne des **Observables** |
| [`home/`](b300160504/src/app/home) | Page **Accueil** avec animation CSS |
| [`browse/`](b300160504/src/app/browse) | Page **Classement pilotes** |
| [`search/`](b300160504/src/app/search) | Page **Calendrier** avec recherche |
| [`featured/`](b300160504/src/app/featured) | Page **Quiz F1** avec animations en code |
| [`settings/`](b300160504/src/app/settings) | Page **Mon profil** |

---

## 📱 Fonctionnalités et aperçu

| 1. Accueil | 2. Menu tiroir |
| --- | --- |
| <img src="images/01-accueil.png" width="260" alt="Accueil"> | <img src="images/02-menu.png" width="260" alt="Menu"> |
| Une voiture 🏎️ traverse la bannière rouge en boucle (**animation CSS** avec `@keyframes`). Quatre tuiles mènent directement aux autres pages. | Le menu `RadSideDrawer` donne accès aux **5 pages**. La page active est surlignée. |

| 3. Classement pilotes | 4. Calendrier |
| --- | --- |
| <img src="images/03-classement.png" width="260" alt="Classement"> | <img src="images/04-calendrier.png" width="260" alt="Calendrier"> |
| Le **classement réel de la saison 2026** est chargé depuis l'API : position, pilote, écurie, nationalité, points et victoires. Le podium est en or, argent et bronze. Le bouton ⟳ recharge les données. | Les **23 Grands Prix** de la saison, avec la manche, le circuit, la ville, le pays et la date. ✅ = course passée, ⏳ = course à venir. |

| 5. Recherche dans le calendrier | 6. Quiz F1 |
| --- | --- |
| <img src="images/05-recherche.png" width="260" alt="Recherche"> | <img src="images/06-quiz.png" width="260" alt="Quiz"> |
| Le filtre agit **pendant la frappe** sur le nom du GP, le pays et la ville. Exemple : « Canada » donne **1 résultat** (Canadian Grand Prix, Montréal). | 5 questions sur la F1, avec le numéro de la question, le score et une **barre de progression**. |

| 7. Bonne réponse | 8. Mauvaise réponse |
| --- | --- |
| <img src="images/07-quiz-bonne.png" width="260" alt="Bonne réponse"> | <img src="images/08-quiz-mauvaise.png" width="260" alt="Mauvaise réponse"> |
| La bonne réponse devient **verte**, le score augmente, et la carte de la question **grossit puis revient** (animation en code avec `view.animate()`). | Le choix faux devient **rouge**, la bonne réponse est montrée en vert, et la carte **tremble** de gauche à droite. |

| 9. Mon profil | 10. Accueil personnalisé |
| --- | --- |
| <img src="images/09-profil.png" width="260" alt="Profil"> | <img src="images/10-accueil-profil.png" width="260" alt="Accueil personnalisé"> |
| L'utilisateur entre son nom et choisit son écurie. **ENREGISTRER** sauvegarde le profil avec `ApplicationSettings`, et les données restent après la fermeture de l'app. | De retour sur l'Accueil, l'application affiche **« Bienvenue, Mounir »** et **« Ton écurie préférée : Ferrari »**. |

---

## 🔌 Le service API (HttpClient + RxJS)

Le service `F1Service` retourne des **Observables**. L'opérateur `map` transforme la réponse de l'API en objets simples, et `catchError` gère les erreurs réseau :

```typescript
getClassementPilotes(): Observable<{ saison: string; manche: string; pilotes: Pilote[] }> {
  return this.http.get<any>(API + '/driverstandings.json').pipe(
    map((rep) => {
      const liste = rep.MRData.StandingsTable.StandingsLists[0]
      return {
        saison: liste.season,
        manche: liste.round,
        pilotes: liste.DriverStandings.map((d: any) => ({
          position: +d.position,
          nom: d.Driver.givenName + ' ' + d.Driver.familyName,
          code: d.Driver.code || '',
          nationalite: d.Driver.nationality,
          ecurie: d.Constructors[0].name,
          points: +d.points,
          victoires: +d.wins,
        })),
      }
    }),
    catchError((err) => throwError(() => 'Impossible de charger le classement'))
  )
}
```

Le composant **s'abonne** (`subscribe`) et met l'écran à jour avec `NgZone` et `ChangeDetectorRef`. Pendant le chargement, un `ActivityIndicator` tourne.

---

## 🎬 Les animations

| Type | Où | Code |
|---|---|---|
| **Déclarative (CSS)** | Accueil, la voiture traverse la bannière | `@keyframes course { 0% { transform: translate(-60, 0); } 100% { transform: translate(360, 0); } }` avec `animation-iteration-count: infinite` |
| **Impérative (code)** | Quiz, la carte réagit à la réponse | `v.animate({ scale: { x: 1.08, y: 1.08 }, duration: 150 })` ou `v.animate({ translate: { x: -15, y: 0 }, duration: 60 })` enchaînés avec `.then()` |

---

## 🖥️ Console

La console de `ns run android` confirme chaque action : le classement reçu (25 pilotes), la recherche « canada » (1 résultat), les réponses au quiz, et le profil enregistré `{"nom":"Mounir","equipe":"Ferrari"}`.

<img src="images/11-console.png" width="700" alt="Console">

---

## ▶️ Installation et exécution

Depuis le dossier du projet, avec l'environnement Android déjà configuré :

```powershell
cd b300160504
npm install
ns run android
```

Une connexion Internet est nécessaire pour les pages Classement et Calendrier.

---

## 📈 Progression dans le cours

Ce projet rassemble ce que j'ai appris dans chaque laboratoire :

| Laboratoire | Ce que j'ai réutilisé dans F1 Paddock |
|---|---|
| [2.NativeScript](../../2.NativeScript/300160504) | `ListView` et liaison de données (ma première liste de pilotes F1) |
| [3.Angular](../../3.Angular/300160504) | Composants, routage, data binding et API REST |
| [4.Forms](../../4.Forms/300160504) | Formulaire (page Mon profil) |
| [5.RxJS](../../5.RxJS/300160504) | Service, `HttpClient`, `Observable`, `map` et `catchError` |
| [6.Animations](../../6.Animations/300160504) | Animations CSS (Accueil) et animations en code (Quiz) |

---

## ✅ Conclusion

F1 Paddock est une application complète de **5 pages** : accueil, classement, calendrier, quiz et profil. Elle utilise des **données réelles** venues d'une API, une **recherche** dynamique, la **sauvegarde locale** du profil et les **deux types d'animations** de NativeScript. Les tests sur l'émulateur Android confirment que chaque page fonctionne : le classement 2026 s'affiche, la recherche « Canada » trouve le bon Grand Prix, le quiz réagit aux bonnes et mauvaises réponses, et le profil enregistré apparaît sur l'accueil.

Une amélioration possible serait d'ajouter une page de détail pour chaque pilote, avec ses résultats course par course.
