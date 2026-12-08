# Gestion des dépenses — 300157733

Application Angular de gestion des dépenses financières, avec comptes utilisateurs
et espace administrateur.

## Fonctionnalités

- Inscription en deux étapes : identifiants, puis coordonnées bancaires
- Essai de 2 mois gratuits annoncé clairement, puis abonnement de 1 €/mois
- Ajout, modification et suppression de dépenses
- Total et résumé par catégorie
- Budget : revenu mensuel, solde du compte, solde de la carte, calcul de ce qu'il reste
- Objectif d'épargne avec barre de progression et montant mensuel conseillé
- Historique des dépenses, groupées par mois
- Réinitialisation du mot de passe par code de vérification à 6 chiffres
- 4 langues : français, anglais, allemand, espagnol
- 14 monnaies : EUR, USD, CAD, GBP, CHF, MAD, DZD, TND, XOF, JPY, CNY, INR, BRL, AED
- Thème clair et thème sombre, avec fond animé
- Espace administrateur : statistiques, détail des dépenses par utilisateur,
  suspension et rétablissement de compte, prolongation d'abonnement,
  redémarrage de l'essai, suppression de compte

## Structure du projet

    depenses/
      src/
        app/
          auth.ts            comptes, connexion, essai, abonnement, réinitialisation
          expenses.ts        dépenses et regroupement par mois
          format.service.ts  formatage des montants selon la monnaie
          i18n.service.ts    traductions (4 langues)
          guard-guard.ts     protection des routes
          app.routes.ts      routes de l'application
          login/             connexion, inscription, mot de passe oublié
          dashboard/         dépenses, budget, objectif, historique
          admin/             espace administrateur
        styles.css           thème et fond animé

## Lancer le projet

    npm install
    ng serve

Ouvrir ensuite http://localhost:4200

## Compte administrateur

    admin@app.com / admin123

Ce compte est créé automatiquement au premier lancement de l'application.

## Limites connues

Ce projet est une application **web** (pas une application mobile native).
Elle s'adapte aux petits écrans, mais ne s'installe pas depuis un magasin d'applications.

Les données sont stockées dans le navigateur (localStorage). Il n'y a ni serveur,
ni base de données, et les mots de passe sont en clair. C'est suffisant pour une
démonstration, pas pour un usage réel.

Le paiement est **simulé** : les champs de carte ne sont pas vérifiés et aucun montant
n'est prélevé. Un vrai prélèvement mensuel demande un service comme Stripe et un serveur.

Le code de réinitialisation s'affiche à l'écran au lieu d'être envoyé par courriel,
faute de serveur d'envoi.

Les pouvoirs d'administration n'existent que dans le navigateur : n'importe qui peut
modifier le localStorage. Dans une vraie application, chaque action passerait par un
serveur qui vérifie le rôle administrateur.

## Captures d'écran

![Connexion](images/login.png)
![Tableau de bord](images/dashboard.png)
![Administration](images/admin.png)
