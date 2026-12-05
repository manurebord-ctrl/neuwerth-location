# Neuwerth Location · démo

Démo d'une appli de location de matériel (chariots élévateurs, nacelles, manutention, nettoyage) pour Neuwerth Logistics SA.
Elle reprend l'« Espace loueur » de NautiConnect, adapté au matériel de manutention.

**Machines** : la flotte de location de admin.neuwerth.ch (statut « location » et « locationlongue »), avec seulement la marque, le modèle et les caractéristiques. Ni client, ni prix, ni n° de série.
**Réservations, clients et tarifs de location** : fictifs. Tout est gardé dans le navigateur (localStorage), rien n'est envoyé sur un serveur.

Étape suivante : une page d'export (par ex. `location.json`) sur admin.neuwerth.ch, que l'appli lira à la place de `data.js`.
Le bouton « Réinitialiser » remet la démo à zéro.

## Version loueur (pour un novice)
Seule la partie Neuwerth est affichée. Le bouton **? Aide** en haut ouvre le mode d'emploi pas à pas (imprimable).

1. **Machines** (écran d'accueil, comme une caisse) : une grande tuile par type de machine (élévateur à contrepoids, robot à verre, mini-grue, nacelle élévatrice, rétractable, latérale, gerbeur électrique, transpalette électrique et manuelle). On touche le type, on filtre par hauteur de levée et capacité, on touche « Louer ». Puis 4 écrans à toucher, comme une caisse : dates sur le calendrier, client (tuiles des clients connus ou nouveau), transport (enlèvement à Ardon ou livraison par région), et l'offre. Un ticket en bas montre les choix et le total. Chaque machine a 5 tarifs (jour, semaine, mois, 6 mois, année, modifiables dans Flotte) : le prix le plus avantageux pour la période touchée sur le calendrier se calcule seul.
   Sans machine précise :
   Ensuite un formulaire guidé (client, besoin, dates en touchant le calendrier, livraison ou enlèvement à Ardon).
2. **Faire l'offre** : l'appli classe les machines libres sur ces dates selon le besoin. On en choisit une, avec ou sans transport, le prix se calcule.
3. **Envoyer l'offre par e-mail** : le client la signe par le lien, ou sur place sur l'écran.
4. À la signature, l'**ordre de travail** est créé tout seul (adresse de livraison, ce qu'il faut préparer). Un bouton l'envoie à l'adresse de l'atelier (Réglages).
5. Ensuite : préparation atelier, transport, réception signée, fin, reprise, check de retour, facture finale.

Chaque location affiche « 👉 Que faire maintenant ? » avec le bouton de l'étape suivante.
Les e-mails sont préparés dans la messagerie (lien mailto) : la démo n'a pas de serveur pour les envoyer seule.

## Fichiers
- `index.html`, `app.css`, `app.js` : l'appli (HTML, CSS et JavaScript, sans dépendance).
- `data.js` : les machines et réservations fictives.
- Couleurs provisoires dans `app.css` (`:root`), à remplacer par la charte Neuwerth.

## Suite possible
Brancher une base Supabase (comptes clients et employés, réservations partagées, notifications), comme NautiConnect.
