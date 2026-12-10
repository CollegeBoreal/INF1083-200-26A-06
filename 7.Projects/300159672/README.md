# 300159672 — Ahmad Travel

**Cours :** INF1083 — Développement d'applications
**Étudiant :** Amadou Sow (300159672)
**Projet :** `b300159672` (NativeScript + Angular)
**Environnement :** macOS, Visual Studio Code, simulateur iOS

## 1. Présentation

Ahmad Travel est la version mobile de mon site web d'agence de voyage. L'application garde les couleurs du site (orange `#ff7a00` et gris) et elle est organisée en trois onglets : **Accueil**, **Destinations** et **Contact**.

### Problème résolu

Aujourd'hui, la plupart des gens préparent leurs voyages sur leur ordinateurs. Sur un site web classique, il faut souvent passer par plusieurs pages pour trouver une destination, comparer les offres et contacter l'agence. Ahmad Travel regroupe tout au même endroit : le client choisit un pays, découvre les offres, réserve son voyage et reçoit un numéro de confirmation, directement sur son téléphone.

### Objectifs de l'application

- Permettre au client de **trouver rapidement une destination** parmi les 195 pays du monde, grâce à la recherche.
- Présenter clairement les **offres de l'agence** et leurs avantages.
- Permettre de **réserver un voyage** avec un formulaire vérifié, qui évite les erreurs (e-mail invalide, date passée, champ vide).
- Offrir un moyen simple de **contacter l'agence**.
- Donner à l'agence une image **moderne et professionnelle**.

### Public visé

- Les familles et les groupes d'amis qui préparent un voyage.
- Les personnes qui veulent un voyage sur mesure.
- Les clients qui préfèrent utiliser leur téléphone plutôt qu'un ordinateur.

### Objectifs pédagogiques

Ce projet m'a permis de mettre en pratique les notions vues dans le cours INF1083 : la navigation par onglets, les composants NativeScript, l'affichage d'une longue liste avec `ListView`, la recherche, les formulaires avec validation en TypeScript, et l'organisation d'un projet Angular en modules et services.

## 2. Création du projet

J'ai créé le projet avec le modèle à onglets NativeScript Angular :

```bash
cd ~/Developer/INF1083-200-26A-06/7.Projects/300159672
ns create b300159672 --template @nativescript/template-tab-navigation-ng
cd b300159672
ns run ios
```

![Projet créé](images/01-projet-cree.png)

## 3. Fonctionnalités

### Accueil

La page d'accueil reprend la bannière de mon site et présente les trois étapes : **Planifier**, **Organiser** et **Voyager**. Chaque étape ouvre une page de détail, avec un bouton « Voir nos destinations » qui mène à l'onglet Destinations.

![Accueil](images/02-accueil.png)

### Destinations — Pays du monde

- Liste des **195 pays**, triés par ordre alphabétique (les accents sont ignorés, donc « États-Unis » est bien rangé dans les E).
- Le drapeau de chaque pays est calculé à partir de son code ISO (`drapeauDe()` dans `shared/pays.ts`).
- Un monument est affiché pour 46 pays (Tour Eiffel, Tour CN, Statue de la Liberté…).
- Une **barre de recherche** filtre la liste à chaque lettre tapée.
- Toucher un pays ouvre le formulaire de réservation avec ce pays déjà rempli.

![Pays du monde](images/03-pays-du-monde.png)

### Destinations — Nos offres et réservation

Trois offres sont proposées : **Partez en famille**, **Partez entre amis** et **Voyage sur mesure**. Le bouton « Plus d'infos » affiche les avantages de l'offre, et le bouton « Réserver » ouvre le formulaire.

![Nos offres](images/04-nos-offres.png)

Le formulaire demande le prénom, le nom, l'e-mail, le nombre de voyageurs, le pays actuel, le pays et la ville de destination, et la date de départ. La méthode `confirmer()` vérifie chaque champ (e-mail valide, au moins 1 voyageur, date au format JJ/MM/AAAA et pas dans le passé). Si tout est correct, un bandeau vert affiche un **numéro de réservation** (AT-1001, AT-1002…) et la réservation est ajoutée à la liste « Mes réservations ».

![Réservation confirmée](images/05-reservation-confirmee.png)

### Contact

Le formulaire de contact demande le prénom, le nom, l'e-mail et le numéro de téléphone. Les champs sont vérifiés avant l'envoi, puis un bandeau vert confirme la demande.

![Contact](images/06-contact.png)

## 4. Technologies

- NativeScript et Angular (versions dans `package.json`)
- Composants utilisés : `TabView`, `ListView`, `ScrollView`, `GridLayout`, `TextField`, `Button`, `Image`
- Navigation avec des `page-router-outlet` nommés (un par onglet) et un `TabService` pour changer d'onglet
- Aucun plugin supplémentaire. Les réservations sont simulées : elles ne sont pas envoyées à un serveur.


### Données de l'application

L'application n'utilise pas d'API : les 195 pays et les offres sont stockés dans le code (`shared/pays.ts` et `browse.component.ts`). L'application est donc rapide et fonctionne même sans Internet. Les réservations et les demandes de contact sont vérifiées puis confirmées à l'écran, mais elles ne sont pas envoyées à un serveur.

## 5. Lancer l'application

```bash
cd 7.Projects/300159672/b300159672
npm install
ns run ios
```

## 6. Difficultés rencontrées

- **Erreurs de compilation** : Angular ne connaissait pas le type de `$event` sur les composants NativeScript, ce qui donnait 15 erreurs de compilation. J'ai utilisé `$any($event).value` et j'ai séparé la liaison `selectedIndex` du `TabView`. La compilation n'a plus aucune erreur.
- **Tri des pays** : sur l'appareil, « États-Unis » apparaissait après « Z ». J'ai écrit une fonction `cle()` qui retire les accents avant de trier.
- **Vues vides** en passant de « Pays du monde » à « Nos offres » : j'ai gardé les deux vues dans la page et je les affiche ou les cache avec `opacity`.

## Améliorations possibles

- Relier les réservations et le formulaire de contact à une API, comme dans le lab RxJS avec `HttpClient`, pour enregistrer les demandes sur un serveur.
- Ajouter une connexion client pour retrouver ses réservations.
- Ajouter le paiement en ligne et l'envoi d'un e-mail de confirmation.
- Afficher les prix et les dates disponibles pour chaque offre.

## 7. Conclusion

Ce projet m'a permis de transformer mon site web en application mobile. J'ai appris à organiser une application en onglets, à afficher et filtrer une longue liste, à valider des formulaires en TypeScript et à corriger les erreurs de compilation Angular.
