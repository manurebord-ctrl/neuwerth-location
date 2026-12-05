/* Données fictives de la démo. Rien n'est envoyé sur un serveur : tout reste dans le navigateur (localStorage). */
window.NW_SEED = function () {
  function d(n) { var x = new Date(); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); }
  return {
    sites: ["Ardon", "Genève"],
    categories: [
      { id: "chel", nom: "Chariot élévateur électrique", desc: "Intérieur, entrepôt" },
      { id: "tele", nom: "Chariot élévateur télescopique", desc: "Chantier, grande portée" },
      { id: "cis", nom: "Nacelle ciseaux", desc: "Travaux en hauteur à la verticale" },
      { id: "mat", nom: "Nacelle mât vertical", desc: "Compacte, passe partout" },
      { id: "depo", nom: "Nacelle automotrice déportée", desc: "Bras articulé, déport" },
      { id: "camion", nom: "Camion nacelle", desc: "Sur route, permis B" },
      { id: "vent", nom: "Gerbeur à ventouses", desc: "Pose de vitrages et panneaux" }
    ],
    machines: [
      { id: "m1", cat: "chel", icone: "chel", nom: "Chariot élévateur électrique 1,6 t", site: "Ardon", jour: 140, semaine: 560, caution: 1000, permis: "Permis de cariste", specs: { "Capacité": "1 600 kg", "Hauteur de levée": "4,5 m", "Énergie": "Électrique 48 V", "Pneus": "Superélastiques" }, heures: 3120, service: 3500, etat: "dispo" },
      { id: "m2", cat: "chel", icone: "chel", nom: "Chariot élévateur électrique 2,5 t", site: "Genève", jour: 165, semaine: 660, caution: 1200, permis: "Permis de cariste", specs: { "Capacité": "2 500 kg", "Hauteur de levée": "4,7 m", "Énergie": "Électrique 80 V", "Usage": "Intérieur / extérieur" }, heures: 5480, service: 5500, etat: "dispo" },
      { id: "m3", cat: "chel", icone: "chel", nom: "Chariot élévateur électrique 3,5 t", site: "Genève", jour: 195, semaine: 780, caution: 1500, permis: "Permis de cariste", specs: { "Capacité": "3 500 kg", "Hauteur de levée": "5 m", "Énergie": "Électrique 80 V", "Pneus": "Pneumatiques" }, heures: 2210, service: 2500, etat: "dispo" },
      { id: "m4", cat: "tele", icone: "tele", nom: "Télescopique 3,5 t · 7 m", site: "Ardon", jour: 230, semaine: 920, caution: 2000, permis: "Permis de cariste télescopique", specs: { "Capacité": "3 500 kg", "Hauteur de levée": "7 m", "Portée avant": "4 m", "Énergie": "Diesel" }, heures: 980, service: 1000, etat: "dispo" },
      { id: "m5", cat: "tele", icone: "tele", nom: "Télescopique 4 t · 14 m", site: "Ardon", jour: 310, semaine: 1240, caution: 2500, permis: "Permis de cariste télescopique", specs: { "Capacité": "4 000 kg", "Hauteur de levée": "14 m", "Portée avant": "10 m", "Énergie": "Diesel" }, heures: 1540, service: 2000, etat: "maintenance" },
      { id: "m6", cat: "cis", icone: "cis", nom: "Nacelle ciseaux électrique 8 m", site: "Ardon", jour: 120, semaine: 480, caution: 800, permis: "Formation nacelle (PEMP)", specs: { "Hauteur de travail": "8 m", "Charge": "230 kg", "Personnes": "2", "Énergie": "Électrique" }, heures: 760, service: 1000, etat: "dispo" },
      { id: "m7", cat: "cis", icone: "cis", nom: "Nacelle ciseaux diesel 12 m", site: "Genève", jour: 210, semaine: 840, caution: 1500, permis: "Formation nacelle (PEMP)", specs: { "Hauteur de travail": "12 m", "Charge": "450 kg", "Personnes": "3", "Usage": "Tout-terrain" }, heures: 1890, service: 2000, etat: "dispo" },
      { id: "m8", cat: "depo", icone: "depo", nom: "Nacelle articulée électrique 16 m", site: "Ardon", jour: 290, semaine: 1160, caution: 2000, permis: "Formation nacelle (PEMP)", specs: { "Hauteur de travail": "16 m", "Déport": "7,5 m", "Charge": "230 kg", "Énergie": "Électrique" }, heures: 640, service: 1000, etat: "dispo" },
      { id: "m9", cat: "mat", icone: "mat", nom: "Nacelle mât vertical 10 m", site: "Genève", jour: 110, semaine: 440, caution: 700, permis: "Formation nacelle (PEMP)", specs: { "Hauteur de travail": "10 m", "Charge": "200 kg", "Personnes": "1", "Largeur": "0,99 m" }, heures: 410, service: 500, etat: "dispo" },
      { id: "m10", cat: "camion", icone: "camion", nom: "Camion nacelle 20 m", site: "Ardon", jour: 390, semaine: 1560, caution: 3000, permis: "Permis B et formation nacelle", specs: { "Hauteur de travail": "20 m", "Déport": "9 m", "Poids total": "3,5 t", "Permis": "B" }, heures: 1220, service: 1500, etat: "dispo" },
      { id: "m11", cat: "vent", icone: "vent", nom: "Gerbeur à ventouses 600 kg", site: "Genève", jour: 260, semaine: 1040, caution: 2000, permis: "Formation à l'utilisation", specs: { "Capacité": "600 kg", "Hauteur de pose": "3,5 m", "Ventouses": "4 × Ø 300 mm", "Énergie": "Batterie" }, heures: 690, service: 1000, etat: "dispo" },
      { id: "m12", cat: "depo", icone: "depo", nom: "Nacelle articulée diesel 20 m", site: "Genève", jour: 360, semaine: 1440, caution: 2500, permis: "Formation nacelle (PEMP)", specs: { "Hauteur de travail": "20 m", "Déport": "11 m", "Charge": "230 kg", "Usage": "Tout-terrain 4×4" }, heures: 1350, service: 1500, etat: "dispo" }
    ],
    reservations: [
      { id: "r1", machine: "m1", debut: d(-2), fin: d(3), client: "Constructions Rhône SA", contact: "Julie Favre", tel: "079 555 12 34", email: "j.favre@exemple.ch", mode: "livraison", adresse: "Rue du Simplon 40, Sion", statut: "en_cours", note: "", cree: d(-6) },
      { id: "r2", machine: "m6", debut: d(1), fin: d(2), client: "Électricité Dubuis Sàrl", contact: "Marc Dubuis", tel: "078 555 98 76", email: "m.dubuis@exemple.ch", mode: "enlevement", adresse: "", statut: "confirmee", note: "Pose de luminaires dans un hall.", cree: d(-3) },
      { id: "r3", machine: "m8", debut: d(4), fin: d(8), client: "Toitures du Lac SA", contact: "Sophie Rey", tel: "076 555 44 11", email: "s.rey@exemple.ch", mode: "livraison", adresse: "Chemin des Vignes 5, Nyon", statut: "demande", note: "Accès par une rampe étroite, merci de vérifier le gabarit.", cree: d(0) },
      { id: "r4", machine: "m3", debut: d(2), fin: d(16), client: "Logistique Léman SA", contact: "Paul Martin", tel: "079 555 33 22", email: "p.martin@exemple.ch", mode: "livraison", adresse: "Route de Meyrin 120, Genève", statut: "demande", note: "Renfort pour le pic de fin d'année.", cree: d(0) },
      { id: "r5", machine: "m7", debut: d(-1), fin: d(5), client: "Façades Pro SA", contact: "Luca Bianchi", tel: "078 555 66 77", email: "l.bianchi@exemple.ch", mode: "livraison", adresse: "Avenue de France 10, Genève", statut: "en_cours", note: "", cree: d(-8) },
      { id: "r6", machine: "m10", debut: d(6), fin: d(7), client: "Commune de Conthey", contact: "Service voirie", tel: "027 555 10 10", email: "voirie@exemple.ch", mode: "enlevement", adresse: "", statut: "confirmee", note: "", cree: d(-1) },
      { id: "r7", machine: "m2", debut: d(-12), fin: d(-5), client: "Constructions Rhône SA", contact: "Julie Favre", tel: "079 555 12 34", email: "j.favre@exemple.ch", mode: "livraison", adresse: "Rue du Simplon 40, Sion", statut: "terminee", note: "", cree: d(-20), avis: 5 },
      { id: "r8", machine: "m4", debut: d(-9), fin: d(-7), client: "Vins du Valais SA", contact: "Anne Pralong", tel: "079 555 21 21", email: "a.pralong@exemple.ch", mode: "enlevement", adresse: "", statut: "terminee", note: "", cree: d(-14), avis: 4 },
      { id: "r9", machine: "m6", debut: d(-20), fin: d(-16), client: "Électricité Dubuis Sàrl", contact: "Marc Dubuis", tel: "078 555 98 76", email: "m.dubuis@exemple.ch", mode: "livraison", adresse: "Rue Centrale 3, Martigny", statut: "terminee", note: "", cree: d(-25) },
      { id: "r11", machine: "m1", debut: d(-24), fin: d(-15), client: "Logistique Léman SA", contact: "Paul Martin", tel: "079 555 33 22", email: "p.martin@exemple.ch", mode: "livraison", adresse: "Route de Meyrin 120, Genève", statut: "terminee", note: "", cree: d(-30), avis: 5 },
      { id: "r12", machine: "m3", debut: d(-18), fin: d(-4), client: "Logistique Léman SA", contact: "Paul Martin", tel: "079 555 33 22", email: "p.martin@exemple.ch", mode: "livraison", adresse: "Route de Meyrin 120, Genève", statut: "terminee", note: "", cree: d(-22) },
      { id: "r13", machine: "m7", debut: d(-15), fin: d(-3), client: "Façades Pro SA", contact: "Luca Bianchi", tel: "078 555 66 77", email: "l.bianchi@exemple.ch", mode: "livraison", adresse: "Avenue de France 10, Genève", statut: "terminee", note: "", cree: d(-19), avis: 4 },
      { id: "r14", machine: "m8", debut: d(-11), fin: d(-6), client: "Toitures du Lac SA", contact: "Sophie Rey", tel: "076 555 44 11", email: "s.rey@exemple.ch", mode: "livraison", adresse: "Chemin des Vignes 5, Nyon", statut: "terminee", note: "", cree: d(-15), avis: 5 },
      { id: "r15", machine: "m9", debut: d(-8), fin: d(-2), client: "Électricité Dubuis Sàrl", contact: "Marc Dubuis", tel: "078 555 98 76", email: "m.dubuis@exemple.ch", mode: "enlevement", adresse: "", statut: "terminee", note: "", cree: d(-12) },
      { id: "r16", machine: "m4", debut: d(-4), fin: d(9), client: "Vins du Valais SA", contact: "Anne Pralong", tel: "079 555 21 21", email: "a.pralong@exemple.ch", mode: "enlevement", adresse: "", statut: "en_cours", note: "Vendanges tardives.", cree: d(-7) },
      { id: "r17", machine: "m12", debut: d(-27), fin: d(-1), client: "Constructions Rhône SA", contact: "Julie Favre", tel: "079 555 12 34", email: "j.favre@exemple.ch", mode: "livraison", adresse: "Rue du Simplon 40, Sion", statut: "en_cours", note: "", cree: d(-28) },
      { id: "r18", machine: "m6", debut: d(-12), fin: d(-8), client: "Commune de Conthey", contact: "Service voirie", tel: "027 555 10 10", email: "voirie@exemple.ch", mode: "enlevement", adresse: "", statut: "terminee", note: "", cree: d(-14), avis: 4 },
      { id: "r19", machine: "m10", debut: d(-22), fin: d(-13), client: "Vitrerie Express Sàrl", contact: "Karim Haddad", tel: "076 555 80 80", email: "k.haddad@exemple.ch", mode: "livraison", adresse: "Zone industrielle 8, Vétroz", statut: "terminee", note: "", cree: d(-26) },
      { id: "r10", machine: "m11", debut: d(-6), fin: d(-4), client: "Vitrerie Express Sàrl", contact: "Karim Haddad", tel: "076 555 80 80", email: "k.haddad@exemple.ch", mode: "enlevement", adresse: "", statut: "terminee", note: "", cree: d(-10) }
    ],
    edl: [],
    moi: { client: "Électricité Dubuis Sàrl", contact: "Marc Dubuis", tel: "078 555 98 76", email: "m.dubuis@exemple.ch" }
  };
};
