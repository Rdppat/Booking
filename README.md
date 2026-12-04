# Horaire du jour

Application (Angular + Firebase) pour que les employés consultent leur horaire de la journée,
sur téléphone comme sur ordinateur. Installable comme une app (PWA) et lisible hors ligne.

## Fonctionnalités

- **Employés** : choisir un jour, chercher son nom ou matricule, filtrer par secteur, voir son
  affectation, son véhicule, son contremaître, son équipe et les notes.
- **Se souvenir de moi** : une case sur la fiche de l'employé. Si elle est cochée, l'app ouvre
  directement son horaire le plus récent la prochaine fois (aujourd'hui, sinon le prochain jour,
  sinon le dernier jour publié).
- **Jours de travail** : dans la fiche, un point jaune marque les jours où l'employé travaille.
- **Administrateur** (`…/#/admin`, l'ancien `…/#admin` fonctionne aussi) : connexion, puis
  publication du fichier Excel de la semaine. Chaque onglet avec une date en case Q1 devient une
  journée. Même format de données qu'avant (`jours/{AAAA-MM-JJ}` dans Firestore).
- **Responsive** : une colonne sur téléphone, liste + fiche côte à côte sur ordinateur.
  Thème clair et sombre automatique.

## Démarrer

Il faut [Node.js](https://nodejs.org) 22 ou plus.

```bash
npm install
npm start          # http://localhost:4200
npm run build      # version de production dans dist/horaire/browser
```

## Mettre en ligne

**GitHub Pages (automatique)** : dans le dépôt, *Settings → Pages → Source : GitHub Actions*.
Chaque push sur `main` construit et publie le site (`.github/workflows/deploy.yml`).

**Firebase Hosting (autre option)** : `npx firebase-tools init hosting` avec
`dist/horaire/browser` comme dossier public, puis `npm run build && npx firebase-tools deploy`.

## Sécurité Firestore

`firestore.rules` permet à tout le monde de lire les horaires et seulement aux utilisateurs
connectés d'écrire. Publie ces règles dans la console Firebase (*Firestore → Règles*).
Si l'inscription libre est activée dans Firebase Auth, remplace la règle d'écriture par celle
qui vérifie ton courriel administrateur (voir le commentaire dans le fichier).

## Structure

```
src/app/
  core/        Firebase, accès aux horaires, lecture du fichier Excel, « se souvenir de moi »
  pages/       schedule (liste), person (fiche), admin (publication)
  ui/          icônes, avatars, bande des jours
src/environments/environment.ts   configuration Firebase
```
