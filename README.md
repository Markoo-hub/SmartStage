# SmartStage

SmartStage est une application web de consultation et de gestion des offres de stage. Elle permet d'afficher la liste des offres, de rechercher par titre, de filtrer par ville, de consulter le détail d'une offre, puis d'ajouter, modifier et supprimer des offres.

Projet réalisé dans le cadre du module M117 (Architecture Web pour IA), Bachelor 2IADS, EST Béni Mellal.

## Technologies

- Frontend : React, Vite, Tailwind CSS
- Backend : NestJS, Prisma, class-validator
- Base de données : MySQL

## Structure du projet

```
smartstage/
  backend/
    prisma/
      schema.prisma     modèle de la table stages
    src/
      main.ts           base de données, validation, service, routes et démarrage
    package.json
    tsconfig.json
  frontend/
    src/
      main.jsx          appels API, composants et application
    index.html
    package.json
    vite.config.js
```

## Prérequis

- Node.js (version LTS) et npm
- MySQL, par exemple avec XAMPP

## Installation et lancement

### 1. Base de données

Démarrer MySQL (dans XAMPP, bouton Start à côté de MySQL), puis créer une base vide nommée `smartstage`, par exemple depuis phpMyAdmin.

La connexion est configurée dans `backend/prisma/schema.prisma` : utilisateur `root`, sans mot de passe, sur `localhost:3306`. Si votre MySQL a un mot de passe, modifier la ligne `url` de ce fichier :

```
mysql://root:MOTDEPASSE@localhost:3306/smartstage
```

### 2. Backend

Depuis le dossier `backend` :

```
npm install
npx prisma db push
npm run start:dev
```

La commande `npx prisma db push` crée la table `stages` dans la base. Elle n'est nécessaire qu'au premier lancement ou après une modification du schéma.

Le serveur démarre sur http://localhost:3000.

### 3. Frontend

Depuis le dossier `frontend`, dans un second terminal :

```
npm install
npm run dev
```

L'application est disponible sur http://localhost:5173. Le backend doit être démarré en même temps.

Remarque : Tailwind CSS est chargé depuis un CDN, une connexion Internet est donc nécessaire pour l'affichage.

## Fonctionnalités

- Affichage de la liste des offres de stage
- Recherche par titre
- Filtre par ville
- Bouton de réinitialisation des filtres
- Consultation du détail d'une offre
- Ajout, modification et suppression d'une offre
- Affichage du nombre de résultats et des messages d'erreur

## Base de données

Une seule table, `stages` :

| Colonne     | Type         | Description                |
|-------------|--------------|----------------------------|
| id          | INT          | Clé primaire, auto-incrément |
| titre       | VARCHAR(150) | Titre de l'offre           |
| entreprise  | VARCHAR(100) | Nom de l'entreprise        |
| ville       | VARCHAR(100) | Ville                      |
| domaine     | VARCHAR(100) | Domaine du stage           |
| duree       | VARCHAR(50)  | Durée (par exemple 3 mois) |
| description | TEXT         | Description de l'offre     |

## API

Toutes les routes sont préfixées par `/stages`.

| Méthode | Route                | Description                          |
|---------|----------------------|--------------------------------------|
| GET     | /stages              | Liste de toutes les offres           |
| GET     | /stages/:id          | Détail d'une offre                   |
| GET     | /stages/ville/:ville | Offres d'une ville                   |
| POST    | /stages              | Création d'une offre                 |
| PATCH   | /stages/:id          | Modification d'une offre             |
| DELETE  | /stages/:id          | Suppression d'une offre              |

Exemple de corps de requête pour la création :

```json
{
  "titre": "Stage React",
  "entreprise": "WebTech",
  "ville": "Casablanca",
  "domaine": "Développement Web",
  "duree": "3 mois",
  "description": "Créer des interfaces React."
}
```

Tous les champs sont obligatoires à la création. À la modification, chaque champ est facultatif mais ne peut pas être vide.

## Auteur

Leila El Tousy, EST Béni Mellal, Bachelor 2IADS.
