/* Données de la démo : machines réelles de la flotte de location, réservations et clients fictifs. Rien n'est envoyé sur un serveur : tout reste dans le navigateur (localStorage). */
window.NW_SEED = function () {
  function d(n) { var x = new Date(); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
  return {
    sites: ["Ardon", "Genève"],
    categories: [
      { id: "chel", nom: "Chariot élévateur électrique", desc: "Contrepoids, intérieur et extérieur" },
      { id: "retr", nom: "Chariot rétractable", desc: "Allées étroites, grande levée" },
      { id: "gerb", nom: "Gerbeur électrique", desc: "Gerbeur à longerons" },
      { id: "nac", nom: "Nacelle", desc: "Travaux en hauteur" }
    ],
    /* Flotte de location reprise de admin.neuwerth.ch (statut « location » ou « locationlongue »).
       Seulement le n° interne, la marque, le modèle et les caractéristiques : ni client, ni prix, ni n° de série. */
    machines: [
      { id: "8957", cat: "gerb", icone: "gerb", marque: "ATLET", modele: "PSP 160", nom: "Gerbeur électrique ATLET PSP 160", site: "Ardon", permis: "Formation à l'utilisation", specs: { "Capacité": "1 600 kg", "Levée": "3 600 mm", "Mât fermé": "1 750 mm", "Levée libre": "1 270 mm", "Année": "2018", "Heures": "1 251 h" }, equip: ["Longerons", "Timon relevé", "Plateforme conducteur repliable"], heures: 1251, service: 0, etat: "dispo" },
      { id: "653", cat: "chel", icone: "chel", marque: "ATLET", modele: "TX3-16", nom: "Chariot électrique ATLET TX3-16", site: "Ardon", permis: "Permis de cariste", specs: { "Capacité": "1 600 kg", "Levée": "4 750 mm", "Mât fermé": "2 105 mm", "Levée libre": "1 505 mm", "Année": "2018", "Heures": "987 h" }, equip: ["Pneus neufs"], heures: 987, service: 0, etat: "dispo" },
      { id: "3559", cat: "chel", icone: "chel", marque: "ATLET", modele: "TX3-16", nom: "Chariot électrique ATLET TX3-16", site: "Ardon", permis: "Permis de cariste", specs: { "Capacité": "1 600 kg", "Levée": "4 750 mm", "Mât fermé": "2 105 mm", "Levée libre": "1 505 mm", "Année": "2018", "Heures": "5 728 h" }, heures: 5728, service: 0, etat: "dispo" },
      { id: "3563", cat: "chel", icone: "chel", marque: "ATLET", modele: "TX3-16", nom: "Chariot électrique ATLET TX3-16", site: "Ardon", permis: "Permis de cariste", specs: { "Capacité": "1 600 kg", "Levée": "4 750 mm", "Mât fermé": "2 105 mm", "Levée libre": "1 505 mm", "Année": "2019", "Heures": "949 h" }, heures: 949, service: 0, etat: "longue" },
      { id: "5460", cat: "chel", icone: "chel", marque: "ATLET", modele: "TX3-18", nom: "Chariot électrique ATLET TX3-18", site: "Ardon", permis: "Permis de cariste", specs: { "Capacité": "1 800 kg", "Levée": "4 750 mm", "Mât fermé": "2 105 mm", "Levée libre": "1 510 mm", "Année": "2021", "Heures": "1 224 h" }, heures: 1224, service: 0, etat: "longue" },
      { id: "815", cat: "retr", icone: "retr", marque: "NISSAN", modele: "ULS 140", nom: "Chariot rétractable NISSAN ULS 140", site: "Ardon", permis: "Permis de cariste", specs: { "Capacité": "1 400 kg", "Levée": "6 300 mm", "Mât fermé": "2 640 mm", "Levée libre": "2 100 mm", "Année": "2011", "Heures": "4 800 h" }, heures: 4800, service: 0, etat: "longue" },
      { id: "5020", cat: "nac", icone: "mat", marque: "NESLIFT", modele: "BNXQ11.5-8100", nom: "Nacelle NESLIFT BNXQ11.5-8100", site: "Ardon", permis: "Formation nacelle (PEMP)", specs: { "Levée": "9 200 mm", "Année": "2014", "Heures": "248 h" }, heures: 248, service: 0, etat: "dispo" }
    ],
    reservations: [
      { id: "r1", machine: "653", debut: d(-2), fin: d(3), client: "Constructions Rhône SA", contact: "Julie Favre", tel: "079 555 12 34", email: "j.favre@exemple.ch", mode: "livraison", adresse: "Rue du Simplon 40, Sion", statut: "en_cours", note: "", cree: d(-6) },
      { id: "r2", machine: "5020", debut: d(1), fin: d(2), client: "Électricité Dubuis Sàrl", contact: "Marc Dubuis", tel: "078 555 98 76", email: "m.dubuis@exemple.ch", mode: "enlevement", adresse: "", statut: "confirmee", note: "Pose de luminaires dans un hall.", cree: d(-3) },
      { id: "r3", machine: "3559", debut: d(5), fin: d(9), client: "Logistique Léman SA", contact: "Paul Martin", tel: "079 555 33 22", email: "p.martin@exemple.ch", mode: "livraison", adresse: "Route de Meyrin 120, Genève", statut: "demande", note: "Renfort pour le pic de fin d'année.", cree: d(0) },
      { id: "r4", machine: "8957", debut: d(3), fin: d(12), client: "Vins du Valais SA", contact: "Anne Pralong", tel: "079 555 21 21", email: "a.pralong@exemple.ch", mode: "livraison", adresse: "Route cantonale 15, Vétroz", statut: "demande", note: "Accès par quai de chargement.", cree: d(0) },
      { id: "r5", machine: "3559", debut: d(-4), fin: d(1), client: "Transports Fellay SA", contact: "Luca Bianchi", tel: "078 555 66 77", email: "l.bianchi@exemple.ch", mode: "livraison", adresse: "Zone industrielle 8, Martigny", statut: "en_cours", note: "", cree: d(-8) },
      { id: "r6", machine: "5020", debut: d(6), fin: d(7), client: "Commune de Conthey", contact: "Service voirie", tel: "027 555 10 10", email: "voirie@exemple.ch", mode: "enlevement", adresse: "", statut: "confirmee", note: "", cree: d(-1) },
      { id: "r7", machine: "653", debut: d(-14), fin: d(-6), client: "Constructions Rhône SA", contact: "Julie Favre", tel: "079 555 12 34", email: "j.favre@exemple.ch", mode: "livraison", adresse: "Rue du Simplon 40, Sion", statut: "terminee", note: "", cree: d(-20), avis: 5 },
      { id: "r8", machine: "8957", debut: d(-12), fin: d(-3), client: "Vins du Valais SA", contact: "Anne Pralong", tel: "079 555 21 21", email: "a.pralong@exemple.ch", mode: "enlevement", adresse: "", statut: "terminee", note: "", cree: d(-15), avis: 4 },
      { id: "r9", machine: "5020", debut: d(-20), fin: d(-16), client: "Électricité Dubuis Sàrl", contact: "Marc Dubuis", tel: "078 555 98 76", email: "m.dubuis@exemple.ch", mode: "livraison", adresse: "Rue Centrale 3, Martigny", statut: "terminee", note: "", cree: d(-25) },
      { id: "r10", machine: "3559", debut: d(-22), fin: d(-8), client: "Logistique Léman SA", contact: "Paul Martin", tel: "079 555 33 22", email: "p.martin@exemple.ch", mode: "livraison", adresse: "Route de Meyrin 120, Genève", statut: "terminee", note: "", cree: d(-26), avis: 5 },
      { id: "r11", machine: "5020", debut: d(-11), fin: d(-8), client: "Commune de Conthey", contact: "Service voirie", tel: "027 555 10 10", email: "voirie@exemple.ch", mode: "enlevement", adresse: "", statut: "terminee", note: "", cree: d(-13), avis: 4 }
    ],
    edl: [],
    moi: { client: "Électricité Dubuis Sàrl", contact: "Marc Dubuis", tel: "078 555 98 76", email: "m.dubuis@exemple.ch" }
  };
};
