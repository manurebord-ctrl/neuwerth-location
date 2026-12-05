# Neuwerth Location · démo

Démo d'une appli de location de matériel (chariots élévateurs, nacelles, manutention, nettoyage) pour Neuwerth Logistics SA.
Elle reprend l'« Espace loueur » de NautiConnect, adapté au matériel de manutention.

**Machines** : la flotte de location de admin.neuwerth.ch (statut « location » et « locationlongue »), avec seulement la marque, le modèle et les caractéristiques. Ni client, ni prix, ni n° de série.
**Réservations, clients et tarifs de location** : fictifs. Tout est gardé dans le navigateur (localStorage), rien n'est envoyé sur un serveur.

Étape suivante : une page d'export (par ex. `location.json`) sur admin.neuwerth.ch, que l'appli lira à la place de `data.js`.
Le bouton « Réinitialiser » remet la démo à zéro.

## Parcours de location
1. **Demande** : en ligne (le client choisit une machine proposée, voit son offre instantanée : durée, prix, livraison) ou au téléphone (« Appel client » : on note le besoin et on choisit la machine libre).
2. **Offre** avec les conditions générales (texte ou PDF dans Réglages) et une pièce jointe, signée en ligne par le client.
3. **Ordre de travail** pour l'atelier : adresse de livraison, accès, contact sur place, date, liste de ce qu'il faut préparer. Imprimable.
4. **Préparation atelier** : contrôle point par point, heures, batterie, photos, visa.
5. **Transport aller** (camion Neuwerth, transporteur externe ou enlèvement par le client), puis **réception** signée par le client.
6. **Fin de location** confirmée par le client, **reprise** organisée, machine revenue à l'atelier.
7. **Check de retour** avec réparations à facturer, puis **facture finale**.

Vue Neuwerth : tableau « À faire », planning, flotte (Prêt / En check / En location, machine proposée ou non, tarifs), réglages (CG, zones de livraison), statistiques et export CSV.

## Fichiers
- `index.html`, `app.css`, `app.js` : l'appli (HTML, CSS et JavaScript, sans dépendance).
- `data.js` : les machines et réservations fictives.
- Couleurs provisoires dans `app.css` (`:root`), à remplacer par la charte Neuwerth.

## Suite possible
Brancher une base Supabase (comptes clients et employés, réservations partagées, notifications), comme NautiConnect.
