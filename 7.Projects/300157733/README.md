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



<img width="1918" height="1008" alt="image" src="https://github.com/user-attachments/assets/48b71334-0983-49b6-8e97-cd8df66a2f8e" />

<img width="1913" height="1002" alt="image" src="https://github.com/user-attachments/assets/403b8ccf-7020-4fa2-a1a7-867af88e9fc6" />

<img width="1911" height="976" alt="image" src="https://github.com/user-attachments/assets/8d472702-3ff1-4964-9b71-39f340ff9095" />

<img width="1883" height="1018" alt="image" src="https://github.com/user-attachments/assets/d6efb82f-d9c6-4c67-be5d-15c6d9b3406e" />

<img width="1912" height="1003" alt="image" src="https://github.com/user-attachments/assets/f60ad332-8c86-4d87-9fe2-c8273ab73cfa" />


<img width="1905" height="782" alt="image" src="https://github.com/user-attachments/assets/eba558c6-cd91-4b44-8783-34e218db28d6" />

<img width="1918" height="975" alt="image" src="https://github.com/user-attachments/assets/4e8fa675-9de1-4726-8ac2-513be6510a99" />

<img width="1547" height="593" alt="image" src="https://github.com/user-attachments/assets/32c91af5-9113-4a3e-912d-ba009a520961" />

<img width="1903" height="866" alt="image" src="https://github.com/user-attachments/assets/8082896a-21a0-4949-86e8-c040030435ca" />

<img width="1908" height="1002" alt="image" src="https://github.com/user-attachments/assets/7e06430f-f25d-4923-8e24-699d829dd07b" />

<img width="1913" height="1017" alt="image" src="https://github.com/user-attachments/assets/f8a8e180-a6eb-4cd5-8d20-7cc48a7cf453" />

<img width="1916" height="997" alt="image" src="https://github.com/user-attachments/assets/7b312b89-5dcb-4c4c-9120-f82a2635fe6f" />

<img width="1901" height="967" alt="image" src="https://github.com/user-attachments/assets/d5ca2f22-dc42-4504-b5a7-ec38d74a6347" />

<img width="1787" height="1012" alt="image" src="https://github.com/user-attachments/assets/03a6bdd3-1534-4145-80f9-327329fcf602" />

<img width="1687" height="971" alt="image" src="https://github.com/user-attachments/assets/e54e4522-660c-4523-b837-d434bf853ccb" />
