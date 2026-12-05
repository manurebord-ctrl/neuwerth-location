# Neuwerth Location · démo

Démo d'une appli de location de matériel (chariots élévateurs, nacelles, manutention, nettoyage) pour Neuwerth Logistics SA.
Elle reprend l'« Espace loueur » de NautiConnect, adapté au matériel de manutention.

**Machines** : la flotte de location de admin.neuwerth.ch (statut « location » et « locationlongue »), avec seulement la marque, le modèle et les caractéristiques. Ni client, ni prix, ni n° de série.
**Réservations, clients et tarifs de location** : fictifs. Tout est gardé dans le navigateur (localStorage), rien n'est envoyé sur un serveur.

Étape suivante : une page d'export (par ex. `location.json`) sur admin.neuwerth.ch, que l'appli lira à la place de `data.js`.
Le bouton « Réinitialiser » remet la démo à zéro.

## Parcours de location
1. **Demande d'offre du client** : son besoin (type de machine, charge, hauteur, intérieur ou extérieur), la durée en touchant le calendrier, livraison ou enlèvement à Ardon. Pas besoin de choisir une machine précise.
2. **Offre de Neuwerth** : l'appli propose les machines libres sur ces dates qui conviennent au besoin. On en choisit une, avec ou sans transport, le prix se calcule.
3. **E-mail au client** avec le lien pour lire l'offre et les conditions générales, et la **signer en ligne**.
4. **Ordre de travail** généré à partir de la demande signée (adresse de livraison, ce qu'il faut préparer) et **envoyé par e-mail à l'atelier** (adresse dans Réglages).
5. Préparation atelier, transport aller, réception signée, fin de location, reprise, check de retour, facture finale.

Les e-mails sont préparés dans la messagerie (lien mailto) : la démo n'a pas de serveur pour les envoyer seule.

Vue Neuwerth : tableau « À faire », planning, flotte (Prêt / En check / En location, machine proposée ou non, tarifs), réglages (CG, zones de livraison), statistiques et export CSV.

## Fichiers
- `index.html`, `app.css`, `app.js` : l'appli (HTML, CSS et JavaScript, sans dépendance).
- `data.js` : les machines et réservations fictives.
- Couleurs provisoires dans `app.css` (`:root`), à remplacer par la charte Neuwerth.

## Suite possible
Brancher une base Supabase (comptes clients et employés, réservations partagées, notifications), comme NautiConnect.
