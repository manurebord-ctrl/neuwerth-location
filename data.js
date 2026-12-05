/* Données de la démo : machines réelles de la flotte de location, réservations et clients fictifs. Rien n'est envoyé sur un serveur : tout reste dans le navigateur (localStorage). */
window.NW_SEED = function () {
  function d(n) { var x = new Date(); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
  return {
    sites: ["Ardon", "Genève"],
    /* Types de machines de l'écran « caisse », dans l'ordre des tuiles.
       marques : marques du menu de admin.neuwerth.ch vendues pour ce type (à compléter). Les marques des machines de la flotte s'ajoutent seules. */
    categories: [
      { id: "chel", marques: ["ATLET", "Hangcha", "Nissan"], nom: "Élévateur à contrepoids", icone: "chel", desc: "Intérieur et extérieur" },
      { id: "verre", marques: ["Smartlift"], nom: "Robot à verre", icone: "vent", desc: "Pose de vitrages à ventouses" },
      { id: "grue", marques: ["Flexlifting"], nom: "Mini-grue", icone: "grue", desc: "Grue araignée sur chenilles" },
      { id: "nac", marques: ["Neslift", "Hangcha"], nom: "Nacelle élévatrice", icone: "cis", desc: "Travaux en hauteur" },
      { id: "retr", marques: ["ATLET", "Hangcha", "Nissan"], nom: "Rétractable", icone: "retr", desc: "Allées étroites, grande levée" },
      { id: "lat", marques: ["Bulmor"], nom: "Latérale", icone: "lat", desc: "Charges longues" },
      { id: "gerb", marques: ["Neslift", "ATLET"], nom: "Gerbeur électrique", icone: "gerb", desc: "Gerbeur à longerons" },
      { id: "tpe", marques: ["Neslift", "ATLET"], nom: "Transpalette électrique", icone: "tpe", desc: "Déplacer des palettes au sol" },
      { id: "tpm", marques: ["Neslift"], nom: "Transpalette manuelle", icone: "tpm", desc: "Petits déplacements" }
    ],
    /* Flotte de location reprise de admin.neuwerth.ch (statut « location » ou « locationlongue »).
       Seulement le n° interne, la marque, le modèle et les caractéristiques : ni client, ni prix, ni n° de série. */
    machines: [
      { id: "8957", cap: 1600, lev: 3600, cat: "gerb", icone: "gerb", marque: "ATLET", modele: "PSP 160", nom: "Gerbeur électrique ATLET PSP 160", site: "Ardon", permis: "Formation à l'utilisation", specs: { "Capacité": "1 600 kg", "Levée": "3 600 mm", "Mât fermé": "1 750 mm", "Levée libre": "1 270 mm", "Année": "2018", "Heures": "1 251 h" }, equip: ["Longerons", "Timon relevé", "Plateforme conducteur repliable"], heures: 1251, etat: "pret", visible: true, tarif: { jour: 65, semaine: 260, mois: 750 } },
      { id: "653", cap: 1600, lev: 4750, cat: "chel", icone: "chel", marque: "ATLET", modele: "TX3-16", nom: "Chariot électrique ATLET TX3-16", site: "Ardon", permis: "Permis de cariste", specs: { "Capacité": "1 600 kg", "Levée": "4 750 mm", "Mât fermé": "2 105 mm", "Levée libre": "1 505 mm", "Année": "2018", "Heures": "987 h" }, equip: ["Pneus neufs"], heures: 987, etat: "pret", visible: true, tarif: { jour: 120, semaine: 480, mois: 1400 } },
      { id: "3559", cap: 1600, lev: 4750, cat: "chel", icone: "chel", marque: "ATLET", modele: "TX3-16", nom: "Chariot électrique ATLET TX3-16", site: "Ardon", permis: "Permis de cariste", specs: { "Capacité": "1 600 kg", "Levée": "4 750 mm", "Mât fermé": "2 105 mm", "Levée libre": "1 505 mm", "Année": "2018", "Heures": "5 728 h" }, heures: 5728, etat: "pret", visible: true, tarif: { jour: 120, semaine: 480, mois: 1400 } },
      { id: "3563", cap: 1600, lev: 4750, cat: "chel", icone: "chel", marque: "ATLET", modele: "TX3-16", nom: "Chariot électrique ATLET TX3-16", site: "Ardon", permis: "Permis de cariste", specs: { "Capacité": "1 600 kg", "Levée": "4 750 mm", "Mât fermé": "2 105 mm", "Levée libre": "1 505 mm", "Année": "2019", "Heures": "949 h" }, heures: 949, etat: "longue", visible: true, tarif: { jour: 120, semaine: 480, mois: 1400 } },
      { id: "5460", cap: 1800, lev: 4750, cat: "chel", icone: "chel", marque: "ATLET", modele: "TX3-18", nom: "Chariot électrique ATLET TX3-18", site: "Ardon", permis: "Permis de cariste", specs: { "Capacité": "1 800 kg", "Levée": "4 750 mm", "Mât fermé": "2 105 mm", "Levée libre": "1 510 mm", "Année": "2021", "Heures": "1 224 h" }, heures: 1224, etat: "longue", visible: true, tarif: { jour: 130, semaine: 520, mois: 1500 } },
      { id: "815", cap: 1400, lev: 6300, cat: "retr", icone: "retr", marque: "NISSAN", modele: "ULS 140", nom: "Chariot rétractable NISSAN ULS 140", site: "Ardon", permis: "Permis de cariste", specs: { "Capacité": "1 400 kg", "Levée": "6 300 mm", "Mât fermé": "2 640 mm", "Levée libre": "2 100 mm", "Année": "2011", "Heures": "4 800 h" }, heures: 4800, etat: "longue", visible: true, tarif: { jour: 150, semaine: 600, mois: 1750 } },
      { id: "5020", cap: 230, lev: 9200, cat: "nac", icone: "mat", marque: "NESLIFT", modele: "BNXQ11.5-8100", nom: "Nacelle NESLIFT BNXQ11.5-8100", site: "Ardon", permis: "Formation nacelle (PEMP)", specs: { "Levée": "9 200 mm", "Année": "2014", "Heures": "248 h" }, heures: 248, etat: "pret", visible: true, tarif: { jour: 140, semaine: 560, mois: 1600 } }
    ],
    reservations: [
      { id: "r1", machine: "653", debut: d(-2), fin: d(3), client: "Constructions Rhône SA", contact: "Julie Favre", tel: "079 555 12 34", email: "j.favre@exemple.ch", zone: "z1", mode: "livraison", adresse: "Rue du Simplon 40, Sion", statut: "en_cours", offreLe: d(-6), signeLe: d(-5), signePar: "Julie Favre", transports: { aller: { qui: "interne", chauffeur: "Patrick", date: d(-2), heure: "07:30" } }, reception: { par: "Julie Favre", date: d(-2) }, note: "", cree: d(-6) },
      { id: "r2", machine: "5020", debut: d(1), fin: d(2), client: "Électricité Dubuis Sàrl", contact: "Marc Dubuis", tel: "078 555 98 76", email: "m.dubuis@exemple.ch", mode: "enlevement", adresse: "", statut: "ot", offreLe: d(-3), signeLe: d(-2), signePar: "Marc Dubuis", ot: { no: "OT-2401", cree: d(-1), livraison: false, adresse: "", acces: "", contact: "Marc Dubuis", tel: "078 555 98 76", date: d(0), heure: "16:00", taches: ["Contrôle de sécurité", "Batterie chargée à 100 %", "Nettoyage", "Chargeur de batterie", "Clé et notice d'utilisation"], autre: "Harnais de sécurité 2 pièces" }, note: "Pose de luminaires dans un hall.", cree: d(-3) },
      { id: "r3", machine: null, besoin: { cat: "chel", charge: 1500, hauteur: 4, usage: "Intérieur", texte: "Charger et décharger des camions au quai." }, debut: d(5), fin: d(9), client: "Logistique Léman SA", contact: "Paul Martin", tel: "079 555 33 22", email: "p.martin@exemple.ch", zone: "z3", mode: "livraison", adresse: "Route de Meyrin 120, Genève", statut: "demande", note: "Renfort pour le pic de fin d'année.", cree: d(0) },
      { id: "r4", machine: null, besoin: { cat: "gerb", charge: 1000, hauteur: 3, usage: "Intérieur", texte: "" }, debut: d(3), fin: d(12), client: "Vins du Valais SA", contact: "Anne Pralong", tel: "079 555 21 21", email: "a.pralong@exemple.ch", zone: "z1", mode: "livraison", adresse: "Route cantonale 15, Vétroz", statut: "demande", note: "Accès par quai de chargement.", cree: d(0) },
      { id: "r5", machine: "3559", debut: d(-4), fin: d(1), client: "Transports Fellay SA", contact: "Luca Bianchi", tel: "078 555 66 77", email: "l.bianchi@exemple.ch", zone: "z1", mode: "livraison", adresse: "Zone industrielle 8, Martigny", statut: "fin", finLe: d(0), offreLe: d(-8), signeLe: d(-7), signePar: "Luca Bianchi", transports: { aller: { qui: "externe", transporteur: "Transports Rhône Express", date: d(-4), heure: "08:00" } }, reception: { par: "Luca Bianchi", date: d(-4) }, note: "", cree: d(-8) },
      { id: "r6", machine: "5020", debut: d(6), fin: d(7), client: "Électricité Dubuis Sàrl", contact: "Marc Dubuis", tel: "078 555 98 76", email: "m.dubuis@exemple.ch", mode: "enlevement", adresse: "", statut: "offre", offreLe: d(-1), note: "", cree: d(-1) },
      { id: "r12", machine: "8957", debut: d(1), fin: d(2), client: "Fromagerie de Bagnes SA", contact: "Nicolas Michaud", tel: "027 555 77 88", email: "n.michaud@exemple.ch", zone: "z2", mode: "livraison", adresse: "Route de Mauvoisin 12, Le Châble", statut: "prete", note: "Livraison avant 7 h.", cree: d(-4), offreLe: d(-4), signeLe: d(-3), signePar: "Nicolas Michaud", ot: { no: "OT-2411", cree: d(-2), livraison: true, adresse: "Route de Mauvoisin 12, Le Châble", acces: "Quai de chargement arrière", contact: "Nicolas Michaud", tel: "027 555 77 88", date: d(0), heure: "16:00", taches: ["Contrôle de sécurité", "Batterie chargée à 100 %", "Nettoyage", "Chargeur de batterie"], autre: "" } },
      { id: "r7", machine: "653", debut: d(-14), fin: d(-6), client: "Constructions Rhône SA", contact: "Julie Favre", tel: "079 555 12 34", email: "j.favre@exemple.ch", zone: "z1", mode: "livraison", adresse: "Rue du Simplon 40, Sion", statut: "terminee", factureLe: d(-1), note: "", cree: d(-20), avis: 5 },
      { id: "r8", machine: "8957", debut: d(-12), fin: d(-3), client: "Vins du Valais SA", contact: "Anne Pralong", tel: "079 555 21 21", email: "a.pralong@exemple.ch", mode: "enlevement", adresse: "", statut: "facture", offreLe: d(-15), signeLe: d(-14), signePar: "Anne Pralong", finLe: d(-3), reparations: [["Rétroviseur cassé", 85]], note: "", cree: d(-15), avis: 4 },
      { id: "r9", machine: "5020", debut: d(-20), fin: d(-16), client: "Électricité Dubuis Sàrl", contact: "Marc Dubuis", tel: "078 555 98 76", email: "m.dubuis@exemple.ch", zone: "z1", mode: "livraison", adresse: "Rue Centrale 3, Martigny", statut: "terminee", factureLe: d(-1), note: "", cree: d(-25) },
      { id: "r10", machine: "3559", debut: d(-22), fin: d(-8), client: "Logistique Léman SA", contact: "Paul Martin", tel: "079 555 33 22", email: "p.martin@exemple.ch", zone: "z1", mode: "livraison", adresse: "Route de Meyrin 120, Genève", statut: "terminee", factureLe: d(-1), note: "", cree: d(-26), avis: 5 },
      { id: "r11", machine: "5020", debut: d(-11), fin: d(-8), client: "Commune de Conthey", contact: "Service voirie", tel: "027 555 10 10", email: "voirie@exemple.ch", mode: "enlevement", adresse: "", statut: "terminee", factureLe: d(-1), note: "", cree: d(-13), avis: 4 }
    ],
    edl: [],
    /* Livraison : prix d'un trajet selon la zone (aller et retour = 2 trajets). Montants d'exemple. */
    zones: [
      { id: "z1", nom: "Valais central (jusqu'à 30 km d'Ardon)", prix: 90 },
      { id: "z2", nom: "Reste du Valais", prix: 160 },
      { id: "z3", nom: "Vaud, Genève, Fribourg", prix: 260 }
    ],
    reglages: {
      validite: 10,
      mailAtelier: "",
      cg: "1. Objet. Les présentes conditions régissent la location de machines par Neuwerth Logistics SA (ci-après « Neuwerth ») au locataire désigné dans l'offre.\n2. Utilisation. La machine est utilisée uniquement par du personnel formé et qualifié (permis de cariste, formation PEMP selon la machine), conformément aux instructions du fabricant et aux règles SUVA.\n3. Durée. La location court du jour de mise à disposition au jour de retour inclus. Une journée commencée est due.\n4. Constats. Un constat est établi au départ et au retour. Les dommages constatés au retour, hors usure normale, sont facturés au locataire.\n5. Assurance. Le locataire répond de la machine dès sa mise à disposition, notamment en cas de vol, de dommage ou de mauvaise utilisation.\n6. Énergie et entretien. La machine est rendue propre, batterie chargée ou plein fait. L'entretien périodique reste à la charge de Neuwerth.\n7. Prix. Les prix s'entendent hors TVA. Le transport, le nettoyage et l'énergie peuvent être facturés en sus.\n8. Paiement. Les factures sont payables à 30 jours net.\n9. For. Le for juridique est à Sion. Le droit suisse est applicable.",
      cgFichier: null
    },
    moi: { client: "Électricité Dubuis Sàrl", contact: "Marc Dubuis", tel: "078 555 98 76", email: "m.dubuis@exemple.ch" }
  };
};
