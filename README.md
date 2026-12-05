# Neuwerth Location · démo

Démo d'une appli de location de matériel (chariots élévateurs, nacelles, manutention, nettoyage) pour Neuwerth Logistics SA.
Elle reprend l'« Espace loueur » de NautiConnect, adapté au matériel de manutention.

**Données fictives** : tout est gardé dans le navigateur (localStorage). Rien n'est envoyé sur un serveur.
Le bouton « Réinitialiser » remet la démo à zéro.

## Deux vues (bouton en haut à droite)
- **Client** : catalogue par catégorie et dépôt (Ardon, Genève), fiche machine avec disponibilités, demande de réservation avec estimation du prix (jour / semaine, livraison, TVA 8,1 %), suivi de ses locations et avis.
- **Neuwerth** : tableau de bord, demandes à confirmer (avec détection des conflits), planning par machine, état des lieux de départ et de retour (points de contrôle, compteur horaire, photos, signature), flotte et entretien, statistiques et export CSV.

## Fichiers
- `index.html`, `app.css`, `app.js` : l'appli (HTML, CSS et JavaScript, sans dépendance).
- `data.js` : les machines et réservations fictives.
- Couleurs provisoires dans `app.css` (`:root`), à remplacer par la charte Neuwerth.

## Suite possible
Brancher une base Supabase (comptes clients et employés, réservations partagées, notifications), comme NautiConnect.
