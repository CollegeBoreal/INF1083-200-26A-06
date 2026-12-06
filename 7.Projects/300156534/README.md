# 🌍 Travel Explorer 2.0

**Explorez le monde, découvrez de nouvelles destinations et préparez votre prochain voyage.**

**Étudiant :** Salhi Oualid — 300156534  
**Cours :** INF1083 — Projet final  
**Établissement :** Collège Boréal

## Présentation de l’application

Travel Explorer 2.0 est une application mobile destinée aux personnes qui souhaitent découvrir le monde et organiser leurs voyages. Elle rassemble dans une interface moderne et intuitive des informations touristiques, des outils de recherche et des fonctionnalités de planification.

L’utilisateur peut explorer 20 destinations, découvrir des villes selon ses centres d’intérêt, enregistrer ses lieux préférés et estimer le coût de son séjour. Le guide local permet également de découvrir des attractions au Canada. L’application propose sept pages accessibles depuis un menu latéral.

## Objectifs

- Faciliter la découverte de destinations touristiques.
- Personnaliser l’exploration selon les intérêts de l’utilisateur.
- Simplifier la préparation d’un voyage et de son budget.
- Regrouper les informations utiles dans une seule application.

## Fonctionnalités et aperçu de l’application

| 1. Accueil | 2. Menu de navigation |
| --- | --- |
| <img src="images/01-accueil.png" width="260" alt="Accueil"> | <img src="images/02-menu.png" width="260" alt="Menu de navigation"> |
| Découverte de 20 destinations, navigation entre les villes et filtres par catégorie : culture, nature, ville et histoire. | Accès aux sept pages depuis un menu latéral. |

| 3. Destinations | 4. Recherche |
| --- | --- |
| <img src="images/03-destinations.png" width="260" alt="Destinations"> | <img src="images/04-recherche.png" width="260" alt="Recherche"> |
| Présentation des villes, des pays, des coordonnées, des fuseaux horaires et des informations de séjour. | Recherche par ville, pays ou thème. Le test avec Paris affiche la destination correspondante. |

| 5. Guide local | 6. Mes favoris |
| --- | --- |
| <img src="images/05-guide-local.png" width="260" alt="Guide local"> | <img src="images/06-favoris.png" width="260" alt="Mes favoris"> |
| Exploration de lieux touristiques à Toronto, Montréal et Québec, avec sélection du rayon de recherche. | Consultation et gestion des destinations enregistrées. Kyoto apparaît dans la liste après son ajout. |

| 7. GPS et météo | 8. Budget voyage |
| --- | --- |
| <img src="images/07-gps-meteo.png" width="260" alt="GPS et météo"> | <img src="images/08-budget.png" width="260" alt="Budget voyage"> |
| Interface destinée à la localisation et à la consultation météo. Les résultats GPS et météo n’ont pas été confirmés lors de cette démonstration. | Estimation des dépenses en dollars canadiens selon la durée, le budget quotidien et le transport. Exemple : 5 × 120 + 400 = 1 000 CAD. |

## Évolution du projet

Cette deuxième version améliore la première application Travel Explorer en proposant une navigation enrichie, une interface renouvelée, des filtres, un guide local et un calculateur de budget. Elle offre une expérience davantage orientée vers la préparation de voyages.

## Installation et exécution

Depuis le dossier du projet, avec l’environnement de développement Android déjà configuré :

```powershell
cd b300156534
npm install
ns run android
```

## Conclusion

Ce projet m’a permis de développer une application mobile organisée autour des besoins du voyageur. Les essais sur l’émulateur ont permis de vérifier l’affichage des pages, la recherche, l’ajout d’un favori et le calcul du budget. La validation des résultats GPS et météo reste à compléter.
