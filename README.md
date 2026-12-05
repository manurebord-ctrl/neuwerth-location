# Neuwerth Location · démo

Démo d'une appli de location de matériel (chariots élévateurs, nacelles, manutention, nettoyage) pour Neuwerth Logistics SA.
Elle reprend l'« Espace loueur » de NautiConnect, adapté au matériel de manutention.

**Machines** : la flotte de location de admin.neuwerth.ch (statut « location » et « locationlongue »), avec seulement la marque, le modèle et les caractéristiques. Ni client, ni prix, ni n° de série.
**Réservations, clients et tarifs de location** : fictifs. Tout est gardé dans le navigateur (localStorage), rien n'est envoyé sur un serveur.

Étape suivante : une page d'export (par ex. `location.json`) sur admin.neuwerth.ch, que l'appli lira à la place de `data.js`.
Le bouton « Réinitialiser » remet la démo à zéro.

## Version loueur (simple, pour un novice)
Deux onglets seulement. Le bouton **? Aide** ouvre le mode d'emploi, la roue dentée ouvre les réglages (machines et tarifs, planning, CG, zones, adresse de l'atelier).

1. **Louer** (comme une caisse) : on touche le type de machine, la marque si besoin, puis « Louer » sur la machine. Ensuite 4 écrans à toucher : dates sur le calendrier, client, transport (enlèvement à Ardon ou livraison par région), offre. Un ticket montre les choix et le total. Chaque machine a 5 tarifs (jour, semaine, mois, 6 mois, année) : le prix le plus avantageux pour la période se calcule seul.
2. **En cours** : une ligne par location, 6 étapes (Offre envoyée → Signée · atelier → Prête → Chez le client → Rentrée → Terminée) et un seul bouton pour passer à la suivante. Quand le client a signé, l'ordre de travail est créé et l'e-mail à l'atelier est prêt. Après le check, la facture est prête à envoyer.

Les e-mails sont préparés dans la messagerie (lien mailto) : la démo n'a pas de serveur pour les envoyer seule.

## Fichiers
- `index.html`, `app.css`, `app.js` : l'appli (HTML, CSS et JavaScript, sans dépendance).
- `data.js` : les machines et réservations fictives.
- Couleurs provisoires dans `app.css` (`:root`), à remplacer par la charte Neuwerth.

## Suite possible
Brancher une base Supabase (comptes clients et employés, réservations partagées, notifications), comme NautiConnect.
