/* Neuwerth Location · démo
   Parcours complet : le client choisit une machine disponible et reçoit une offre instantanée,
   Neuwerth envoie l'offre avec ses conditions générales, le client signe en ligne,
   puis constat de départ, location, constat de retour, check et remise en état « prêt ».
   Machines : flotte de location de admin.neuwerth.ch (sans prix, client ni n° de série).
   Réservations, clients et tarifs : fictifs. Tout reste dans le navigateur (localStorage). */
(function () {
  "use strict";
  var KEY = "nw-demo-v9", MKEY = "nw-mode", TVA = 0.081;
  var DB = load(), MODE = "pro"; /* version loueur seule : la partie client est cachée pour l'instant */
  var app = document.getElementById("app"), nav = document.getElementById("nav");
  var catFiltre = "", recherche = "";

  /* ---------- données ---------- */
  /* Démo vide : aucune réservation, toutes les machines prêtes (sauf location longue). « Exemples » recharge des locations fictives. */
  function vide() { var x = NW_SEED(); x.reservations = []; x.edl = []; x.moi = { client: "", contact: "", tel: "", email: "" }; x.machines.forEach(function (m) { if (m.etat !== "longue") m.etat = "pret"; }); return x; }
  function load() { try { var x = JSON.parse(localStorage.getItem(KEY)); if (x && x.machines) { var sd = NW_SEED(); x.categories = sd.categories; if (!x.transport) x.transport = sd.transport; sd.machines.forEach(function (m) { var y = x.machines.filter(function (z) { return z.id === m.id; })[0]; if (!y) x.machines.push(m); else ["marque", "modele", "nom", "cat", "icone", "specs", "cap", "lev", "permis"].forEach(function (k) { y[k] = m[k]; }); if (m.etat === "longue" || y.etat === "longue") y.etat = m.etat; }); x.machines = x.machines.filter(function (y) { return sd.machines.some(function (m) { return m.id === y.id; }); }); return x; } } catch (e) {} return vide(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { toast("Mémoire du navigateur pleine : fichier ou photos non gardés"); } }
  function reset(ex) { DB = ex ? NW_SEED() : vide(); save(); toast(ex ? "Exemples chargés" : "Démo remise à zéro"); go("caisse"); }
  function machine(id) { return DB.machines.filter(function (m) { return m.id === id; })[0]; }
  function resa(id) { return DB.reservations.filter(function (r) { return r.id === id; })[0]; }
  function cat(id) { return DB.categories.filter(function (c) { return c.id === id; })[0] || { nom: "" }; }
  /* Une demande peut arriver sans machine : Neuwerth la choisit en faisant l'offre */
  function mr(r) { var m = machine(r.machine); if (m) return m; var c = cat(r.besoin && r.besoin.cat); return { id: "—", nom: "À choisir · " + (c.nom || "machine"), modele: c.nom || "À choisir", cat: r.besoin && r.besoin.cat, tarif: { jour: 0, semaine: 0, mois: 0 }, specs: {}, heures: 0, etat: "pret" }; }
  function besoinTx(b) { if (!b) return ""; var t = TACHES.filter(function (x) { return x[0] === b.tache; })[0]; return [t ? t[1] : cat(b.cat).nom, b.charge ? "charge " + b.charge + " kg" : "", b.hauteur ? "levée " + b.hauteur + " m" : "", b.usage ? b.usage.toLowerCase() : "", b.sol === "Irrégulier" ? "sol irrégulier" : ""].filter(Boolean).join(" · "); }
  function convient(m, b) { return !b || ((!b.cat || m.cat === b.cat) && (!b.charge || m.cap >= b.charge) && (!b.hauteur || m.lev >= b.hauteur * 1000)); }
  /* Configurateur : note de 0 à 100 % entre le besoin du client et chaque machine du stock */
  var TACHES = [["pal", "Déplacer des palettes", ["chel", "gerb"]], ["stock", "Stocker en hauteur", ["retr", "chel"]], ["etroit", "Allées étroites", ["retr", "gerb"]], ["pers", "Travailler en hauteur (personnes)", ["nac"]]];
  var TACHE_CAT = { chel: "pal", gerb: "pal", retr: "stock", nac: "pers" };
  function score(m, b) {
    var s = 0, why = [], t = TACHES.filter(function (x) { return x[0] === b.tache; })[0];
    if (t) { var i = t[2].indexOf(m.cat); s += i === 0 ? 35 : i > 0 ? 25 : 0; if (i < 0) why.push("pas le bon type"); } else s += b.cat ? (m.cat === b.cat ? 35 : 0) : 20;
    if (b.charge) { if (m.cap >= b.charge) s += 25 - Math.min(10, (m.cap - b.charge) / m.cap * 20); else why.push("charge max " + m.cap + " kg"); } else s += 20;
    if (b.hauteur) { var mm = b.hauteur * 1000; if (m.lev >= mm) s += 25 - Math.min(10, (m.lev - mm) / m.lev * 20); else why.push("levée max " + (m.lev / 1000).toLocaleString("fr-CH") + " m"); } else s += 20;
    if (b.usage === "Extérieur" || b.sol === "Irrégulier") { s += 3; why.push("plutôt pour l'intérieur, sol lisse"); } else s += b.usage === "Les deux" ? 9 : 15;
    return { pct: Math.max(0, Math.min(100, Math.round(s))), why: why };
  }
  function liberee(m, a, b, sauf) { if (m.etat === "longue") return false; for (var j = a; j <= b; j = addD(j, 1)) if (occupe(m.id, j, sauf)) return false; return true; }
  function zone(id) { return DB.zones.filter(function (z) { return z.id === id; })[0]; }
  function uid() { return "r" + Date.now().toString(36); }

  /* ---------- outils ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function chf(n) { return "CHF " + (Math.round(n * 100) / 100).toLocaleString("fr-CH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ | |’/g, "'"); }
  function chf0(n) { return "CHF " + Math.round(n).toLocaleString("fr-CH").replace(/ | |’/g, "'"); }
  function today() { var x = new Date(); x.setHours(0, 0, 0, 0); return x; }
  function iso(x) { var y = new Date(x.getTime() - x.getTimezoneOffset() * 60000); return y.toISOString().slice(0, 10); }
  function addD(s, n) { var x = new Date(s + "T00:00:00"); x.setDate(x.getDate() + n); return iso(x); }
  function nbJours(a, b) { return Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 864e5) + 1; }
  var JS = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"], MS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  function fd(s) { var x = new Date(s + "T00:00:00"); return JS[x.getDay()] + " " + x.getDate() + " " + MS[x.getMonth()]; }
  function fdl(s) { var x = new Date(s + "T00:00:00"); return x.getDate() + " " + MS[x.getMonth()] + " " + x.getFullYear(); }
  function periode(r) { return r.debut === r.fin ? fd(r.debut) : fd(r.debut) + " → " + fd(r.fin); }
  function toast(t) { var e = document.createElement("div"); e.className = "toast"; e.textContent = t; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 2600); }
  function go(h) { if (location.hash === "#" + h) render(); else location.hash = h; }
  function $(id) { return document.getElementById(id); }

  /* ---------- prix : tarif le plus avantageux (mois, semaines, jours) ---------- */
  /* Tarifs : jour, semaine, mois, 6 mois, année. Le prix le plus avantageux pour le client est calculé seul
     (ex. 6 jours coûtent au plus 1 semaine, 5 mois au plus 6 mois). */
  var UNITES = [["an", 365, "an", "ans"], ["mois6", 182, "6 mois", "× 6 mois"], ["mois", 30, "mois", "mois"], ["semaine", 7, "sem.", "sem."], ["jour", 1, "j", "j"]];
  function tarifs(m) { var t = m.tarif || {}; return { jour: t.jour || 0, semaine: t.semaine || t.jour * 5, mois: t.mois || t.semaine * 4, mois6: t.mois6 || (t.mois || 0) * 5, an: t.an || (t.mois || 0) * 9 }; }
  function prixLoc(m, j) {
    var t = tarifs(m), best = [{ p: 0, n: {} }];
    for (var d = 1; d <= j; d++) {
      var b = null;
      UNITES.forEach(function (u) { var prev = best[Math.max(0, d - u[1])], p = prev.p + t[u[0]]; if (!b || p < b.p) { var n = {}; for (var k in prev.n) n[k] = prev.n[k]; n[u[0]] = (n[u[0]] || 0) + 1; b = { p: p, n: n }; } });
      best.push(b);
    }
    var r = best[j], detail = UNITES.filter(function (u) { return r.n[u[0]]; }).map(function (u) { var c = r.n[u[0]]; return u[0] === "mois6" ? (c > 1 ? c + " × 6 mois" : "6 mois") : c + " " + (c > 1 ? u[3] : u[2]); }).join(" + ");
    return { loc: r.p, detail: detail, n: r.n };
  }
  /* Transport choisi : { veh, zone, type, grue } → libellé et prix d'un trajet */
  function vehicule(id) { return (DB.transport.vehicules.filter(function (v) { return v.id === id; })[0]) || null; }
  function nomZone(id) { var z = DB.transport.zones.filter(function (x) { return x[0] === id; })[0]; return z ? z[1] : id; }
  function prixTr(tr) {
    var v = vehicule(tr.veh); if (!v || !tr.zone) return null;
    var p = v.prix[tr.zone] || {}, b = v.types.length ? p[tr.type || v.types[0][0]] || 0 : p.base || 0, g = tr.grue && v.grue ? p.grue || 0 : 0;
    var ty = v.types.filter(function (t) { return t[0] === (tr.type || v.types[0][0]); })[0];
    return { nom: v.nom + " · " + nomZone(tr.zone) + (ty ? " · " + ty[1] : "") + (g ? " · supplément grue" : ""), prix: b + g };
  }
  function calcul(m, debut, fin, mode, zid, remise) {
    var j = Math.max(1, nbJours(debut, fin)), pl = prixLoc(m, j), loc = pl.loc, detail = pl.detail, n = pl.n;
    var z = zid && typeof zid === "object" ? prixTr(zid) : zone(zid), liv = mode === "livraison" && z ? z.prix * 2 : 0;
    var rem = Math.round(loc * (remise || 0)) / 100, ht = loc - rem + liv;
    return { jours: j, detail: detail, n: n, loc: loc, remise: rem, liv: liv, zone: z, ht: ht, tva: ht * TVA, ttc: ht * (1 + TVA) };
  }
  function lignesPrix(c, m) {
    function l(a, b, v, cl) { return '<div class="ln' + (cl ? " " + cl : "") + '"><span>' + a + (b ? '<small>' + b + "</small>" : "") + "</span><b>" + v + "</b></div>"; }
    return l("Location", c.jours + " jour" + (c.jours > 1 ? "s" : "") + " · tarif " + c.detail, chf(c.loc)) +
      (c.remise ? l("Remise", "", "− " + chf(c.remise)) : "") +
      (c.liv ? l("Livraison et reprise", esc(c.zone.nom) + " · 2 × " + chf0(c.zone.prix), chf(c.liv)) : l("Transport", "enlèvement et retour au dépôt", "inclus")) +
      l("Total hors TVA", "", chf(c.ht), "st") + l("TVA 8,1 %", "", chf(c.tva)) + l("Total TTC", "", chf(c.ttc), "tot") +
      (function () { var t = tarifs(m); return '<p class="mu" style="margin:8px 0 0">Tarifs : ' + chf0(t.jour) + " / jour · " + chf0(t.semaine) + " / semaine · " + chf0(t.mois) + " / mois · " + chf0(t.mois6) + " / 6 mois · " + chf0(t.an) + " / an (hors TVA).</p>"; })();
  }

  /* ---------- disponibilité ---------- */
  /* Parcours Neuwerth : appel ou demande en ligne → offre → signature → ordre de travail atelier (préparation)
     → transport aller → réception par le client → fin de location confirmée → reprise → check atelier → facture finale */
  var ETAPES = [["demande", "Demande"], ["offre", "Offre envoyée"], ["signee", "Offre signée"], ["ot", "Préparation atelier"], ["prete", "Prête au départ"], ["livraison", "En transport"], ["en_cours", "Chez le client"], ["fin", "Fin de location confirmée"], ["reprise", "Reprise en cours"], ["check", "Check atelier"], ["facture", "Facture finale"], ["terminee", "Terminée"]];
  var RANG = {}; ETAPES.forEach(function (e, i) { RANG[e[0]] = i; });
  var ACTIFS = { demande: 1, offre: 1, signee: 1, ot: 1, prete: 1, livraison: 1, en_cours: 1, fin: 1, reprise: 1 };
  var DEHORS = { livraison: 1, en_cours: 1, fin: 1, reprise: 1 };
  function occupe(mid, jour, sauf) {
    return DB.reservations.filter(function (r) { return r.machine === mid && r.id !== sauf && ACTIFS[r.statut] && r.debut <= jour && r.fin >= jour; })[0];
  }
  function libre(m, debut, fin, sauf) {
    if (m.etat === "longue" || !m.visible) return false;
    for (var j = debut; j <= fin; j = addD(j, 1)) if (occupe(m.id, j, sauf)) return false;
    return true;
  }
  /* État de la machine vu par Neuwerth : Prêt, En check, En location */
  function etatMachine(m) {
    if (m.etat === "longue") return ["En location", "red", "location"];
    var enc = DB.reservations.filter(function (r) { return r.machine === m.id && DEHORS[r.statut]; })[0];
    if (enc) return ["En location", "or", "location", enc];
    if (m.etat === "check") return ["En check", "bl", "check"];
    var prep = DB.reservations.filter(function (r) { return r.machine === m.id && r.statut === "ot"; })[0];
    if (prep) return ["En préparation", "bl", "check", prep];
    return ["Prêt", "ok", "pret"];
  }
  var STATUTS = { demande: ["Demande", "or"], offre: ["Offre envoyée", "bl"], signee: ["Offre signée", "ok"], ot: ["Préparation atelier", "bl"], prete: ["Prête au départ", "ok"], livraison: ["En transport", "or"], en_cours: ["Chez le client", "ok"], fin: ["Fin confirmée", "or"], reprise: ["Reprise en cours", "or"], check: ["Check atelier", "bl"], facture: ["À facturer", "or"], terminee: ["Terminée", ""], refusee: ["Refusée", "red"], annulee: ["Annulée", "red"] };
  function pill(st) { var s = STATUTS[st] || [st, ""]; return '<span class="pill ' + s[1] + '">' + s[0] + "</span>"; }

  /* Ordre de travail créé automatiquement dès que l'offre est signée */
  function otAuto(r) {
    var m = machine(r.machine), t = ["Contrôle de sécurité", "Batterie chargée à 100 %", "Nettoyage", "Chargeur de batterie", "Clé et notice d'utilisation"];
    r.ot = { no: "OT-" + (2400 + DB.reservations.indexOf(r)), cree: iso(today()), livraison: r.mode === "livraison", adresse: r.adresse || "", acces: "", contact: r.contact, tel: r.tel, date: addD(r.debut, -1) < iso(today()) ? iso(today()) : addD(r.debut, -1), heure: "16:00", taches: t, autre: r.note || "", envoye: false };
    r.statut = "ot";
  }
  /* Que faire maintenant ? Une phrase simple par étape */
  var AIDE = {
    demande: "Choisissez la machine qui convient et envoyez l'offre au client.",
    offre: "Le client signe avec le lien reçu par e-mail. S'il est sur place, faites-le signer ici, sur l'écran.",
    ot: "Envoyez l'ordre de travail à l'atelier. Quand la machine est prête, saisissez la préparation (heures, état).",
    prete: "Organisez le transport, ou notez que le client vient la chercher.",
    livraison: "À la remise de la machine, faites signer la réception au client.",
    en_cours: "La machine est chez le client. Quand il annonce la fin, touchez « Fin annoncée ».",
    fin: "Organisez la reprise de la machine.",
    reprise: "Quand la machine est revenue au dépôt, touchez « Revenue ».",
    check: "Faites le check de retour à l'atelier et notez les réparations à facturer.",
    facture: "Vérifiez la facture finale puis envoyez-la.",
    terminee: "Location terminée. Rien à faire."
  };

  /* ---------- signature au doigt ---------- */
  function signature(cv) {
    var cx, fait = false, dn = false, r = cv.getBoundingClientRect();
    cv.width = r.width * 2; cv.height = r.height * 2; cx = cv.getContext("2d"); cx.scale(2, 2); cx.lineWidth = 2.2; cx.lineCap = "round"; cx.strokeStyle = "#1d1d1b";
    function pt(e) { var b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    cv.onpointerdown = function (e) { dn = true; fait = true; cv.setPointerCapture(e.pointerId); var p = pt(e); cx.beginPath(); cx.moveTo(p[0], p[1]); };
    cv.onpointermove = function (e) { if (!dn) return; var p = pt(e); cx.lineTo(p[0], p[1]); cx.stroke(); };
    cv.onpointerup = cv.onpointercancel = function () { dn = false; };
    return { ok: function () { return fait; }, png: function () { return cv.toDataURL("image/png"); }, clear: function () { cx.clearRect(0, 0, cv.width, cv.height); fait = false; } };
  }

  /* ---------- icônes ---------- */
  /* Pictogrammes noir et rouge, dans l'esprit de neuwerth.ch (dessinés pour la démo). */
  var K = 'fill="currentColor"', R = 'fill="var(--ac)"', SK = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"', SR = 'fill="none" stroke="var(--ac)" stroke-linecap="round"';
  function roue(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + K + '/><circle cx="' + x + '" cy="' + y + '" r="' + (r * .4) + '" fill="#fff"/>'; }
  var IC = {
    chel: '<path d="M18 28l4-16h12l4 16" ' + SK + ' stroke-width="2.5"/><path d="M6 28q0-4 4-4h8v4h26v14H6z" ' + K + '/><rect x="24" y="20" width="6" height="8" ' + K + '/><rect x="12" y="32" width="12" height="3" rx="1" ' + R + '/><rect x="45" y="6" width="4" height="38" ' + K + '/><rect x="49" y="40" width="13" height="3" ' + K + '/>' + roue(14, 46, 6) + roue(36, 46, 6),
    tele: '<path d="M8 36h40l4 8H6z" ' + K + '/><path d="M30 22h9l3 14H30z" ' + SK + ' stroke-width="2.5"/><path d="M14 34L28 21" ' + SR + ' stroke-width="7"/><path d="M28 21L47 5" ' + SK + ' stroke-width="5"/><path d="M47 5h8v4" ' + SK + ' stroke-width="2.5"/>' + roue(15, 46, 7) + roue(43, 46, 7),
    cis: '<path d="M12 7V2h40v5" ' + SK + ' stroke-width="2.5"/><rect x="12" y="7" width="40" height="6" ' + K + '/><path d="M18 13l28 9-28 9 28 9" ' + SK + ' stroke-width="3.5"/><path d="M46 13L18 22l28 9-28 9" ' + SK + ' stroke-width="3.5"/><rect x="10" y="40" width="44" height="6" rx="1" ' + K + '/><circle cx="17" cy="49" r="4" ' + R + '/><circle cx="47" cy="49" r="4" ' + R + '/>',
    mat: '<path d="M20 4h24v11H20zM20 9h24M32 4v11" ' + SK + ' stroke-width="2"/><rect x="18" y="15" width="28" height="3" ' + K + '/><rect x="30" y="18" width="4" height="11" ' + R + '/><rect x="30" y="29" width="4" height="12" ' + K + '/><rect x="17" y="41" width="30" height="7" rx="2" ' + K + '/><rect x="27" y="43" width="10" height="2" ' + R + '/><circle cx="22" cy="51" r="3" ' + K + '/><circle cx="42" cy="51" r="3" ' + K + '/>',
    depo: '<path d="M6 3h14v9H6z" ' + SK + ' stroke-width="2.5"/><path d="M20 10L40 16" ' + SK + ' stroke-width="4"/><path d="M40 16L28 28" ' + SR + ' stroke-width="5"/><path d="M28 28L36 38" ' + SK + ' stroke-width="4"/><rect x="29" y="35" width="14" height="6" ' + K + '/><rect x="20" y="41" width="32" height="6" rx="2" ' + K + '/>' + roue(25, 50, 4) + roue(47, 50, 4),
    camion: '<path d="M4 42V31l4-8h11v19" ' + SK + ' stroke-width="3"/><path d="M8 25h8v6H6z" ' + K + '/><rect x="4" y="39" width="56" height="4" ' + K + '/><path d="M24 39l5-11" ' + SR + ' stroke-width="5"/><path d="M29 28L54 11" ' + SK + ' stroke-width="4"/><rect x="52" y="3" width="9" height="9" ' + K + '/>' + roue(12, 47, 5) + roue(40, 47, 5) + roue(51, 47, 5),
    gerb: '<rect x="8" y="20" width="16" height="24" rx="2" ' + K + '/><rect x="10" y="26" width="12" height="3" ' + R + '/><path d="M16 20l-6-12h6" ' + SK + ' stroke-width="3"/><rect x="26" y="6" width="4" height="38" ' + K + '/><rect x="30" y="38" width="20" height="3" ' + K + '/><rect x="28" y="44" width="30" height="3" ' + K + '/>' + roue(14, 47, 4) + '<circle cx="54" cy="49" r="3" ' + K + '/>',
    retr: '<path d="M8 18h14l2 10" ' + SK + ' stroke-width="2.5"/><path d="M6 28h26v14H6z" ' + K + '/><rect x="10" y="32" width="12" height="3" ' + R + '/><rect x="36" y="4" width="4" height="30" ' + K + '/><rect x="40" y="30" width="14" height="3" ' + K + '/><path d="M32 40h26" ' + SK + ' stroke-width="3"/>' + roue(13, 46, 5) + '<circle cx="54" cy="46" r="4" ' + R + '/>',
    grue: '<path d="M8 40h36" ' + SK + ' stroke-width="8"/><circle cx="10" cy="40" r="2" fill="#fff"/><circle cx="42" cy="40" r="2" fill="#fff"/><rect x="14" y="27" width="22" height="9" rx="1" ' + K + '/><path d="M14 33L3 48M36 33l13 15" ' + SK + ' stroke-width="2.5"/><path d="M22 27L40 10" ' + SK + ' stroke-width="5"/><path d="M40 10L56 4" ' + SR + ' stroke-width="4"/><path d="M56 4v18" ' + SK + ' stroke-width="1.5"/><path d="M56 22v4a3 3 0 0 1-5 2" ' + SK + ' stroke-width="2"/>',
    lat: '<rect x="4" y="30" width="56" height="10" rx="1" ' + K + '/><path d="M46 30V16h10l3 6v8" ' + SK + ' stroke-width="2.5"/><rect x="24" y="8" width="4" height="22" ' + K + '/><rect x="32" y="8" width="4" height="22" ' + K + '/><rect x="6" y="24" width="38" height="4" rx="1" ' + R + '/>' + roue(13, 45, 6) + roue(52, 45, 6),
    tpe: '<path d="M14 22L22 5M18 3l8 4" ' + SK + ' stroke-width="3"/><rect x="6" y="20" width="16" height="22" rx="2" ' + K + '/><rect x="8" y="27" width="12" height="3" ' + R + '/><rect x="20" y="38" width="40" height="5" rx="1" ' + K + '/>' + roue(13, 46, 5) + '<circle cx="56" cy="47" r="3" ' + K + '/>',
    tpm: '<path d="M13 36L21 8" ' + SK + ' stroke-width="3"/><path d="M17 4h10v6H17z" ' + SK + ' stroke-width="2.5"/><rect x="8" y="30" width="10" height="10" rx="1" ' + K + '/><circle cx="13" cy="35" r="2" ' + R + '/><rect x="14" y="38" width="46" height="5" rx="1" ' + K + '/>' + roue(12, 46, 5) + '<circle cx="56" cy="47" r="3" ' + K + '/>',
    lourd: '<rect x="2" y="14" width="38" height="24" rx="1" ' + K + '/><rect x="6" y="20" width="30" height="3" ' + R + '/><path d="M42 20h11l7 9v9H42z" ' + K + '/><path d="M45 23h7l4 6H45z" fill="#fff"/>' + roue(12, 44, 6) + roue(28, 44, 6) + roue(52, 44, 6),
    pajero: '<path d="M2 34v-8l5-8h16l6 8h3v8z" ' + K + '/><path d="M9 20h6v6H6zM17 20h5l4 6h-9z" fill="#fff"/><path d="M32 30h4" ' + SK + ' stroke-width="2"/><rect x="36" y="20" width="26" height="14" rx="1" ' + SK + ' stroke-width="2.5"/><rect x="38" y="26" width="22" height="3" ' + R + '/>' + roue(10, 38, 5) + roue(26, 38, 5) + roue(49, 38, 5),
    vent: '<path d="M6 34h32q7 0 9 6v4H6z" ' + K + '/><path d="M14 34V18h20l10 6" ' + SK + ' stroke-width="4"/><path d="M8 32L4 24h6" ' + SK + ' stroke-width="2.5"/><rect x="47" y="14" width="3" height="28" ' + K + '/><circle cx="55" cy="21" r="5" ' + R + '/><circle cx="55" cy="34" r="5" ' + R + '/>' + roue(14, 47, 5) + roue(38, 47, 5)
  };
  IC.nac = IC.mat;
  function icone(n) { return '<svg viewBox="0 0 64 56" aria-hidden="true">' + (IC[n] || IC.chel) + "</svg>"; }
  var NI = {
    accueil: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    catalogue: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    mes: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M8 14h4"/>',
    caisse: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
    encours: '<path d="M4 6h16M4 12h16M4 18h10"/><circle cx="19" cy="18" r="2"/>',
    tableau: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    demandes: '<path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    planning: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 13h3M13 13h5M8 17h8"/>',
    flotte: '<path d="M4 18V8h7l4 6v4"/><path d="M18 4v14M18 16h4"/><circle cx="7" cy="19" r="2"/><circle cx="13" cy="19" r="2"/>',
    demande: '<path d="M4 4h16v12H8l-4 4z"/><path d="M12 7v6M9 10h6"/>',
    reglages: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    stats: '<path d="M4 19l5-6 4 3 7-9"/><path d="M15 7h5v5"/>'
  };
  function ni(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + NI[n] + "</svg>"; }

  /* ---------- navigation ---------- */
  var PRO = { encours: 1, caisse: 1, louer: 1, tableau: 1, demandes: 1, planning: 1, flotte: 1, reglages: 1, stats: 1, resa: 1, aide: 1, ot: 1, mail: 1, atelier: 1, envoyer: 1, appel: 1, transport: 1, reception: 1 }, PARTAGE = { offre: 1, facture: 1 };
  function renderNav(route) {
    var items = MODE === "pro"
      ? [["caisse", "Louer"], ["encours", "En cours"], ["planning", "Planning"]]
      : [["accueil", "Accueil"], ["demande", "Demander"], ["catalogue", "Machines"], ["mes", "Mes offres"]];
    var nd = DB.reservations.filter(function (r) { return r.statut === "demande"; }).length;
    var ns = DB.reservations.filter(function (r) { return r.statut === "offre" && (r.moi || r.client === DB.moi.client); }).length;
    var parent = { machine: "catalogue", reserver: "catalogue", offre: MODE === "pro" ? "tableau" : "mes", resa: "encours", aide: "caisse", mail: "encours", ot: "encours", atelier: "encours", transport: "encours", reception: "encours", facture: "encours", envoyer: "encours", offre: "encours", appel: "caisse", louer: "caisse", stats: "reglages", demandes: "tableau" };
    nav.innerHTML = items.map(function (i) {
      var on = route === i[0] || parent[route] === i[0], b = i[0] === "encours" ? DB.reservations.filter(function (r) { return ETG[r.statut] !== undefined && ETG[r.statut] < 5; }).length : i[0] === "mes" ? ns : 0;
      return '<a href="#' + i[0] + '"' + (on ? ' class="on" aria-current="page"' : "") + ">" + ni(i[0]) + i[1] + (b ? "<em>" + b + "</em>" : "") + "</a>";
    }).join("");
    document.querySelectorAll(".mode button").forEach(function (b) { b.classList.toggle("on", b.dataset.mode === MODE); });
  }
  document.querySelectorAll(".mode button").forEach(function (b) {
    b.onclick = function () { MODE = b.dataset.mode; localStorage.setItem(MKEY, MODE); go(MODE === "pro" ? "tableau" : "accueil"); };
  });

  var VUES = {};
  function render() {
    var h = (location.hash || "").slice(1).split("/"), route = h[0];
    var CLIENT = { accueil: 1, demande: 1, catalogue: 1, machine: 1, mes: 1, reserver: 1 };
    if (route === "tableau") route = "encours";
    if (!VUES[route] || CLIENT[route]) route = "caisse";
    MODE = "pro";
    renderNav(route);
    app.innerHTML = "";
    VUES[route](h[1], h[2], h[3]);
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  function pied() { return '<p class="mu" style="text-align:center;margin-top:20px">Démo : vraies machines, tarifs fictifs.<br><a href="#" class="rst" style="color:var(--ac);font-weight:700">Remettre à zéro</a> · <a href="#" class="rst" data-ex="1" style="color:var(--ac);font-weight:700">Charger des exemples</a></p>'; }
  function brancherPied() { app.querySelectorAll(".rst").forEach(function (a) { a.onclick = function (e) { e.preventDefault(); if (confirmer(a.dataset.ex)) reset(!!a.dataset.ex); }; }); }
  function confirmer(ex) { return DB.reservations.length === 0 || window.confirm(ex ? "Remplacer les données par des exemples ?" : "Effacer toutes les demandes et locations ?"); }

  /* ================= CÔTÉ CLIENT ================= */
  function visibles() { return DB.machines.filter(function (m) { return m.visible; }); }
  function carteMachine(m) {
    var t = iso(today()), dispo = libre(m, t, t);
    return '<a class="mc" href="#machine/' + m.id + '"><div class="img">' + icone(m.icone) + '</div><div class="tx"><b>' + esc(m.nom) + '</b><span class="mu">' + esc(cat(m.cat).nom) + "</span><div>" +
      '<span class="mu">' + esc(Object.keys(m.specs).slice(0, 2).map(function (k) { return m.specs[k]; }).join(" · ")) + " </span>" +
      (m.etat === "longue" ? '<span class="pill red">Indisponible</span>' : dispo ? '<span class="pill ok">Disponible</span>' : '<span class="pill or">Réservée aujourd\'hui</span>') + "</div></div></a>";
  }

  VUES.accueil = function () {
    var cats = DB.categories.map(function (c) {
      return '<a class="ctile" href="#demande/' + c.id + '">' + icone(c.id) + "<b>" + esc(c.nom) + "</b><span>" + esc(c.desc) + '</span><em>Demander une offre</em></a>';
    }).join("");
    app.innerHTML =
      '<section class="hero"><h1>Location de chariots élévateurs et de nacelles</h1><p>Décrivez votre besoin et vos dates : Neuwerth choisit la bonne machine et vous envoie une offre par e-mail, à signer en ligne.</p>' +
      '<a class="btn" href="#demande" style="position:relative;z-index:1">Demander une offre</a></section>' +
      '<h2 class="h2 rule">De quoi avez-vous besoin ?</h2><div class="grid">' + cats + "</div>" +
      '<div class="card" style="margin-top:14px"><b>Comment ça marche</b><ol class="mu" style="margin:6px 0 0;padding-left:20px"><li>Vous décrivez votre besoin, la durée, livraison ou enlèvement à Ardon.</li><li>Neuwerth vous envoie une offre par e-mail, avec la machine disponible et le transport.</li><li>Vous signez l\'offre en ligne. C\'est réservé.</li></ol></div>' +
      '<a class="btn g" href="#catalogue">Voir toutes nos machines</a>' + pied();
    brancherPied();
  };

  VUES.catalogue = function () {
    var q = recherche.toLowerCase();
    var list = visibles().filter(function (m) { return (!catFiltre || m.cat === catFiltre) && (!q || (m.nom + " " + cat(m.cat).nom + " " + m.id).toLowerCase().indexOf(q) >= 0); });
    app.innerHTML = '<h1 class="ph1">Catalogue</h1><p class="lead">' + visibles().length + " machines proposées à la location.</p>" +
      '<input class="f" id="q" type="search" placeholder="Rechercher…" value="' + esc(recherche) + '">' +
      '<div class="chips">' + [["", "Tout"]].concat(DB.categories.map(function (c) { return [c.id, c.nom]; })).map(function (c) { return '<button class="chip' + (catFiltre === c[0] ? " on" : "") + '" data-c="' + c[0] + '">' + esc(c[1]) + "</button>"; }).join("") + "</div>" +
      (list.length ? list.map(carteMachine).join("") : '<p class="empty">Aucune machine ne correspond.</p>');
    app.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { catFiltre = b.dataset.c; VUES.catalogue(); }; });
    var qi = $("q");
    qi.oninput = function () { recherche = qi.value; var p = qi.selectionStart; VUES.catalogue(); var n = $("q"); n.focus(); n.setSelectionRange(p, p); };
  };

  function calendrier(m, jours) {
    var t = today(), off = (t.getDay() + 6) % 7, out = ["lu", "ma", "me", "je", "ve", "sa", "di"].map(function (j) { return '<div class="h">' + j + "</div>"; });
    for (var i = 0; i < off; i++) out.push('<div class="d p"></div>');
    for (var k = 0; k < jours; k++) {
      var j = addD(iso(t), k), x = m.etat === "longue" || occupe(m.id, j);
      out.push('<div class="d' + (x ? " x" : "") + '" title="' + fd(j) + (x ? " · réservée" : " · libre") + '">' + new Date(j + "T00:00:00").getDate() + "</div>");
    }
    return '<div class="cal">' + out.join("") + "</div>";
  }

  /* Calendrier à toucher : 1er appui = premier jour, 2e appui = dernier jour */
  function picker(el, m, sel, onChange) {
    var attente = false;
    function dessine() {
      var t = today(), off = (t.getDay() + 6) % 7, out = ["lu", "ma", "me", "je", "ve", "sa", "di"].map(function (j) { return '<div class="h">' + j + "</div>"; });
      for (var i = 0; i < off; i++) out.push('<div class="d p"></div>');
      for (var k = 0; k < 63; k++) {
        var j = addD(iso(t), k), x = m && (m.etat === "longue" || occupe(m.id, j)), dt = new Date(j + "T00:00:00"), cl = x ? " x" : "";
        if (sel.a && j >= sel.a && j <= sel.b) cl += j === sel.a || j === sel.b ? " sel" : " in";
        out.push('<button type="button" class="d' + cl + '" data-j="' + j + '"' + (x ? " disabled" : "") + ">" + (dt.getDate() === 1 || k === 0 ? '<small>' + MS[dt.getMonth()] + "</small>" : "") + dt.getDate() + "</button>");
      }
      el.innerHTML = '<div class="cal pick">' + out.join("") + "</div>" +
        '<p class="pick-tx">' + (attente ? "Touchez maintenant le <b>dernier jour</b>." : sel.a ? "Du <b>" + fd(sel.a) + "</b> au <b>" + fd(sel.b) + "</b> · " + nbJours(sel.a, sel.b) + " jour" + (nbJours(sel.a, sel.b) > 1 ? "s" : "") + ' · <a href="#" class="pick-r">changer</a>' : "Touchez le <b>premier jour</b> de la location.") + "</p>";
      el.querySelectorAll("[data-j]").forEach(function (b) {
        b.onclick = function () {
          var j = b.dataset.j;
          if (!attente || j < sel.a) { sel.a = sel.b = j; attente = true; }
          else if (m && !libre(m, sel.a, j)) { toast("La machine est déjà réservée entre ces dates"); return; }
          else { sel.b = j; attente = false; }
          dessine(); onChange(sel, attente);
        };
      });
      var r = el.querySelector(".pick-r"); if (r) r.onclick = function (e) { e.preventDefault(); sel.a = sel.b = null; attente = false; dessine(); onChange(sel, true); };
    }
    dessine();
  }

  VUES.machine = function (id) {
    var m = machine(id); if (!m || !m.visible) return go("catalogue");
    var sp = Object.keys(m.specs).map(function (k) { return "<dt>" + esc(k) + "</dt><dd>" + esc(m.specs[k]) + "</dd>"; }).join("");
    app.innerHTML = '<div class="hd"><a class="back" href="#catalogue">← Catalogue</a></div>' +
      '<div class="big">' + icone(m.icone) + "</div>" +
      '<h1 class="ph1">' + esc(m.nom) + '</h1><p class="lead">' + esc(cat(m.cat).nom) + " · N° Neuwerth " + esc(m.id) + "</p>" +
      '<div class="card"><div class="row" style="text-align:center">' + [["jour", tarifs(m).jour], ["semaine", tarifs(m).semaine], ["mois", tarifs(m).mois], ["6 mois", tarifs(m).mois6], ["année", tarifs(m).an]].map(function (x) { return '<div><div class="kpi" style="font-size:26px">' + chf0(x[1]).replace("CHF ", "") + '</div><span class="mu">CHF / ' + x[0] + "</span></div>"; }).join("") + "</div>" +
      '<p class="mu" style="margin:10px 0 0;text-align:center">Prix hors TVA' + (m.permis ? " · <b>" + esc(m.permis) + " requis</b>" : "") + "</p></div>" +
      '<div class="card"><b>Caractéristiques</b><dl class="spec" style="margin:8px 0 0">' + sp + "</dl></div>" +
      (m.equip && m.equip.length ? '<div class="card"><b>Équipements</b><div class="chips" style="margin-bottom:0">' + m.equip.map(function (e) { return '<span class="pill ok">' + esc(e) + "</span>"; }).join("") + "</div></div>" : "") +
      (m.etat === "longue" ? '<p class="note">Cette machine est en location longue durée.</p><a class="btn" href="#demande/' + m.cat + '">Demander une machine équivalente</a>' :
        '<div class="card"><b>Disponibilités</b><p class="mu" style="margin:2px 0 8px">Vert : libre · rouge : déjà réservée</p>' + calendrier(m, 35) + '</div><a class="btn" href="#demande/' + m.cat + "/" + m.id + '">Demander une offre pour cette machine</a>');
    if ($("pk")) brancherPickerMachine(m);
  };

  function brancherPickerMachine(m) {
    var sel = { a: null, b: null };
    picker($("pk"), m, sel, function (s, att) { var g = $("go"); g.hidden = att || !s.a; if (s.a) g.href = "#reserver/" + m.id + "/" + s.a + "/" + s.b; if (!att && s.a) g.scrollIntoView({ behavior: "smooth", block: "nearest" }); });
  }

  VUES.reserver = function (id, qa, qb) {
    var m = machine(id); if (!m) return go("catalogue");
    var d0 = iso(today()), me = DB.moi, d1v = addD(d0, 1);
    for (var k = 1; k < 90 && !libre(m, d1v, addD(d1v, 4)); k++) d1v = addD(d0, k + 1);
    var d2v = addD(d1v, 4);
    if (qa && qb && qb >= qa && qa >= d0 && (m.etat === "longue" || libre(m, qa, qb))) { d1v = qa; d2v = qb; }
    app.innerHTML = '<div class="hd"><a class="back" href="#machine/' + m.id + '">← ' + esc(m.nom) + "</a></div>" +
      '<h1 class="ph1">Votre offre en direct</h1><p class="lead">Touchez vos dates, choisissez la livraison : le prix se calcule tout de suite.</p>' +
      '<form id="fr"><input type="hidden" id="d1" value="' + d1v + '"><input type="hidden" id="d2" value="' + d2v + '"><div class="card"><b>1. Vos dates</b><div id="pk" style="margin-top:8px"></div></div>' +
      '<div class="card"><b>2. Livraison</b><div class="chips"><button type="button" class="chip on" data-mo="enlevement">Enlèvement au dépôt d\'Ardon</button><button type="button" class="chip" data-mo="livraison">Livraison sur chantier</button></div>' +
      '<div id="livW" hidden><label class="l" for="zn">Zone</label><select class="f" id="zn">' + DB.zones.map(function (z) { return '<option value="' + z.id + '">' + esc(z.nom) + " · " + chf0(z.prix) + " le trajet</option>"; }).join("") + "</select>" +
      '<label class="l" for="adr">Adresse du chantier</label><input class="f" id="adr" placeholder="Rue, n°, NPA, localité"></div></div>' +
      '<div class="card offre-live"><b>3. Votre offre</b><div id="dv" style="margin-top:8px"></div></div>' +
      '<div class="card"><b>4. Vos coordonnées</b><label class="l" for="cl" style="margin-top:8px">Entreprise</label><input class="f" id="cl" value="' + esc(me.client) + '" required>' +
      '<div class="row"><div><label class="l" for="ct">Contact</label><input class="f" id="ct" value="' + esc(me.contact) + '" required></div><div><label class="l" for="tl">Téléphone</label><input class="f" id="tl" type="tel" value="' + esc(me.tel) + '" required></div></div>' +
      '<label class="l" for="em">E-mail</label><input class="f" id="em" type="email" value="' + esc(me.email) + '" required>' +
      '<label class="l" for="nt">Remarques (accès, horaires…)</label><textarea class="f" id="nt"></textarea>' +
      (m.permis ? '<label style="display:flex;gap:8px;align-items:flex-start;font-size:14px"><input type="checkbox" id="pm" required style="margin-top:3px"> Le conducteur a la qualification requise : ' + esc(m.permis) + ".</label>" : "") + "</div>" +
      '<button class="btn" id="go">Demander cette offre</button><p class="mu" style="text-align:center">Neuwerth vérifie et vous envoie l\'offre à signer avec ses conditions générales.</p></form>';
    var mode = "enlevement", d1 = $("d1"), d2 = $("d2");
    app.querySelectorAll("[data-mo]").forEach(function (b) {
      b.onclick = function () { mode = b.dataset.mo; app.querySelectorAll("[data-mo]").forEach(function (x) { x.classList.toggle("on", x === b); }); $("livW").hidden = mode !== "livraison"; $("adr").required = mode === "livraison"; maj(); };
    });
    var sel = { a: d1v, b: d2v };
    if (m.etat !== "longue") picker($("pk"), m, sel, function (s, att) { if (s.a) { d1.value = s.a; d2.value = s.b; } $("go").disabled = att || !s.a; maj(); });
    else $("pk").innerHTML = '<p class="mu">Indiquez vos dates souhaitées dans les remarques : Neuwerth vous proposera une machine équivalente.</p>';
    function maj() {
      if (d2.value < d1.value) d2.value = d1.value;
      d2.min = d1.value;
      var c = calcul(m, d1.value, d2.value, mode, $("zn").value), ok = libre(m, d1.value, d2.value);
      $("dv").innerHTML = '<p style="margin:0 0 6px"><b>' + esc(m.nom) + "</b><br>" + fd(d1.value) + (c.jours > 1 ? " → " + fd(d2.value) : "") + "</p>" + lignesPrix(c, m) +
        (ok ? '<p class="pill ok" style="margin-top:8px">Machine libre sur ces dates</p>' : '<p class="note">La machine est déjà réservée sur une partie de ces dates. Envoyez quand même la demande : Neuwerth vous proposera une machine équivalente.</p>');
    }
    $("zn").onchange = maj; maj();
    $("fr").onsubmit = function (e) {
      e.preventDefault();
      var v = function (i) { return $(i).value.trim(); };
      var r = { id: uid(), machine: m.id, debut: d1.value, fin: d2.value, client: v("cl"), contact: v("ct"), tel: v("tl"), email: v("em"), mode: mode, zone: mode === "livraison" ? $("zn").value : "", adresse: mode === "livraison" ? v("adr") : "", statut: "demande", note: v("nt"), cree: iso(today()), moi: true };
      DB.reservations.push(r); DB.moi = { client: r.client, contact: r.contact, tel: r.tel, email: r.email }; save();
      toast("Demande envoyée : Neuwerth vous envoie l'offre à signer"); go("mes");
    };
  };

  /* Demande d'offre : le besoin, la durée, livraison ou enlèvement à Ardon */
  VUES.demande = function (cid, mid) {
    var me = DB.moi, b = { cat: cid || "", tache: TACHE_CAT[cid] || "", usage: "", sol: "" }, sel = { a: null, b: null }, mode = "enlevement", m = mid ? machine(mid) : null, souhait = mid || "";
    app.innerHTML = '<h1 class="ph1">Demander une offre</h1><p class="lead">Décrivez votre besoin : nous choisissons la machine disponible qui convient.</p>' +
      '<form id="fr"><div class="card"><b>1. Votre besoin</b>' + (m ? '<p class="note">Machine souhaitée : ' + esc(m.nom) + " (N° " + esc(m.id) + "). Si elle n'est pas libre, nous proposons une machine équivalente.</p>" : "") +
      '<label class="l" style="margin-top:8px">Que voulez-vous faire ?</label><div class="chips" style="margin-top:0">' + TACHES.map(function (x) { return '<button type="button" class="chip' + (b.tache === x[0] ? " on" : "") + '" data-tk="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      '<div class="row"><div><label class="l" for="ch">Charge à lever (kg)</label><input class="f" id="ch" type="number" inputmode="numeric" placeholder="ex. 1200"></div><div><label class="l" for="ht">Hauteur de levée (m)</label><input class="f" id="ht" type="number" inputmode="decimal" step="0.1" placeholder="ex. 4"></div></div>' +
      '<div class="row"><div><label class="l">Où ?</label><div class="chips" style="margin-top:0">' + ["Intérieur", "Extérieur", "Les deux"].map(function (u) { return '<button type="button" class="chip" data-us="' + u + '">' + u + "</button>"; }).join("") + "</div></div></div>" +
      '<label class="l">Sol</label><div class="chips" style="margin-top:0">' + ["Lisse (béton)", "Irrégulier"].map(function (u) { return '<button type="button" class="chip" data-sol="' + u.split(" ")[0] + '">' + u + "</button>"; }).join("") + "</div>" +
      '<label class="l" for="tx">Précisions</label><textarea class="f" id="tx" placeholder="Ex. décharger des camions, allées de 3 m…"></textarea>' +
      '<div class="reco"><b>Les machines qui vous correspondent</b><p class="mu" style="margin:2px 0 8px">Classées automatiquement selon vos réponses. Touchez-en une pour la souhaiter.</p><div id="rc"></div></div></div>' +
      '<div class="card"><b>2. Durée</b><div id="pk" style="margin-top:8px"></div></div>' +
      '<div class="card"><b>3. Transport</b><div class="chips"><button type="button" class="chip on" data-mo="enlevement">Je viens la chercher à Ardon</button><button type="button" class="chip" data-mo="livraison">Livraison sur chantier</button></div>' +
      '<div id="livW" hidden><label class="l" for="adr">Adresse du chantier</label><input class="f" id="adr" placeholder="Rue, n°, NPA, localité"><label class="l" for="zn">Région</label><select class="f" id="zn">' + DB.zones.map(function (z) { return '<option value="' + z.id + '">' + esc(z.nom) + "</option>"; }).join("") + "</select></div></div>" +
      '<div class="card"><b>4. Vos coordonnées</b><label class="l" for="cl" style="margin-top:8px">Entreprise</label><input class="f" id="cl" value="' + esc(me.client) + '" required>' +
      '<div class="row"><div><label class="l" for="ct">Contact</label><input class="f" id="ct" value="' + esc(me.contact) + '" required></div><div><label class="l" for="tl">Téléphone</label><input class="f" id="tl" type="tel" value="' + esc(me.tel) + '" required></div></div>' +
      '<label class="l" for="em">E-mail (pour recevoir l\'offre)</label><input class="f" id="em" type="email" value="' + esc(me.email) + '" required></div>' +
      '<button class="btn" id="go" disabled>Envoyer ma demande</button><p class="mu" style="text-align:center" id="gm">Choisissez vos dates pour envoyer la demande.</p></form>';
    function chips(attr, fn) { app.querySelectorAll("[" + attr + "]").forEach(function (x) { x.onclick = function () { app.querySelectorAll("[" + attr + "]").forEach(function (y) { y.classList.toggle("on", y === x); }); fn(x.getAttribute(attr)); }; }); }
    chips("data-tk", function (v) { b.tache = v; b.cat = ""; reco(); });
    chips("data-us", function (v) { b.usage = v; reco(); });
    chips("data-sol", function (v) { b.sol = v; reco(); });
    $("ch").oninput = function () { b.charge = +$("ch").value || 0; reco(); };
    $("ht").oninput = function () { b.hauteur = +$("ht").value || 0; reco(); };
    function reco() {
      var l = DB.machines.filter(function (x) { return x.visible && x.etat !== "longue"; }).map(function (x) { return { m: x, s: score(x, b), libre: sel.a && !attenteDates ? liberee(x, sel.a, sel.b) : null }; })
        .sort(function (x, y) { return y.s.pct - x.s.pct || (y.libre === true) - (x.libre === true); }).slice(0, 4);
      $("rc").innerHTML = l.map(function (x, i) {
        var c = x.s.pct >= 85 ? "ok" : x.s.pct >= 60 ? "or" : "red";
        return '<button type="button" class="pick-m' + (souhait === x.m.id ? " on" : "") + '" data-sh="' + x.m.id + '"><div class="img fl">' + icone(x.m.icone) + '</div><div style="flex:1;min-width:0;text-align:left"><b>' + esc(x.m.nom) + "</b>" +
          '<div class="mu">' + x.m.cap + " kg · levée " + (x.m.lev / 1000).toLocaleString("fr-CH") + " m" + (x.s.why.length ? " · " + esc(x.s.why.join(", ")) : "") + "</div>" +
          '<span class="pill ' + c + '">' + (i === 0 && x.s.pct >= 60 ? "Meilleur choix · " : "") + x.s.pct + " %</span>" + (x.libre === true ? ' <span class="pill ok">Libre</span>' : x.libre === false ? ' <span class="pill red">Prise sur vos dates</span>' : "") + "</div></button>";
      }).join("");
      $("rc").querySelectorAll("[data-sh]").forEach(function (bt) { bt.onclick = function () { souhait = souhait === bt.dataset.sh ? "" : bt.dataset.sh; reco(); }; });
    }
    var attenteDates = true;
    chips("data-mo", function (v) { mode = v; $("livW").hidden = mode !== "livraison"; $("adr").required = mode === "livraison"; });
    reco();
    picker($("pk"), null, sel, function (s, att) { attenteDates = att; reco(); var ok = !att && s.a; $("go").disabled = !ok; $("gm").textContent = ok ? "Nous vous répondons par e-mail, en général dans la journée." : "Choisissez vos dates pour envoyer la demande."; });
    $("fr").onsubmit = function (e) {
      e.preventDefault();
      if (!sel.a) return toast("Choisissez vos dates");
      var v = function (i) { return $(i).value.trim(); };
      b.charge = +v("ch") || 0; b.hauteur = +v("ht") || 0; b.texte = v("tx");
      if (!b.cat) { var best = DB.machines.filter(function (x) { return x.visible; }).sort(function (x, y) { return score(y, b).pct - score(x, b).pct; })[0]; if (best) b.cat = best.cat; }
      var r = { id: uid(), machine: null, souhait: souhait, besoin: b, debut: sel.a, fin: sel.b, client: v("cl"), contact: v("ct"), tel: v("tl"), email: v("em"), mode: mode, zone: mode === "livraison" ? $("zn").value : "", adresse: mode === "livraison" ? v("adr") : "", statut: "demande", note: "", cree: iso(today()), moi: true };
      DB.reservations.push(r); DB.moi = { client: r.client, contact: r.contact, tel: r.tel, email: r.email }; save();
      toast("Demande envoyée : vous recevrez l'offre par e-mail"); go("mes");
    };
  };

  VUES.mes = function () {
    var me = DB.moi.client, list = DB.reservations.filter(function (r) { return r.moi || r.client === me; }).sort(function (a, b) { return a.debut < b.debut ? 1 : -1; });
    app.innerHTML = '<h1 class="ph1">Mes offres</h1><p class="lead">' + esc(me) + "</p>" +
      (list.length ? list.map(function (r) {
        var m = mr(r), c = calcul(m, r.debut, r.fin, r.mode, r.tr || r.zone, r.remise);
        return '<div class="card"><div style="display:flex;gap:8px;align-items:center"><b style="flex:1">' + (r.machine ? esc(m.nom) : "Demande d'offre · " + esc(cat(r.besoin.cat).nom)) + "</b>" + pill(r.statut) + '</div><div class="mu">' + periode(r) + " · " + (r.mode === "livraison" ? "livraison" : "enlèvement au dépôt") + (r.statut === "demande" ? "" : " · " + chf(c.ttc) + " TTC") + "</div>" + (RANG[r.statut] >= RANG.signee && r.statut !== "terminee" ? suivi(r) : "") +
          (r.statut === "demande" ? '<p class="mu" style="margin:6px 0 0">Neuwerth prépare votre offre et vous l\'envoie par e-mail.</p><button class="btn g sm" style="margin-top:8px" data-an="' + r.id + '">Annuler la demande</button>' : "") +
          (r.statut === "offre" ? '<a class="btn" style="margin-top:8px" href="#offre/' + r.id + '">Lire et signer l\'offre</a>' : "") +
          (r.statut === "en_cours" ? '<button class="btn" style="margin-top:8px" data-fin="' + r.id + '">Confirmer la fin de location</button><p class="mu" style="margin:6px 0 0">Neuwerth organise ensuite la reprise de la machine.</p>' : "") +
          (RANG[r.statut] >= RANG.signee ? '<div class="row" style="margin-top:8px"><a class="btn g sm" href="#offre/' + r.id + '">Offre signée</a>' + (r.factureLe ? '<a class="btn g sm" href="#facture/' + r.id + '">Facture</a>' : "") + "</div>" : "") +
          (r.statut === "terminee" && !r.avis ? '<div style="margin-top:8px"><span class="mu">Votre avis : </span>' + [1, 2, 3, 4, 5].map(function (n) { return '<button class="chip" data-av="' + r.id + '" data-n="' + n + '">' + n + " ★</button>"; }).join(" ") + "</div>" : "") +
          (r.avis ? '<p class="mu" style="margin:6px 0 0">Votre note : ' + "★".repeat(r.avis) + "</p>" : "") + "</div>";
      }).join("") : '<p class="empty">Aucune demande pour l\'instant.<br><a class="btn sm" style="margin-top:10px" href="#demande">Demander une offre</a></p>');
    app.querySelectorAll("[data-an]").forEach(function (b) { b.onclick = function () { resa(b.dataset.an).statut = "annulee"; save(); toast("Demande annulée"); render(); }; });
    app.querySelectorAll("[data-fin]").forEach(function (b) { b.onclick = function () { var r = resa(b.dataset.fin); r.statut = "fin"; r.finLe = iso(today()); save(); toast("Fin de location confirmée : Neuwerth organise la reprise"); render(); }; });
    app.querySelectorAll("[data-av]").forEach(function (b) { b.onclick = function () { resa(b.dataset.av).avis = +b.dataset.n; save(); toast("Merci pour votre avis"); render(); }; });
  };

  /* ----- l'offre : document avec conditions générales, signé en ligne ----- */
  function docOffre(r) {
    var m = machine(r.machine), c = calcul(m, r.debut, r.fin, r.mode, r.tr || r.zone, r.remise), no = (r.sl && r.sl.offre) || "OF-" + r.id.replace(/^r/, "").toUpperCase();
    return '<article class="doc"><div class="doc-h"><div class="logo" style="color:var(--tx)">NEUWERTH<b>LOCATION</b></div><div class="mu" style="text-align:right;font-size:12px">Neuwerth Logistics SA<br>Rue de la Greneye 12, 1957 Ardon<br>027 305 33 33</div></div>' +
      '<h2 class="h2" style="margin-top:10px">Offre de location ' + no + "</h2>" +
      '<p class="mu" style="margin:0">Établie le ' + fdl(r.offreLe || iso(today())) + " · valable " + DB.reglages.validite + " jours</p>" +
      '<div class="row" style="margin:12px 0"><div><small class="mu">Locataire</small><br><b>' + esc(r.client) + "</b><br>" + esc(r.contact) + "<br>" + esc(r.tel) + "<br>" + esc(r.email) + "</div>" +
      "<div><small class=\"mu\">Machine</small><br><b>" + esc(m.nom) + "</b><br>N° " + esc(m.id) + "<br>" + periode(r) + "<br>" + (r.mode === "livraison" ? "Livraison : " + esc(r.adresse) : "Enlèvement à Ardon") + "</div></div>" +
      lignesPrix(c, m) + (r.message ? '<p class="note">' + esc(r.message) + "</p>" : "") +
      '<details class="cg"' + (r.statut === "offre" ? " open" : "") + '><summary>Conditions générales de location</summary><div class="cgtx">' + esc(DB.reglages.cg).replace(/\n/g, "<br>") + "</div>" +
      (DB.reglages.cgFichier ? '<p><a class="btn g sm" download="' + esc(DB.reglages.cgFichier.nom) + '" href="' + DB.reglages.cgFichier.data + '">📎 ' + esc(DB.reglages.cgFichier.nom) + "</a></p>" : "") + "</details>" +
      (r.pj ? '<p><a class="btn g sm" download="' + esc(r.pj.nom) + '" href="' + r.pj.data + '">📎 Pièce jointe : ' + esc(r.pj.nom) + "</a></p>" : "") +
      (r.signature ? '<div class="sigok"><small class="mu">Lu et approuvé, signé le ' + fdl(r.signeLe) + " par " + esc(r.signePar) + '</small><br><img src="' + r.signature + '" alt="Signature du locataire"></div>' : "") +
      "</article>";
  }
  VUES.offre = function (id) {
    var r = resa(id); if (!r) return go(MODE === "pro" ? "demandes" : "mes");
    var signer = r.statut === "offre";
    if (!r.machine) return go(MODE === "pro" ? "envoyer/" + r.id : "mes");
    app.innerHTML = '<div class="hd"><a class="back" href="#encours">← En cours</a><button class="btn g sm" style="margin-left:auto" id="pr">Imprimer / PDF</button></div>' + (signer ? '<p class="next">👉 ' + AIDE.offre + "</p>" : "") + docOffre(r) +
      (signer ? '<div class="card"><b>Signature du client</b><label class="l" for="sn" style="margin-top:8px">Nom et prénom</label><input class="f" id="sn" value="' + esc(r.contact) + '">' +
        '<label style="display:flex;gap:8px;align-items:flex-start;font-size:14px;margin-bottom:8px"><input type="checkbox" id="cgok" style="margin-top:3px"> J\'ai lu et j\'accepte l\'offre et les conditions générales de location.</label>' +
        '<canvas class="sig" id="sg"></canvas><button type="button" class="btn g sm" id="sgc" style="margin:6px 0 10px">Effacer</button><button class="btn" id="sig">Signer et confirmer la location</button></div>' : "") +
      "";
    $("pr").onclick = function () { window.print(); };
    if (signer) {
      var s = signature($("sg"));
      $("sgc").onclick = s.clear;
      $("sig").onclick = function () {
        if (!$("cgok").checked) return toast("Cochez l'acceptation des conditions générales");
        if (!s.ok()) return toast("Il manque votre signature");
        r.signature = s.png(); r.signePar = $("sn").value.trim() || r.contact; r.signeLe = iso(today()); otAuto(r); save();
        toast("Offre signée. Vérifiez l'ordre de travail puis envoyez-le à l'atelier"); go("ot/" + r.id + "/modif");
      };
    }
  };

  /* ================= CÔTÉ NEUWERTH ================= */
  function ligneResa(r, actions) {
    var m = mr(r), c = calcul(m, r.debut, r.fin, r.mode, r.tr || r.zone, r.remise);
    return '<div class="card"><div style="display:flex;gap:8px;align-items:center"><b style="flex:1">' + esc(r.client) + "</b>" + pill(r.statut) + "</div>" +
      '<div class="mu">' + (r.machine ? esc(m.nom) + " · N° " + esc(m.id) : "Besoin : " + esc(besoinTx(r.besoin))) + "</div><div>" + periode(r) + ' · <span class="mu">' + c.jours + " j" + (r.machine ? " · " + chf0(c.ht) + " HT" : "") + "</span></div>" + (r.besoin && r.besoin.texte ? '<div class="mu">« ' + esc(r.besoin.texte) + " »</div>" : "") +
      '<div class="mu">' + (r.mode === "livraison" ? "🚚 Livraison : " + esc(r.adresse) : "Enlèvement à Ardon") + "</div>" +
      '<div class="mu">' + esc(r.contact) + ' · <a href="tel:' + esc(r.tel.replace(/\s/g, "")) + '" style="color:var(--ac);font-weight:700">' + esc(r.tel) + "</a></div>" +
      (r.note ? '<p class="note">' + esc(r.note) + "</p>" : "") + (actions || "") + "</div>";
  }
  /* Prochaine action selon l'étape du parcours */
  function btnSuite(r) {
    var m = mr(r), b = function (h, t, cl) { return '<a class="btn ' + (cl || "dk") + '" style="margin-top:8px" href="#' + h + '">' + t + "</a>"; };
    switch (r.statut) {
      case "demande": return '<div class="row" style="margin-top:8px"><a class="btn ok" href="#envoyer/' + r.id + '">Préparer l\'offre</a><button class="btn g" data-st="refusee" data-r="' + r.id + '">Refuser</button></div>';
      case "offre": return b("offre/" + r.id, "Faire signer le client", "g");
      case "signee": return b("ot/" + r.id, "Créer l'ordre de travail (préparation)");
      case "ot": return r.ot && !r.ot.envoye ? b("ot/" + r.id, "Envoyer l'ordre de travail à l'atelier") : m.etat === "check" ? '<p class="note">La machine est encore en check : terminez-le dans Flotte.</p>' : b("atelier/" + r.id, "Atelier : saisir la préparation");
      case "prete": return b("transport/" + r.id, r.mode === "livraison" ? "Organiser le transport aller" : "Planifier l'enlèvement");
      case "livraison": return b("reception/" + r.id, "Réception : signature du client");
      case "en_cours": return '<button class="btn dk" style="margin-top:8px" data-st="fin" data-r="' + r.id + '">Le client annonce la fin</button>';
      case "fin": return b("transport/" + r.id, "Organiser la reprise");
      case "reprise": return '<button class="btn dk" style="margin-top:8px" data-st="check" data-r="' + r.id + '">Machine revenue à l\'atelier</button>';
      case "check": return b("atelier/" + r.id, "Atelier : check de retour");
      case "facture": return b("facture/" + r.id, "Établir la facture finale");
    }
    return "";
  }
  function suivi(r) {
    var i = RANG[r.statut], n = ETAPES.length - 1;
    if (i == null) return "";
    return '<div class="prog"><div class="bar2"><i style="width:' + Math.round(i / n * 100) + '%"></i></div><span>Étape ' + i + " sur " + n + " · <b>" + ETAPES[i][1] + "</b>" + (ETAPES[i + 1] && i < n ? " · ensuite : " + ETAPES[i + 1][1].toLowerCase() : "") + "</span></div>";
  }
  /* Ligne compacte : touchez pour ouvrir, un seul bouton d'action */
  var PHASE = { demande: "offres", offre: "offres", signee: "atelier", ot: "atelier", prete: "transport", livraison: "transport", en_cours: "client", fin: "transport", reprise: "transport", check: "atelier", facture: "factures" };
  var ATTENTE = { offre: 1, en_cours: 1 };
  function afaire() { return DB.reservations.filter(function (r) { return PHASE[r.statut] && !ATTENTE[r.statut]; }).length; }
  function rowResa(r) {
    var m = mr(r), C = { demande: ["envoyer/", "Faire l'offre"], offre: ["offre/", "Signature"], signee: ["ot/", "Ordre de travail"], ot: [r.ot && !r.ot.envoye ? "ot/" : "atelier/", r.ot && !r.ot.envoye ? "Envoyer l'OT" : "Préparer"], prete: ["transport/", "Transport"], livraison: ["reception/", "Réception"], fin: ["transport/", "Reprise"], check: ["atelier/", "Check"], facture: ["facture/", "Facturer"] }[r.statut];
    var act = r.statut === "en_cours" ? '<button class="btn g sm" data-st="fin" data-r="' + r.id + '">Fin annoncée</button>' : r.statut === "reprise" ? '<button class="btn dk sm" data-st="check" data-r="' + r.id + '">Revenue</button>' : C ? '<a class="btn dk sm" href="#' + C[0] + r.id + '">' + C[1] + "</a>" : "";
    if (r.statut === "ot" && m.etat === "check") act = "";
    return '<div class="rw"><a class="rw-tx" href="#resa/' + r.id + '"><b>' + esc(r.client) + "</b>" + pill(r.statut) + '<span class="mu">' + (r.machine ? esc(m.modele) + " · N° " + esc(m.id) : esc(besoinTx(r.besoin))) + " · " + periode(r) + "</span></a>" + (act ? '<div class="rw-act">' + act + "</div>" : "") + "</div>";
  }
  function brancherStatuts(apres) {
    app.querySelectorAll("[data-st]").forEach(function (b) {
      b.onclick = function () {
        var r = resa(b.dataset.r); r.statut = b.dataset.st;
        if (r.statut === "fin") r.finLe = iso(today());
        if (r.statut === "check") machine(r.machine).etat = "check";
        save(); toast((STATUTS[r.statut] || [""])[0]); (apres || render)();
      };
    });
    app.querySelectorAll("[data-ot]").forEach(function (b) {
      b.onclick = function () { var r = resa(b.dataset.ot); r.statut = "ot"; r.ot = { no: "OT-" + (2400 + DB.reservations.indexOf(r)), cree: iso(today()) }; save(); toast("Ordre de travail " + r.ot.no + " envoyé à l'atelier"); render(); };
    });
  }

  var phaseFiltre = "";
  VUES.tableau = function () {
    var t = iso(today()), R = DB.reservations, cnt = { pret: 0, check: 0, location: 0 };
    DB.machines.forEach(function (m) { cnt[etatMachine(m)[2]]++; });
    var PH = [["", "Tout"], ["offres", "Offres"], ["atelier", "Atelier"], ["transport", "Transport"], ["client", "Chez le client"], ["factures", "Factures"]];
    var list = R.filter(function (r) { return PHASE[r.statut] && (!phaseFiltre || PHASE[r.statut] === phaseFiltre); })
      .sort(function (a, b) { return (ATTENTE[a.statut] ? 1 : 0) - (ATTENTE[b.statut] ? 1 : 0) || (a.debut < b.debut ? -1 : 1); });
    var faire = list.filter(function (r) { return !ATTENTE[r.statut]; }), att = list.filter(function (r) { return ATTENTE[r.statut]; });
    var chk = DB.machines.filter(function (m) { return m.etat === "check" && !R.some(function (r) { return r.machine === m.id && r.statut === "check"; }); });
    app.innerHTML = '<div class="etats"><a href="#flotte" class="e ok"><b>' + cnt.pret + '</b>Prêt</a><a href="#flotte" class="e bl"><b>' + cnt.check + '</b>En check</a><a href="#flotte" class="e or"><b>' + cnt.location + "</b>En location</a></div>" +
      '<a class="btn" href="#appel">+ Nouvelle demande</a>' +
      (R.length < 3 ? '<div class="card step" style="margin-top:12px"><span class="num">?</span><div><b>Première fois ?</b><p class="mu" style="margin:4px 0 0">Touchez « + Nouvelle demande » quand un client appelle. Ensuite, suivez le bouton affiché sur chaque ligne. <a href="#aide" style="color:var(--ac);font-weight:700">Mode d\'emploi</a></p></div></div>' : "") +
      '<div class="chips">' + PH.map(function (p) { var n = R.filter(function (r) { return PHASE[r.statut] && !ATTENTE[r.statut] && (!p[0] || PHASE[r.statut] === p[0]); }).length; return '<button class="chip' + (phaseFiltre === p[0] ? " on" : "") + '" data-ph="' + p[0] + '">' + p[1] + (n ? " · " + n : "") + "</button>"; }).join("") + "</div>" +
      chk.map(function (m) { return '<div class="rw"><div class="rw-tx"><b>' + esc(m.modele) + " · N° " + esc(m.id) + '</b><span class="pill bl">En check</span></div><div class="rw-act"><button class="btn ok sm" data-pret="' + m.id + '">Check OK</button></div></div>'; }).join("") +
      '<h2 class="h2">À faire <span class="pill">' + faire.length + "</span></h2>" + (faire.length ? faire.map(rowResa).join("") : '<p class="mu">Rien à faire ici. 👍</p>') +
      (att.length ? '<h2 class="h2">En attente <span class="pill">' + att.length + '</span></h2><p class="mu" style="margin-top:-4px">Signature du client, transport en route, machine chez le client…</p>' + att.map(rowResa).join("") : "") + pied();
    app.querySelectorAll("[data-ph]").forEach(function (b) { b.onclick = function () { phaseFiltre = b.dataset.ph; VUES.tableau(); }; });
    app.querySelectorAll("[data-pret]").forEach(function (b) { b.onclick = function () { machine(b.dataset.pret).etat = "pret"; save(); toast("Machine prête"); render(); }; });
    brancherStatuts(); brancherPied();
  };

  VUES.demandes = function () {
    var R = DB.reservations;
    function bloc(t, st, vide) {
      var l = R.filter(function (r) { return r.statut === st; }).sort(function (a, b) { return a.debut < b.debut ? -1 : 1; });
      return '<h2 class="h2">' + t + "</h2>" + (l.length ? l.map(function (r) {
        var conflit = st === "demande" && r.machine && !libre(machine(r.machine), r.debut, r.fin, r.id);
        return ligneResa(r, (conflit ? '<p class="note">⚠️ Conflit : la machine est déjà prise sur ces dates. Proposez une machine équivalente.</p>' : "") + btnSuite(r));
      }).join("") : '<p class="mu">' + vide + "</p>");
    }
    app.innerHTML = '<h1 class="ph1">Demandes</h1><p class="lead">Demandes reçues en ligne ou par téléphone. Vérifiez, ajustez si besoin et envoyez l\'offre à signer.</p><a class="btn" href="#appel">+ Nouvelle demande (appel client)</a>' +
      bloc("Nouvelles demandes", "demande", "Aucune demande en attente. 👍") + bloc("Offres envoyées, à signer", "offre", "Aucune.") + bloc("Offres signées, départ à venir", "signee", "Aucune.");
    brancherStatuts();
  };

  /* Neuwerth fait l'offre : choix de la machine disponible, avec ou sans transport */
  VUES.envoyer = function (id) {
    var r = resa(id); if (!r) return go("tableau");
    var pj = r.pj || null, ouvert = false, mid = r.machine || "", mode = r.mode, tr = r.tr ? JSON.parse(JSON.stringify(r.tr)) : { veh: "nw", zone: "z1", type: "22t", grue: false };
    app.innerHTML = '<div class="hd"><a class="back" href="#tableau">← À faire</a></div><h1 class="ph1">Faire l\'offre</h1>' +
      '<div class="card"><b>' + esc(r.client) + "</b> · " + esc(r.contact) + '<div class="mu">' + esc(r.email) + " · " + esc(r.tel) + "</div>" +
      (r.besoin ? '<p style="margin:8px 0 0">Besoin : <b>' + esc(besoinTx(r.besoin) || "à préciser") + "</b></p>" + (r.besoin.texte ? '<p class="mu" style="margin:2px 0 0">« ' + esc(r.besoin.texte) + " »</p>" : "") : "") +
      (r.souhait ? '<p class="mu" style="margin:4px 0 0">Machine souhaitée : N° ' + esc(r.souhait) + "</p>" : "") +
      '<p style="margin:4px 0 0">' + periode(r) + " · " + nbJours(r.debut, r.fin) + " j · " + (r.mode === "livraison" ? "souhaite la livraison" + (r.adresse ? " : " + esc(r.adresse) : "") : "vient la chercher à Ardon") + "</p></div>" +
      '<h2 class="h2">Machine proposée</h2><p class="mu" style="margin-top:-4px">' + (r.besoin && r.besoin.cat ? esc(cat(r.besoin.cat).nom) + " libres sur ces dates, la plus adaptée en premier." : "Machines libres sur ces dates.") + '</p><div id="ml"></div>' +
      '<h2 class="h2">Transport</h2><div class="card"><div class="chips" style="margin-top:0"><button type="button" class="chip" data-mo="livraison">Avec transport</button><button type="button" class="chip" data-mo="enlevement">Sans transport (enlèvement à Ardon)</button></div>' +
      '<div id="znW"><div id="trW"></div>' + '<input class="f" id="adr" value="' + esc(r.adresse) + '" placeholder="Adresse du chantier"></div></div>' +
      '<h2 class="h2">Prix</h2><div class="card"><div class="row"><div><label class="l" for="d1">Du</label><input class="f" type="date" id="d1" value="' + r.debut + '"></div><div><label class="l" for="d2">Au</label><input class="f" type="date" id="d2" value="' + r.fin + '"></div></div>' +
      '<label class="l" for="rm">Remise sur la location (%)</label><input class="f" id="rm" type="number" min="0" max="50" value="' + (r.remise || 0) + '"><div id="pv"></div></div>' +
      '<div class="card"><label class="l" for="ms">Message au client</label><textarea class="f" id="ms" placeholder="Merci pour votre demande. Livraison prévue le matin entre 7 h et 9 h.">' + esc(r.message || "") + "</textarea>" +
      '<label class="btn g" style="cursor:pointer">📎 Joindre un document<input type="file" id="pjf" accept=".pdf,image/*" hidden></label><p class="mu" id="pjn" style="margin:6px 0 0">' + (pj ? esc(pj.nom) : "Aucun document joint.") + "</p>" +
      '<p class="mu" style="margin:8px 0 0">Les conditions générales sont jointes automatiquement.</p></div>' +
      '<button class="btn" id="env">Envoyer l\'offre par e-mail</button>';
    function liste() {
      var a = $("d1").value, b = $("d2").value < a ? a : $("d2").value;
      var bc = r.besoin && r.besoin.cat, l = DB.machines.filter(function (m) { return m.etat !== "longue" && (!bc || m.cat === bc); }).map(function (m) { var sc = score(m, r.besoin || {}); return { m: m, libre: liberee(m, a, b, r.id), ok: sc.pct >= 85, sc: sc }; })
        .sort(function (x, y) { return (y.libre - x.libre) || ((x.m.id === r.souhait ? 0 : 1) - (y.m.id === r.souhait ? 0 : 1)) || (y.sc.pct - x.sc.pct); });
      if (!mid) { var f = l.filter(function (x) { return x.libre && x.m.id === r.souhait; })[0] || l.filter(function (x) { return x.libre; })[0]; if (f) mid = f.m.id; }
      l = l.filter(function (x) { return x.libre; });
      if (mid && !l.some(function (x) { return x.m.id === mid; })) mid = l.length ? l[0].m.id : "";
      var vus = ouvert ? l : l.filter(function (x) { return x.m.id === mid; });
      $("ml").innerHTML = (l.length ? "" : '<div class="card"><p style="margin:0">Aucune machine de ce type libre sur ces dates. Changez les dates ci-dessous.</p></div>') + vus.map(function (x) {
        var m = x.m;
        return '<button type="button" class="pick-m' + (mid === m.id ? " on" : "") + '" data-m="' + m.id + '"' + (x.libre ? "" : " disabled") + '><div class="img fl">' + icone(m.icone) + '</div><div style="flex:1;min-width:0;text-align:left"><b>' + esc(m.nom) + '</b><div class="mu">N° ' + esc(m.id) + " · " + m.cap + " kg · " + (m.lev / 1000).toLocaleString("fr-CH") + " m · " + m.heures + " h</div>" +
          (x.libre ? '<span class="pill ' + (x.sc.pct >= 85 ? "ok" : x.sc.pct >= 60 ? "or" : "red") + '">Correspond à ' + x.sc.pct + " %</span>" + (x.sc.why.length ? ' <span class="mu" style="font-size:12px">' + esc(x.sc.why.join(", ")) + "</span>" : "") + (m.etat === "check" ? ' <span class="pill bl">En check</span>' : "") + (m.id === r.souhait ? ' <span class="pill or">Souhaitée</span>' : "") : '<span class="pill red">Prise sur ces dates</span>') + "</div></button>";
      }).join("");
      if (l.length > 1) $("ml").innerHTML += '<button type="button" class="btn g" id="chg">' + (ouvert ? "Fermer la liste" : "Changer de machine (" + l.length + " libres" + (bc ? " · " + esc(cat(bc).nom) : "") + ")") + "</button>";
      $("ml").querySelectorAll("[data-m]").forEach(function (bt) { bt.onclick = function () { mid = bt.dataset.m; ouvert = false; liste(); window.scrollTo(0, $("ml").getBoundingClientRect().top + window.scrollY - 140); }; });
      if ($("chg")) $("chg").onclick = function () { ouvert = !ouvert; liste(); };
      prixMaj();
    }
    function prixMaj() {
      app.querySelectorAll("[data-mo]").forEach(function (x) { x.classList.toggle("on", x.dataset.mo === mode); });
      $("znW").hidden = mode !== "livraison";
      var v = vehicule(tr.veh) || DB.transport.vehicules[0]; tr.veh = v.id; if (v.zones.indexOf(tr.zone) < 0) tr.zone = v.zones[0]; if (v.types.length && !v.types.some(function (t) { return t[0] === tr.type; })) tr.type = v.types[0][0];
      $("trW").innerHTML = '<div class="row"><select class="f" id="tv">' + DB.transport.vehicules.map(function (x) { return '<option value="' + x.id + '"' + (x.id === v.id ? " selected" : "") + ">" + esc(x.nom) + "</option>"; }).join("") + '</select><select class="f" id="tz">' + v.zones.map(function (z) { return '<option value="' + z + '"' + (z === tr.zone ? " selected" : "") + ">" + esc(nomZone(z)) + "</option>"; }).join("") + "</select></div>" +
        (v.types.length ? '<div class="row"><select class="f" id="tt">' + v.types.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === tr.type ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + '</select><label class="f" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="tg"' + (tr.grue ? " checked" : "") + "> Supplément grue</label></div>" : "");
      $("tv").onchange = function () { tr.veh = this.value; prixMaj(); }; $("tz").onchange = function () { tr.zone = this.value; prixMaj(); };
      if ($("tt")) $("tt").onchange = function () { tr.type = this.value; prixMaj(); }; if ($("tg")) $("tg").onchange = function () { tr.grue = this.checked; prixMaj(); };
      var m = machine(mid);
      $("pv").innerHTML = m ? lignesPrix(calcul(m, $("d1").value, $("d2").value, mode, tr, +$("rm").value || 0), m) : '<p class="mu">Choisissez une machine.</p>';
    }
    app.querySelectorAll("[data-mo]").forEach(function (x) { x.onclick = function () { mode = x.dataset.mo; prixMaj(); }; });
    $("d1").onchange = liste; $("d2").onchange = liste; $("rm").oninput = prixMaj;
    liste();
    $("pjf").onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      if (f.size > 1.5e6) return toast("Fichier trop lourd pour la démo (1,5 Mo max)");
      var fr = new FileReader(); fr.onload = function () { pj = { nom: f.name, data: fr.result }; $("pjn").textContent = f.name; }; fr.readAsDataURL(f);
    };
    $("env").onclick = function () {
      if (!mid) return toast("Choisissez une machine");
      if ($("d2").value < $("d1").value) return toast("Dates incohérentes");
      if (mode === "livraison" && !$("adr").value.trim()) return toast("Indiquez l'adresse de livraison");
      r.machine = mid; r.debut = $("d1").value; r.fin = $("d2").value; r.mode = mode; r.tr = mode === "livraison" ? JSON.parse(JSON.stringify(tr)) : null; r.zone = ""; r.adresse = mode === "livraison" ? $("adr").value.trim() : "";
      r.remise = Math.max(0, Math.min(50, +$("rm").value || 0)); r.message = $("ms").value.trim(); r.pj = pj;
      r.statut = "offre"; r.offreLe = iso(today()); save(); go("mail/offre/" + r.id);
    };
  };

  /* E-mail : aperçu de ce qui part, et bouton pour l'ouvrir dans la messagerie */
  function lienApp(h) { return location.href.split("#")[0] + "#" + h; }
  VUES.mail = function (type, id) {
    var r = resa(id); if (!r) return go("tableau");
    var m = mr(r), to, sujet, corps, g = DB.reglages;
    if (type === "ot") {
      var o = r.ot || {};
      to = g.mailAtelier; sujet = "Ordre de travail " + o.no + " · " + m.nom + " N° " + m.id;
      corps = "Bonjour,\n\nMerci de préparer la machine suivante pour une location.\n\nMachine : " + m.nom + " (N° " + m.id + ")\nPrête le : " + fd(o.date) + " à " + o.heure + "\nLocation : " + periode(r) + "\nClient : " + r.client + "\nContact sur place : " + o.contact + ", " + o.tel + "\n" +
        (o.livraison ? "Adresse de livraison : " + o.adresse + (o.acces ? "\nAccès : " + o.acces : "") : "Enlèvement par le client au dépôt d'Ardon") + "\n\nÀ préparer :\n" + o.taches.map(function (t) { return "- " + t; }).join("\n") + (o.autre ? "\n- " + o.autre : "") +
        "\n\nOrdre de travail complet : " + lienApp("ot/" + r.id) + "\n\nMerci,\nNeuwerth Location";
    } else {
      to = r.email; sujet = "Votre offre de location Neuwerth · " + m.nom;
      corps = "Bonjour " + r.contact + ",\n\nMerci pour votre demande. Voici notre offre pour la location de : " + m.nom + ", du " + fd(r.debut) + " au " + fd(r.fin) + ".\n\nTotal : " + chf(calcul(m, r.debut, r.fin, r.mode, r.tr || r.zone, r.remise).ttc) + " TTC.\n" + (r.message ? "\n" + r.message + "\n" : "") +
        "\nLire et signer l'offre en ligne : " + lienApp("offre/" + r.id) + "\n\nAvec nos meilleures salutations,\nNeuwerth Logistics SA · 027 305 33 33";
    }
    app.innerHTML = '<div class="hd"><a class="back" href="#encours">← En cours</a></div><h1 class="ph1">' + (type === "ot" ? "Envoyé à l'atelier" : "Offre envoyée") + "</h1>" +
      '<p class="lead">' + (type === "ot" ? "L'ordre de travail part par e-mail à l'atelier." : "Le client reçoit l'offre par e-mail, avec un lien pour la signer en ligne.") + "</p>" +
      '<div class="mail"><div class="mh"><span class="mu">À</span> ' + (to ? esc(to) : '<input class="f" id="to" type="email" placeholder="e-mail de l\'atelier" style="margin:0">') + '</div><div class="mh"><span class="mu">Objet</span> <b>' + esc(sujet) + '</b></div><div class="mb">' + esc(corps).replace(/\n/g, "<br>") + "</div></div>" +
      '<a class="btn" id="mt">Ouvrir dans ma messagerie</a><p class="mu" style="text-align:center">Dans la démo, l\'e-mail n\'est pas envoyé automatiquement : ce bouton le prépare dans votre messagerie.</p>' +
      (type === "offre" && r.statut === "offre" ? '<a class="btn g" href="#offre/' + r.id + '">✍ Le client est là : signer sur ce téléphone</a>' : "") +
      '<a class="btn g" href="#encours" style="margin-top:8px">Retour à « En cours »</a>';
    function lien() { var dest = to || ($("to") && $("to").value.trim()) || ""; $("mt").href = "mailto:" + encodeURIComponent(dest) + "?subject=" + encodeURIComponent(sujet) + "&body=" + encodeURIComponent(corps); }
    if ($("to")) $("to").oninput = function () { g.mailAtelier = $("to").value.trim(); save(); lien(); };
    lien();
    if (type === "ot" && r.ot) { r.ot.envoye = true; save(); }
    toast(type === "ot" ? "Ordre de travail envoyé à l'atelier" : "Offre envoyée au client");
  };

  var plDebut = null;
  var plCat = "";
  VUES.planning = function () {
    if (!plDebut) plDebut = addD(iso(today()), -2);
    var N = 21, jours = [], t = iso(today());
    for (var i = 0; i < N; i++) jours.push(addD(plDebut, i));
    var head = '<tr><th></th>' + jours.map(function (j) { var x = new Date(j + "T00:00:00"), we = x.getDay() % 6 === 0; return '<th class="' + (we ? "we " : "") + (j === t ? "td" : "") + '">' + JS[x.getDay()].slice(0, 2) + "<br>" + x.getDate() + "</th>"; }).join("") + "</tr>";
    var fin = jours[N - 1], resv = DB.machines.filter(function (m) { return DB.reservations.some(function (r) { return r.machine === m.id && ACTIFS[r.statut] && r.debut <= fin && r.fin >= plDebut; }); });
    var liste = plCat ? DB.machines.filter(function (m) { return m.cat === plCat; }) : resv;
    var cats = DB.categories.filter(function (c) { return DB.machines.some(function (m) { return m.cat === c.id; }); });
    var rows = liste.map(function (m) {
      var cells = "", k = 0, e = etatMachine(m);
      if (m.etat === "longue") cells = '<td class="b lg2" colspan="' + N + '">en location</td>';
      else while (k < N) {
        var j = jours[k], r = occupe(m.id, j), we = new Date(j + "T00:00:00").getDay() % 6 === 0;
        if (r) {
          var span = 1; while (k + span < N && occupe(m.id, jours[k + span]) === r) span++;
          var cl = r.statut === "demande" ? " att" : r.statut === "offre" ? " off" : r.statut === "ot" || r.statut === "prete" || r.statut === "signee" ? " prep" : "";
          cells += '<td class="b' + cl + '" colspan="' + span + '"><a href="#resa/' + r.id + '" style="display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-width:' + span * 30 + 'px;padding:0 4px">' + esc(r.client) + "</a></td>";
          k += span;
        } else { cells += '<td class="' + (we ? "we" : "") + '"></td>'; k++; }
      }
      return '<tr><td class="nm" title="' + esc(m.nom) + '"><span class="dot ' + e[1] + '"></span>' + esc(m.modele) + " · " + esc(m.id) + "</td>" + cells + "</tr>";
    }).join("");
    app.innerHTML = '<h1 class="ph1">Planning</h1>' +
      '<div class="mqs"><button class="mq' + (plCat ? "" : " on") + '" data-pc="">Réservées<span>' + resv.length + " machine" + (resv.length > 1 ? "s" : "") + "</span></button>" + cats.map(function (c) { return '<button class="mq' + (plCat === c.id ? " on" : "") + '" data-pc="' + c.id + '">' + esc(c.nom) + "</button>"; }).join("") + "</div>" +
      '<div class="row" style="margin-bottom:8px"><button class="btn g sm" id="pv">← 1 semaine</button><button class="btn g sm" id="pt">Aujourd\'hui</button><button class="btn g sm" id="pn">1 semaine →</button></div>' +
      (rows ? '<div class="pl"><table><thead>' + head + "</thead><tbody>" + rows + "</tbody></table></div>" : '<div class="card"><p style="margin:0">Aucune réservation sur ces 3 semaines.</p><p class="mu" style="margin:6px 0 0">Touchez un type de machine pour voir ses machines, ou louez-en une dans « Louer ».</p></div>') +
      '<div class="lg"><span><i style="background:var(--ac)"></i>En location</span><span><i style="background:#6b46c1"></i>Signée / préparation</span><span><i style="background:#2b6cb0"></i>Offre envoyée</span><span><i style="background:var(--or)"></i>Demande</span><span><i style="background:#8a96a0"></i>En location (admin)</span></div>' +
      '<div class="lg"><span><span class="dot ok"></span>Prêt</span><span><span class="dot bl"></span>En check</span><span><span class="dot or"></span>En location</span></div>';
    $("pv").onclick = function () { plDebut = addD(plDebut, -7); VUES.planning(); };
    $("pn").onclick = function () { plDebut = addD(plDebut, 7); VUES.planning(); };
    $("pt").onclick = function () { plDebut = null; VUES.planning(); };
    app.querySelectorAll("[data-pc]").forEach(function (b) { b.onclick = function () { plCat = b.dataset.pc; VUES.planning(); }; });
  };

  VUES.resa = function (id) {
    var r = resa(id); if (!r) return go("planning");
    var cons = DB.edl.filter(function (e) { return e.resa === r.id; });
    app.innerHTML = '<div class="hd"><a class="back" href="#planning">← Planning</a></div><h1 class="ph1">Location</h1>' + (AIDE[r.statut] ? '<p class="next">👉 ' + AIDE[r.statut] + "</p>" : "") + ligneResa(r, suivi(r) + btnSuite(r) +
      (r.statut !== "demande" && r.statut !== "refusee" && r.statut !== "annulee" ? '<a class="btn g" style="margin-top:8px" href="#offre/' + r.id + '">Voir l\'offre' + (r.signature ? " signée" : "") + "</a>" : "") + (r.factureLe ? '<a class="btn g" style="margin-top:8px" href="#facture/' + r.id + '">Voir la facture</a>' : "")) +
      journal(r) +
      (cons.length ? '<h2 class="h2">Constats</h2>' + cons.map(function (e) {
        var ko = e.points.filter(function (p) { return p[1] === "ko"; });
        return '<div class="card"><b>' + (e.type === "depart" ? "Préparation atelier (départ)" : "Check atelier (retour)") + "</b> · " + fd(e.date) + " · compteur " + esc(e.compteur) + " h" + (e.batterie ? " · batterie " + esc(e.batterie) + " %" : "") + '<div class="mu">' + (ko.length ? "À signaler : " + ko.map(function (p) { return esc(p[0]); }).join(", ") : "Rien à signaler") + "</div>" +
          (e.remarque ? '<p class="note">' + esc(e.remarque) + "</p>" : "") + (e.photos && e.photos.length ? '<div class="phs">' + e.photos.map(function (s) { return '<img src="' + s + '" alt="">'; }).join("") + "</div>" : "") +
          (e.reparations && e.reparations.length ? '<p class="mu" style="margin:6px 0 0">Réparations : ' + e.reparations.map(function (x) { return esc(x[0]) + " (" + chf0(x[1]) + ")"; }).join(", ") + "</p>" : "") + (e.visa ? '<p class="mu" style="margin:4px 0 0">Visa atelier : ' + esc(e.visa) + "</p>" : "") + (e.signature ? '<img src="' + e.signature + '" alt="Signature du client" style="max-width:220px;border:1px solid var(--bd);border-radius:8px;margin-top:6px">' : "") + "</div>";
      }).join("") : "");
    brancherStatuts();
  };

  var POINTS = ["Carrosserie et capots", "Fourches, mât ou plateforme", "Pneus et roues", "Batterie, chargeur ou carburant", "Éclairage et avertisseur", "Dispositifs de sécurité", "Fuites (huile, hydraulique)", "Propreté"];
  /* Atelier : préparation (ordre de travail) au départ, check au retour avec réparations */
  VUES.atelier = function (id) {
    var r = resa(id); if (!r) return go("tableau");
    if (r.statut !== "ot" && r.statut !== "check") return go("resa/" + r.id);
    var m = machine(r.machine), type = r.statut === "check" ? "retour" : "depart", st = {}, photos = [], rep = [];
    var dep = DB.edl.filter(function (e) { return e.resa === r.id && e.type === "depart"; })[0];
    app.innerHTML = '<div class="hd"><a class="back" href="#encours">← En cours</a></div>' +
      '<h1 class="ph1">' + (type === "depart" ? "Check départ" : "Check retour") + '</h1><p class="lead">' + (r.ot ? esc(r.ot.no) + " · " : "") + esc(m.nom) + " · N° " + esc(m.id) + "<br>" + esc(r.client) + " · " + periode(r) + "</p>" +
      (type === "depart" && r.ot ? otResume(r) : "") +
      (type === "retour" && dep ? '<p class="note">Au départ : ' + esc(dep.compteur) + " h, batterie " + esc(dep.batterie) + " %" + (dep.remarque ? ", " + esc(dep.remarque) : "") + "</p>" : "") +
      '<div class="card">' + POINTS.map(function (p, i) { return '<div class="ck"><span>' + esc(p) + '</span><div class="seg"><button class="ok" data-i="' + i + '" data-v="ok">OK</button><button class="ko" data-i="' + i + '" data-v="ko">À signaler</button></div></div>'; }).join("") + "</div>" +
      '<div class="card"><div class="row"><div><label class="l" for="cp">Compteur (h)</label><input class="f" id="cp" type="number" inputmode="numeric" value="' + m.heures + '" min="' + m.heures + '"></div><div><label class="l" for="bt">Batterie / carburant (%)</label><input class="f" id="bt" type="number" min="0" max="100" value="100"></div></div>' +
      '<label class="l" for="rq">État et remarques</label><textarea class="f" id="rq" placeholder="Rayure côté gauche, fourche légèrement tordue…"></textarea>' +
      '<label class="btn g" style="cursor:pointer">📷 Ajouter des photos<input type="file" id="ph" accept="image/*" capture="environment" multiple hidden></label><div class="phs" id="phs"></div></div>' +
      (type === "retour" ? '<div class="card"><b>Réparations à facturer</b><p class="mu" style="margin:2px 0 8px">Dommages hors usure normale (CG art. 4). Laissez vide si rien à facturer.</p><div id="rl"></div>' +
        '<div class="row"><input class="f" id="rd" placeholder="Désignation (ex. rétroviseur)" style="flex:3"><input class="f" id="rp" type="number" min="0" placeholder="CHF"></div><button type="button" class="btn g sm" id="ra">+ Ajouter</button></div>' : "") +
      '<div class="card"><label class="l" for="vs">Visa du mécanicien</label><input class="f" id="vs" placeholder="Nom"></div>' +
      '<button class="btn" id="ok">' + (type === "depart" ? "Check départ OK : machine prête" : "Check retour terminé") + "</button>";
    app.querySelectorAll(".seg button").forEach(function (b) {
      b.onclick = function () { st[b.dataset.i] = b.dataset.v; b.parentNode.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); }); };
    });
    $("ph").onchange = function (e) {
      Array.prototype.forEach.call(e.target.files, function (f) {
        var img = new Image(), u = URL.createObjectURL(f);
        img.onload = function () { var c = document.createElement("canvas"), s = Math.min(1, 480 / Math.max(img.width, img.height)); c.width = img.width * s; c.height = img.height * s; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); var d = c.toDataURL("image/jpeg", .7); photos.push(d); URL.revokeObjectURL(u); $("phs").insertAdjacentHTML("beforeend", '<img src="' + d + '" alt="">'); };
        img.src = u;
      });
    };
    function majRep() { $("rl").innerHTML = rep.map(function (x, i) { return '<div class="ln"><span>' + esc(x[0]) + '</span><b>' + chf(x[1]) + ' <a href="#" data-rx="' + i + '" style="color:var(--ac)">✕</a></b></div>'; }).join(""); $("rl").querySelectorAll("[data-rx]").forEach(function (a) { a.onclick = function (e) { e.preventDefault(); rep.splice(+a.dataset.rx, 1); majRep(); }; }); }
    if ($("ra")) $("ra").onclick = function () { var d = $("rd").value.trim(), p = +$("rp").value || 0; if (!d) return toast("Indiquez la réparation"); rep.push([d, p]); $("rd").value = ""; $("rp").value = ""; majRep(); };
    $("ok").onclick = function () {
      if (Object.keys(st).length < POINTS.length) return toast("Cochez chaque point (OK ou À signaler)");
      if (!$("vs").value.trim()) return toast("Indiquez le visa du mécanicien");
      var cp = +$("cp").value || m.heures;
      DB.edl.push({ resa: r.id, type: type, date: iso(today()), compteur: cp, batterie: $("bt").value, points: POINTS.map(function (p, i) { return [p, st[i]]; }), remarque: $("rq").value.trim(), photos: photos, reparations: rep, visa: $("vs").value.trim() });
      m.heures = Math.max(m.heures, cp);
      if (type === "depart") { r.statut = "prete"; if (m.etat === "check") m.etat = "pret"; }
      else { r.statut = "facture"; r.reparations = rep; m.etat = "pret"; }
      save(); toast(type === "depart" ? "Check départ enregistré : machine prête" : "Check retour enregistré : facture prête"); go(type === "depart" ? "encours" : "facture/" + r.id);
    };
  };

  /* Transport aller ou reprise : interne, transporteur externe, ou le client vient lui-même */
  VUES.transport = function (id) {
    var r = resa(id); if (!r) return go("tableau");
    if (r.statut !== "prete" && r.statut !== "fin") return go("resa/" + r.id);
    var sens = r.statut === "prete" ? "aller" : "retour", t = (r.transports || {})[sens] || {}, qui = t.qui || (r.mode === "livraison" ? "interne" : "client");
    app.innerHTML = '<div class="hd"><a class="back" href="#encours">← En cours</a></div><h1 class="ph1">' + (sens === "aller" ? "Transport aller" : "Reprise") + '</h1><p class="lead">' + esc(machine(r.machine).nom) + " · " + esc(r.client) + "<br>" + (r.mode === "livraison" ? "Chantier : " + esc(r.adresse) : "Le client a choisi l'enlèvement au dépôt") + "</p>" +
      '<div class="card"><label class="l">Qui transporte ?</label><div class="chips" style="margin-top:0">' + [["interne", "Camion Neuwerth"], ["externe", "Transporteur externe"], ["client", sens === "aller" ? "Le client vient la chercher" : "Le client la ramène"]].map(function (x) { return '<button type="button" class="chip' + (qui === x[0] ? " on" : "") + '" data-q="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      '<div id="exW"' + (qui === "externe" ? "" : " hidden") + '><label class="l" for="tr">Transporteur</label><input class="f" id="tr" value="' + esc(t.transporteur || "") + '" placeholder="Nom du transporteur"></div>' +
      '<div id="chW"' + (qui === "interne" ? "" : " hidden") + '><label class="l" for="ch">Chauffeur</label><input class="f" id="ch" value="' + esc(t.chauffeur || "") + '" placeholder="Nom du chauffeur"></div>' +
      '<div class="row"><div><label class="l" for="dt">Date</label><input class="f" type="date" id="dt" value="' + (t.date || (sens === "aller" ? r.debut : addD(r.finLe || r.fin, 1))) + '"></div><div><label class="l" for="hr">Heure</label><input class="f" type="time" id="hr" value="' + (t.heure || "07:30") + '"></div></div>' +
      '<label class="l" for="tn">Remarque</label><input class="f" id="tn" value="' + esc(t.note || "") + '" placeholder="Accès, contact sur place…"></div>' +
      '<button class="btn" id="ok">' + (sens === "aller" ? "Confirmer le départ" : "Confirmer la reprise") + "</button>";
    app.querySelectorAll("[data-q]").forEach(function (b) { b.onclick = function () { qui = b.dataset.q; app.querySelectorAll("[data-q]").forEach(function (x) { x.classList.toggle("on", x === b); }); $("exW").hidden = qui !== "externe"; $("chW").hidden = qui !== "interne"; }; });
    $("ok").onclick = function () {
      if (qui === "externe" && !$("tr").value.trim()) return toast("Indiquez le transporteur");
      r.transports = r.transports || {};
      r.transports[sens] = { qui: qui, transporteur: $("tr").value.trim(), chauffeur: $("ch").value.trim(), date: $("dt").value, heure: $("hr").value, note: $("tn").value.trim() };
      r.statut = sens === "aller" ? "livraison" : "reprise"; save();
      toast(sens === "aller" ? "Transport planifié" : "Reprise planifiée"); go("resa/" + r.id);
    };
  };

  /* Réception : le client signe la prise en charge de la machine */
  VUES.reception = function (id) {
    var r = resa(id); if (!r || r.statut !== "livraison") return go(r ? "resa/" + r.id : "tableau");
    var m = machine(r.machine), dep = DB.edl.filter(function (e) { return e.resa === r.id && e.type === "depart"; })[0];
    app.innerHTML = '<div class="hd"><a class="back" href="#encours">← En cours</a></div><h1 class="ph1">Bon de livraison' + (r.sl && r.sl.bl ? " n° " + esc(r.sl.bl) : "") + '</h1><p class="next">👉 Passez le téléphone au client : il vérifie, coche et signe.</p>' +
      '<div class="card"><b>' + esc(m.nom) + " · N° " + esc(m.id) + '</b><div class="mu">' + esc(r.client) + " · " + periode(r) + "</div>" +
      (dep ? '<p style="margin:8px 0 0">Compteur au départ : <b>' + esc(dep.compteur) + " h</b> · batterie / carburant : <b>" + esc(dep.batterie) + " %</b>" + (dep.remarque ? "<br>État : " + esc(dep.remarque) : "") + "</p>" + (dep.photos && dep.photos.length ? '<div class="phs">' + dep.photos.map(function (s) { return '<img src="' + s + '" alt="">'; }).join("") + "</div>" : "") : "") + "</div>" +
      '<div class="card"><label class="l" for="sn">Reçue par</label><input class="f" id="sn" value="' + esc(r.contact) + '">' +
      '<label style="display:flex;gap:8px;align-items:flex-start;font-size:14px;margin-bottom:8px"><input type="checkbox" id="okm" style="margin-top:3px"> Je confirme avoir reçu la machine dans l\'état décrit et avoir été instruit de son utilisation.</label>' +
      '<canvas class="sig" id="sg"></canvas><button type="button" class="btn g sm" id="sgc" style="margin-top:6px">Effacer</button></div>' +
      '<button class="btn" id="ok">Machine remise au client</button>';
    var sg = signature($("sg")); $("sgc").onclick = sg.clear;
    $("ok").onclick = function () {
      if (!$("okm").checked) return toast("Le client doit cocher la confirmation");
      if (!sg.ok()) return toast("Il manque la signature du client");
      r.reception = { par: $("sn").value.trim(), date: iso(today()), signature: sg.png() }; r.statut = "en_cours"; save();
      toast("Bon de livraison signé : location en cours"); go("encours");
    };
  };

  /* Facture finale : location + transport + réparations éventuelles */
  VUES.facture = function (id) {
    var r = resa(id); if (!r || RANG[r.statut] < RANG.facture) return go(r ? "resa/" + r.id : "tableau");
    var m = machine(r.machine), c = calcul(m, r.debut, r.fin, r.mode, r.tr || r.zone, r.remise), reps = r.reparations || [], totRep = reps.reduce(function (s, x) { return s + x[1]; }, 0);
    var ht = c.ht + totRep, no = (r.sl && r.sl.facture) || "FA-" + r.id.replace(/^r/, "").toUpperCase();
    function l(a, b, v, cl) { return '<div class="ln' + (cl ? " " + cl : "") + '"><span>' + a + (b ? "<small>" + b + "</small>" : "") + "</span><b>" + v + "</b></div>"; }
    app.innerHTML = '<div class="hd"><a class="back" href="#encours">← En cours</a><button class="btn g sm" style="margin-left:auto" id="pr">Imprimer / PDF</button></div>' +
      '<article class="doc"><div class="doc-h"><div class="logo" style="color:var(--tx)">NEUWERTH<b>LOCATION</b></div><div class="mu" style="text-align:right;font-size:12px">Neuwerth Logistics SA<br>Rue de la Greneye 12, 1957 Ardon<br>027 305 33 33</div></div>' +
      '<h2 class="h2" style="margin-top:10px">Facture ' + no + '</h2><p class="mu" style="margin:0">' + fdl(r.factureLe || iso(today())) + " · payable à 30 jours net</p>" +
      '<p style="font-size:14px"><b>' + esc(r.client) + "</b><br>" + esc(r.contact) + "<br>" + esc(r.email) + "</p>" +
      l("Location " + esc(m.nom), "N° " + esc(m.id) + " · " + periode(r) + " · " + c.jours + " j · tarif " + c.detail, chf(c.loc)) +
      (c.remise ? l("Remise", "", "− " + chf(c.remise)) : "") +
      (c.liv ? l("Livraison et reprise", esc(c.zone.nom), chf(c.liv)) : "") +
      reps.map(function (x) { return l("Réparation : " + esc(x[0]), "constatée au check de retour", chf(x[1])); }).join("") +
      l("Total hors TVA", "", chf(ht), "st") + l("TVA 8,1 %", "", chf(ht * TVA)) + l("Total TTC", "", chf(ht * (1 + TVA)), "tot") + "</article>" +
      (MODE === "pro" && r.statut === "facture" ? '<button class="btn" id="env">Envoyer la facture et clôturer</button>' : "");
    $("pr").onclick = function () { window.print(); };
    if ($("env")) $("env").onclick = function () { r.factureLe = iso(today()); r.statut = "terminee"; save(); toast("Facture envoyée, location terminée"); go("resa/" + r.id); };
  };

  /* Écran « caisse » : une grande tuile par type de machine, puis filtres levée et capacité */
  var fLev = "", fCap = "", fMq = "", fNrj = "", tri = "lev", dCat = "";
  var LEV = [["0-3000", "jusqu'à 3 m"], ["3000-5000", "3 à 5 m"], ["5000-8000", "5 à 8 m"], ["8000-99999", "plus de 8 m"]];
  var CAP = [["0-1000", "jusqu'à 1 t"], ["1000-2000", "1 à 2 t"], ["2000-3500", "2 à 3,5 t"], ["3500-99999", "plus de 3,5 t"]];
  function dans(v, f) { if (!f) return true; var p = f.split("-"); return v > +p[0] && v <= +p[1]; }
  function mtr(mm) { if (!mm) return "? m"; return (mm / 1000).toLocaleString("fr-CH", { maximumFractionDigits: 1 }) + " m"; }
  function nrj(m) { return m.specs && m.specs.Moteur === "Diesel" ? "Diesel" : /lectrique/i.test(m.nom) ? "Électrique" : ""; }
  function ligneM(m) {
          var e = etatMachine(m), ok = m.etat !== "longue";
          return '<div class="cm"><div class="img fl">' + icone(m.icone) + '</div><div class="cm-tx"><b>' + esc(m.modele.toUpperCase().indexOf(m.marque.toUpperCase()) === 0 ? m.modele : m.marque + " " + m.modele) + '</b><span class="mu">N° ' + esc(m.id) + (m.specs && m.specs["Année"] ? " · " + esc(m.specs["Année"]) : "") + (nrj(m) ? " · " + nrj(m) : "") + '</span><div class="cm-sp"><span>↕ <b>' + mtr(m.lev) + "</b></span><span>⚖ <b>" + m.cap.toLocaleString("fr-CH") + ' kg</b></span></div><span class="pill ' + e[1] + '">' + e[0] + "</span></div>" +
            (ok ? '<a class="btn sm" href="#louer/' + m.id + '">Louer</a>' : '<span class="mu" style="font-size:12px;max-width:80px;text-align:right">Pas disponible</span>') + "</div>";
  }
  /* Recherche : n° de série (complet ou partiel, version réelle), n° affiché, modèle ou marque */
  function cherche(q) {
    q = q.trim().toUpperCase().replace(/\s+/g, ""); if (!q) return [];
    return DB.machines.filter(function (m) { return [m.serie || "", m.id, m.modele, m.marque].some(function (x) { return String(x).toUpperCase().replace(/\s+/g, "").indexOf(q) >= 0; }); })
      .sort(function (x, y) { return (x.etat === "longue") - (y.etat === "longue") || x.cap - y.cap; });
  }
  var qRech = "";
  VUES.caisse = function (cid) {
    if (!cid) {
      app.innerHTML = '<h1 class="ph1">Quelle machine ?</h1><input class="f rech" id="rq" type="search" placeholder="🔍 N° de série, n° ou modèle" value="' + esc(qRech) + '"><div id="rr"></div><div id="tiles"><p class="next">👉 Touchez le type de machine que le client demande.</p><div class="caisse">' +
        DB.categories.map(function (c) {
          var ms = DB.machines.filter(function (m) { return m.cat === c.id; }), pr = ms.filter(function (m) { return etatMachine(m)[2] === "pret"; }).length;
          return '<a class="ct' + (ms.length ? "" : " vide") + '" href="#caisse/' + c.id + '">' + icone(c.icone) + "<b>" + esc(c.nom) + "</b><span>" + (ms.length ? '<i class="dot' + (pr ? " ok" : "") + '"></i>' + pr + " dispo sur " + ms.length : "Pas en flotte") + "</span></a>";
        }).join("") + '</div></div>';
      function maj() { var l = cherche(qRech); $("tiles").hidden = !!qRech.trim(); $("rr").innerHTML = qRech.trim() ? (l.length ? '<p class="mu">' + l.length + " machine" + (l.length > 1 ? "s" : "") + "</p>" + l.slice(0, 50).map(ligneM).join("") : '<p class="mu">Aucune machine trouvée.</p>') : ""; }
      $("rq").oninput = function () { qRech = $("rq").value; maj(); };
      maj();
      return;
    }
    var c = cat(cid); if (!c.id) return go("caisse");
    if (dCat !== cid) { fLev = fCap = fMq = fNrj = ""; dCat = cid; }
    var tout = DB.machines.filter(function (m) { return m.cat === cid; });
    var mq = []; tout.forEach(function (m) { if (!mq.some(function (x) { return x.toUpperCase() === m.marque.toUpperCase(); })) mq.push(m.marque); });
    function deMq(m, q) { return !q || m.marque.toUpperCase() === q.toUpperCase(); }
    var nrjs = []; tout.forEach(function (m) { if (deMq(m, fMq) && nrj(m) && nrjs.indexOf(nrj(m)) < 0) nrjs.push(nrj(m)); });
    if (nrjs.indexOf(fNrj) < 0) fNrj = "";
    var BC = [[0, 1000, "≤ 1 t"], [1000, 1500, "1,1 – 1,5 t"], [1500, 2000, "1,6 – 2 t"], [2000, 2500, "2,1 – 2,5 t"], [2500, 3500, "2,6 – 3,5 t"], [3500, 5000, "3,6 – 5 t"], [5000, 1e6, "> 5 t"]];
    var BL = [[1, 3500, "≤ 3,5 m"], [3500, 4500, "3,6 – 4,5 m"], [4500, 5000, "4,6 – 5 m"], [5000, 6000, "5,1 – 6 m"], [6000, 10000, "6,1 – 10 m"], [10000, 1e6, "> 10 m"]];
    function inB(v, k) { if (!k) return true; var p = k.split("-"); return v > +p[0] && v <= +p[1]; }
    function base(m, sauf) { return deMq(m, fMq) && (!fNrj || nrj(m) === fNrj) && (sauf === "c" || inB(m.cap, fCap)) && (sauf === "l" || inB(m.lev, fLev)); }
    function rangee(B, f, attr, champ, sauf, titre) {
      var t = B.map(function (b) { return [b[0] + "-" + b[1], b[2], tout.filter(function (m) { return base(m, sauf) && inB(m[champ], b[0] + "-" + b[1]); }).length]; }).filter(function (x) { return x[2]; });
      if (t.length < 2 && !f) return "";
      return '<label class="l">' + titre + '</label><div class="mqs num">' + '<button class="mq' + (f ? "" : " on") + '" ' + attr + '="">Toutes</button>' + t.map(function (x) { return '<button class="mq' + (f === x[0] ? " on" : "") + '" ' + attr + '="' + x[0] + '">' + x[1] + "<span>" + x[2] + "</span></button>"; }).join("") + "</div>";
    }
    var ms = tout.filter(function (m) { return base(m); })
      .sort(function (x, y) { return (x.etat === "longue") - (y.etat === "longue") || x.cap - y.cap || x.lev - y.lev; });
    function chips(L, f, attr) {
      return '<div class="chips" style="margin-top:4px"><button class="chip' + (f ? "" : " on") + '" ' + attr + '="">Toutes</button>' + L.map(function (x) {
        var n = tout.filter(function (m) { return deMq(m, fMq) && dans(attr === "data-lv" ? m.lev : m.cap, x[0]); }).length;
        return '<button class="chip' + (f === x[0] ? " on" : "") + '" ' + attr + '="' + x[0] + '"' + (n ? "" : " disabled") + ">" + x[1] + (n ? " · " + n : "") + "</button>";
      }).join("") + "</div>";
    }
    app.innerHTML = '<div class="hd"><a class="back" href="#caisse">← Tous les types</a></div><div class="ct-hd">' + icone(c.icone) + '<div><h1 class="ph1" style="margin:0">' + esc(c.nom) + '</h1><span class="mu">' + esc(c.desc || "") + "</span></div></div>" +
      (mq.length > 1 ? '<div class="mqs"><button class="mq' + (fMq ? "" : " on") + '" data-mq="">Toutes<span>' + tout.length + "</span></button>" + mq.map(function (q) {
        var n = tout.filter(function (m) { return deMq(m, q); }).length;
        return '<button class="mq' + (fMq === q ? " on" : "") + (n ? "" : " zero") + '" data-mq="' + esc(q) + '">' + esc(q) + "<span>" + (n ? n + " machine" + (n > 1 ? "s" : "") : "aucune") + "</span></button>";
      }).join("") + "</div>" : "") +
      (nrjs.length > 1 ? '<div class="mqs">' + [["", "Tous"]].concat(nrjs.map(function (x) { return [x, x]; })).map(function (x) { return '<button class="mq' + (fNrj === x[0] ? " on" : "") + '" data-nj="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>" : "") +
      rangee(BC, fCap, "data-cp", "cap", "c", "Capacité") + rangee(BL, fLev, "data-lv", "lev", "l", "Hauteur de levée") +
      (tout.length ? (ms.length ? ms.map(ligneM).join("") : "") : '<div class="card"><p style="margin:0">Aucune machine de ce type en location pour l\'instant.</p></div>');
    app.querySelectorAll("[data-mq]").forEach(function (x) { x.onclick = function () { fMq = x.dataset.mq; VUES.caisse(cid); }; });
    app.querySelectorAll("[data-nj]").forEach(function (x) { x.onclick = function () { fNrj = x.dataset.nj; VUES.caisse(cid); }; });
    app.querySelectorAll("[data-lv]").forEach(function (x) { x.onclick = function () { fLev = x.dataset.lv; VUES.caisse(cid); }; });
    app.querySelectorAll("[data-cp]").forEach(function (x) { x.onclick = function () { fCap = x.dataset.cp; VUES.caisse(cid); }; });
    app.querySelectorAll("[data-tr]").forEach(function (x) { x.onclick = function () { tri = x.dataset.tr; VUES.caisse(cid); }; });
  };

  /* En cours : une ligne par location, 6 étapes, un seul bouton pour passer à la suivante */
  var ETG = { demande: 0, offre: 0, signee: 1, ot: 1, prete: 2, livraison: 2, en_cours: 3, fin: 3, reprise: 3, check: 4, facture: 4, terminee: 5 };
  var ET6 = ["Offre envoyée", "Signée · atelier", "Prête", "Chez le client", "Rentrée", "Terminée"];
  var BT6 = ["✍ Faire signer l'offre", "Check départ (atelier)", "✍ Bon de livraison (signature)", "Machine rentrée", "Check retour (atelier)", ""];
  function avance(r) {
    var m = machine(r.machine), g = ETG[r.statut], t = iso(today());
    if (g === 0) { if (!m) return go("envoyer/" + r.id); return go("offre/" + r.id); }
    if (g === 1) { if (r.statut === "signee") otAuto(r); save(); return go("atelier/" + r.id); }
    else if (g === 2) { if (r.statut === "livraison" || r.statut === "prete") { r.statut = "livraison"; r.departLe = t; save(); return go("reception/" + r.id); } }
    else if (g === 3) { r.statut = "check"; r.retourLe = t; if (m) m.etat = "check"; save(); return go("atelier/" + r.id); }
    else if (g === 4) { save(); return go(r.statut === "check" ? "atelier/" + r.id : "facture/" + r.id); }
    save(); VUES.encours();
  }
  /* Passer une étape (ex. signature faite sur papier) */
  function passer(r) {
    var m = machine(r.machine), g = ETG[r.statut], t = iso(today());
    if (g === 0) { r.signeLe = t; r.signePar = "signée hors appli"; otAuto(r); }
    else if (g === 1) { r.statut = "prete"; r.preteLe = t; if (m && m.etat === "check") m.etat = "pret"; }
    else if (g === 2) { r.statut = "en_cours"; r.departLe = t; }
    else if (g === 3) { r.statut = "check"; r.retourLe = t; if (m) m.etat = "check"; }
    else if (g === 4) { if (r.statut === "check") { r.statut = "facture"; if (m) m.etat = "pret"; } else { r.statut = "terminee"; r.factureLe = t; } }
    save(); toast("Étape passée"); VUES.encours();
  }
  VUES.encours = function () {
    var R = DB.reservations.filter(function (r) { return ETG[r.statut] !== undefined; });
    var act = R.filter(function (r) { return ETG[r.statut] < 5; }).sort(function (a, b) { return ETG[a.statut] - ETG[b.statut] || (a.debut < b.debut ? -1 : 1); });
    var fin = R.filter(function (r) { return ETG[r.statut] === 5; });
    function ligne(r) {
      var m = machine(r.machine), g = ETG[r.statut], bt = r.statut === "facture" ? "Envoyer la facture" : g === 0 && !m ? "Choisir la machine" : BT6[g];
      return '<div class="ec"><a class="ec-tx" href="#resa/' + r.id + '"><b>' + esc(r.client) + '</b><span class="mu">' + (m ? esc(m.modele) + " · N° " + esc(m.id) : "Machine à choisir") + " · " + fd(r.debut) + " → " + fd(r.fin) + "</span></a>" +
        '<div class="ec-et">' + ET6.map(function (x, i) { return '<i class="' + (i < g ? "ok" : i === g ? "on" : "") + '"></i>'; }).join("") + "<span>" + ET6[g] + "</span></div>" +
        (bt ? '<button class="btn" data-av="' + r.id + '">' + bt + "</button>" : "") +
        (bt && m ? '<a href="#" class="skip" data-sk="' + r.id + '">Passer cette étape →</a>' : "") +
        '<details class="sl"' + (r.sl && (r.sl.offre || r.sl.bl || r.sl.facture) ? "" : "") + '><summary>N° ' + esc(DB.reglages.erp || "SelectLine") + (r.sl && (r.sl.offre || r.sl.bl || r.sl.facture) ? " : " + [r.sl.offre && "offre " + esc(r.sl.offre), r.sl.bl && "BL " + esc(r.sl.bl), r.sl.facture && "facture " + esc(r.sl.facture)].filter(Boolean).join(" · ") : "") + "</summary><div class=\"row\">" +
          [["offre", "Offre"], ["bl", "Bulletin de livraison"], ["facture", "Facture"]].map(function (k) { return '<div><label class="l">' + k[1] + '</label><input class="f" data-sl="' + r.id + '" data-sk2="' + k[0] + '" value="' + esc((r.sl || {})[k[0]] || "") + '"></div>'; }).join("") + "</div></details>" +
        (r.ot || g === 0 ? '<div class="ec-lk">' + (g === 0 ? '<a href="#mail/offre/' + r.id + '">Renvoyer l\'offre par e-mail</a>' : r.signature ? '<a href="#offre/' + r.id + '">Offre signée ✓</a>' : "") + (r.reception ? '<a href="#resa/' + r.id + '">Bon de livraison ✓</a>' : "") + (r.ot ? '<a href="#ot/' + r.id + '">Ordre de travail</a>' : "") +
          DB.edl.filter(function (e) { return e.resa === r.id; }).map(function (e) { return '<a href="#resa/' + r.id + '">Check ' + (e.type === "depart" ? "départ" : "retour") + " ✓</a>"; }).join("") + "</div>" : "") + "</div>";
    }
    app.innerHTML = '<h1 class="ph1">En cours</h1>' +
      (act.length ? '<p class="next">👉 Touchez le bouton rouge quand l\'étape est faite.</p>' + act.map(ligne).join("") : '<div class="card"><p style="margin:0">Aucune location en cours.</p><a class="btn" href="#caisse" style="margin-top:10px">Louer une machine</a></div>') +
      (fin.length ? '<details class="card" style="margin-top:14px"><summary>Terminées · ' + fin.length + "</summary>" + fin.map(ligne).join("") + "</details>" : "") + pied();
    app.querySelectorAll("[data-av]").forEach(function (b) { b.onclick = function () { avance(resa(b.dataset.av)); }; });
    app.querySelectorAll("[data-sk]").forEach(function (b) { b.onclick = function (e) { e.preventDefault(); passer(resa(b.dataset.sk)); }; });
    app.querySelectorAll("[data-sl]").forEach(function (i) { i.onchange = function () { var r = resa(i.dataset.sl); r.sl = r.sl || {}; r.sl[i.dataset.sk2] = i.value.trim(); save(); toast("N° " + (DB.reglages.erp || "SelectLine") + " enregistré"); }; });
    brancherPied();
  };

  /* Location en caisse : machine choisie → dates → client → transport → ticket et offre */
  VUES.louer = function (mid) {
    var m = machine(mid); if (!m || m.etat === "longue") return go("caisse");
    var st = { e: 1, sel: { a: null, b: null }, att: true, cl: null, nouveau: false, mode: "", tr: { veh: "", zone: "", type: "", grue: false }, adr: "" };
    var clients = []; DB.reservations.slice().reverse().forEach(function (r) { if (r.client && !clients.some(function (c) { return c.client === r.client; })) clients.push({ client: r.client, contact: r.contact, tel: r.tel, email: r.email }); });
    var ETP = ["Dates", "Client", "Transport", "Offre"];
    function ok(e) { return e === 1 ? st.sel.a && !st.att : e === 2 ? st.cl && st.cl.client && st.cl.tel && st.cl.email : e === 3 ? st.mode === "enlevement" || (st.mode === "livraison" && st.tr.veh && st.tr.zone && st.adr) : true; }
    function grille() {
      var t = tarifs(m), c = st.sel.a && !st.att ? calcul(m, st.sel.a, st.sel.b, "enlevement", "", 0) : null, used = c ? c.detail : "";
      var t = tarifs(m), c = st.sel.a && !st.att ? calcul(m, st.sel.a, st.sel.b, "enlevement", "", 0) : null;
      return '<div class="tarifs">' + [["jour", "Jour"], ["semaine", "Semaine"], ["mois", "Mois"], ["mois6", "6 mois"], ["an", "Année"]].map(function (u) { var q = c && c.n[u[0]]; return '<div' + (q ? ' class="on"' : "") + "><span>" + u[1] + (q > 1 ? " × " + q : "") + "</span><b>" + chf0(t[u[0]]) + "</b></div>"; }).join("") + "</div>";
    }
    function ticket() {
      var c = st.sel.a && !st.att ? calcul(m, st.sel.a, st.sel.b, st.mode || "enlevement", st.tr, 0) : null;
      function l(a, b) { return '<div class="tk-l"><span>' + a + "</span><b>" + b + "</b></div>"; }
      return '<div class="ticket"><div class="tk-h">Ticket</div>' + l(esc(m.modele), "N° " + esc(m.id)) +
        l("Dates", st.sel.a && !st.att ? fd(st.sel.a) + " → " + fd(st.sel.b) : "—") +
        l("Client", st.cl && st.cl.client ? esc(st.cl.client) : "—") +
        l("Transport", st.mode === "livraison" ? (prixTr(st.tr) ? esc(prixTr(st.tr).nom) + " · " + chf0(prixTr(st.tr).prix * 2) : esc((vehicule(st.tr.veh) || {}).nom || "Livraison")) : st.mode === "enlevement" ? "Enlèvement Ardon" : "—") +
        (c ? l("Location " + c.jours + " j", esc(c.detail) + " · " + chf(c.loc)) : "") + (c ? '<div class="tk-l tot"><span>Total hors TVA</span><b>' + chf(c.ht) + "</b></div>" : "") + "</div>";
    }
    function vue() {
      var e = st.e, h = '<div class="hd"><a class="back" href="#caisse/' + m.cat + '">← ' + esc(cat(m.cat).nom) + '</a></div>' +
        '<div class="pick-m on" style="cursor:default;margin-bottom:10px"><div class="img fl">' + icone(m.icone) + '</div><div style="flex:1;text-align:left"><b>' + esc(m.modele) + '</b><span class="mu" style="display:block">N° ' + esc(m.id) + " · " + mtr(m.lev) + " · " + m.cap.toLocaleString("fr-CH") + " kg</span></div></div>" +
        grille() + '<div class="etp">' + ETP.map(function (x, i) { var n = i + 1; return '<button class="' + (n === e ? "on" : n < e ? "fait" : "") + '" data-et="' + n + '"' + (n > e && !(ok(n - 1) && n - 1 <= e) ? " disabled" : "") + "><i>" + (n < e ? "✓" : n) + "</i>" + x + "</button>"; }).join("") + "</div>";
      if (e === 1) h += '<h1 class="ph1">Quand ?</h1><p class="next">👉 Touchez le premier jour, puis le dernier. Les jours barrés sont déjà pris.</p><div id="pk"></div>';
      if (e === 2) h += '<h1 class="ph1">Pour qui ?</h1><div class="caisse sm">' + clients.map(function (c, i) { return '<button class="ct cl' + (st.cl && !st.nouveau && st.cl.client === c.client ? " on" : "") + '" data-cl="' + i + '"><b>' + esc(c.client) + "</b><span>" + esc(c.contact || "") + "</span></button>"; }).join("") +
        '<button class="ct cl nv' + (st.nouveau ? " on" : "") + '" id="nv"><b>+ Nouveau client</b></button></div>' +
        (st.nouveau ? '<div class="card" style="margin-top:10px"><label class="l" for="cl">Entreprise *</label><input class="f" id="cl" value="' + esc(st.cl.client) + '"><label class="l" for="ct">Contact</label><input class="f" id="ct" value="' + esc(st.cl.contact) + '"><label class="l" for="tl">Téléphone *</label><input class="f" id="tl" type="tel" value="' + esc(st.cl.tel) + '"><label class="l" for="em">E-mail (l\'offre part ici) *</label><input class="f" id="em" type="email" value="' + esc(st.cl.email) + '"></div>' : "");
      if (e === 3) {
        var V = DB.transport.vehicules, v = vehicule(st.tr.veh);
        h += '<h1 class="ph1">Transport ?</h1><div class="caisse sm">' +
          '<button class="ct' + (st.mode === "enlevement" ? " on" : "") + '" data-mo="enlevement">' + icone("chel") + "<b>Il vient à Ardon</b><span>Sans transport</span></button>" +
          V.map(function (x) { return '<button class="ct' + (st.tr.veh === x.id && st.mode === "livraison" ? " on" : "") + '" data-vh="' + x.id + '">' + icone(x.icone) + "<b>" + esc(x.nom) + "</b><span>Livraison et reprise</span></button>"; }).join("") + "</div>";
        if (st.mode === "livraison" && v) {
          h += '<label class="l">Zone</label><div class="mqs">' + v.zones.map(function (z) { return '<button class="mq' + (st.tr.zone === z ? " on" : "") + '" data-zo="' + z + '">' + esc(nomZone(z)) + "</button>"; }).join("") + "</div>";
          if (v.types.length) h += '<label class="l">Camion</label><div class="mqs">' + v.types.map(function (t) { var p = st.tr.zone ? (v.prix[st.tr.zone] || {})[t[0]] : 0; return '<button class="mq' + (st.tr.type === t[0] ? " on" : "") + '" data-ty="' + t[0] + '">' + t[1] + (p ? "<span>" + chf0(p) + " le trajet</span>" : "") + "</button>"; }).join("") +
            (v.grue ? '<button class="mq' + (st.tr.grue ? " on" : "") + '" data-gr="1">+ Grue' + (st.tr.zone ? "<span>+ " + chf0((v.prix[st.tr.zone] || {}).grue || 0) + " le trajet</span>" : "") + "</button>" : "") + "</div>";
          h += '<label class="l" for="adr">Adresse du chantier *</label><input class="f" id="adr" value="' + esc(st.adr) + '" placeholder="Rue, n°, NPA, localité">';
        }
      }
      if (e === 4) {
        var c = calcul(m, st.sel.a, st.sel.b, st.mode, st.tr, 0);
        h += '<h1 class="ph1">L\'offre</h1><div class="card"><b>' + esc(st.cl.client) + '</b><div class="mu">' + esc(st.cl.email) + " · " + esc(st.cl.tel) + '</div><p style="margin:6px 0 0">' + fd(st.sel.a) + " → " + fd(st.sel.b) + " · " + (st.mode === "livraison" ? "livraison : " + esc(st.adr) : "enlèvement à Ardon") + "</p></div>" +
          '<div class="card">' + lignesPrix(c, m) + "</div>" +
          '<div class="card"><label class="l" for="ms">Message au client (facultatif)</label><textarea class="f" id="ms" placeholder="Ex. livraison le matin entre 7 h et 9 h."></textarea><p class="mu" style="margin:6px 0 0">Les conditions générales sont jointes automatiquement.</p></div>' +
          '<button class="btn" id="env">Envoyer l\'offre par e-mail</button>';
      } else h += '<button class="btn" id="sv"' + (ok(e) ? "" : " disabled") + ">Suivant →</button>";
      app.innerHTML = h + (e < 4 ? ticket() : "");
      app.querySelectorAll("[data-et]").forEach(function (b) { b.onclick = function () { st.e = +b.dataset.et; vue(); }; });
      function maj() { var b = $("sv"); if (b) b.disabled = !ok(e); var t = app.querySelector(".ticket"); if (t) t.outerHTML = ticket(); var g = app.querySelector(".tarifs"); if (g) g.outerHTML = grille(); }
      if (e === 1) picker($("pk"), m, st.sel, function (s, a) { st.att = a; maj(); if (!a) setTimeout(function () { if (st.e === 1 && !st.att) { st.e = 2; vue(); } }, 900); });
      if (e === 2) {
        app.querySelectorAll("[data-cl]").forEach(function (b) { b.onclick = function () { st.cl = clients[+b.dataset.cl]; st.nouveau = false; st.e = 3; vue(); }; });
        $("nv").onclick = function () { st.nouveau = true; st.cl = { client: "", contact: "", tel: "", email: "" }; vue(); $("cl").focus(); };
        ["cl", "ct", "tl", "em"].forEach(function (i) { var x = $(i); if (x) x.oninput = function () { st.cl[{ cl: "client", ct: "contact", tl: "tel", em: "email" }[i]] = x.value.trim(); maj(); }; });
      }
      if (e === 3) {
        app.querySelectorAll("[data-mo]").forEach(function (b) { b.onclick = function () { st.mode = "enlevement"; st.tr = { veh: "", zone: "", type: "", grue: false }; st.e = 4; vue(); }; });
        app.querySelectorAll("[data-vh]").forEach(function (b) { b.onclick = function () { var x = vehicule(b.dataset.vh); st.mode = "livraison"; st.tr = { veh: x.id, zone: "", type: x.types.length ? x.types[0][0] : "", grue: false }; vue(); }; });
        app.querySelectorAll("[data-zo]").forEach(function (b) { b.onclick = function () { st.tr.zone = b.dataset.zo; vue(); }; });
        app.querySelectorAll("[data-ty]").forEach(function (b) { b.onclick = function () { st.tr.type = b.dataset.ty; vue(); }; });
        app.querySelectorAll("[data-gr]").forEach(function (b) { b.onclick = function () { st.tr.grue = !st.tr.grue; vue(); }; });
        if ($("adr")) $("adr").oninput = function () { st.adr = $("adr").value.trim(); maj(); };
      }
      if ($("sv")) $("sv").onclick = function () { if (ok(e)) { st.e = e + 1; vue(); } };
      if ($("env")) $("env").onclick = function () {
        if (!libre(m, st.sel.a, st.sel.b)) return toast("La machine n'est plus libre sur ces dates");
        var r = { id: uid(), machine: m.id, souhait: m.id, besoin: { cat: m.cat, tache: TACHE_CAT[m.cat] || "" }, debut: st.sel.a, fin: st.sel.b, client: st.cl.client, contact: st.cl.contact || st.cl.client, tel: st.cl.tel, email: st.cl.email,
          mode: st.mode, tr: st.mode === "livraison" ? JSON.parse(JSON.stringify(st.tr)) : null, zone: "", adresse: st.mode === "livraison" ? st.adr : "", remise: 0, message: $("ms").value.trim(), statut: "offre", offreLe: iso(today()), note: "", cree: iso(today()), appel: true };
        DB.reservations.push(r); save(); go("mail/offre/" + r.id);
      };
      window.scrollTo(0, 0);
    }
    vue();
  };

  /* Nouvelle demande (téléphone, e-mail, comptoir) : un seul formulaire guidé, puis l'offre */
  VUES.appel = function (k, id) {
    var pm = k === "m" ? machine(id) : null, pc = pm ? pm.cat : k === "c" ? id : "";
    var b = { cat: pc, tache: TACHE_CAT[pc] || "", usage: "", sol: "" }, sel = { a: null, b: null }, mode = "enlevement", att = true;
    app.innerHTML = '<div class="hd"><a class="back" href="#caisse' + (pc ? "/" + pc : "") + '">← Machines</a></div><h1 class="ph1">Nouvelle demande</h1>' +
      (pm ? '<div class="pick-m on" style="cursor:default"><div class="img fl">' + icone(pm.icone) + '</div><div style="flex:1;text-align:left"><b>' + esc(pm.marque + " " + pm.modele) + '</b><span class="mu" style="display:block">N° ' + esc(pm.id) + " · " + esc(cat(pm.cat).nom) + "</span></div></div>"
        : pc ? '<p class="note">Type demandé : <b>' + esc(cat(pc).nom) + "</b></p>" : "") +
      '<p class="next">👉 Remplissez les 4 étapes en parlant avec le client. L\'appli vous propose ensuite les machines qui conviennent.</p>' +
      '<div class="card"><b>1. Le client</b><label class="l" for="cl" style="margin-top:8px">Entreprise *</label><input class="f" id="cl">' +
      '<div class="row"><div><label class="l" for="ct">Contact</label><input class="f" id="ct"></div><div><label class="l" for="tl">Téléphone *</label><input class="f" id="tl" type="tel"></div></div>' +
      '<label class="l" for="em">E-mail (pour l\'offre) *</label><input class="f" id="em" type="email"></div>' +
      '<div class="card"><b>2. Son besoin</b><label class="l" style="margin-top:8px">Que veut-il faire ?</label><div class="chips" style="margin-top:0">' + TACHES.map(function (x) { return '<button type="button" class="chip" data-tk="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      '<div class="row"><div><label class="l" for="ch">Charge (kg)</label><input class="f" id="ch" type="number" inputmode="numeric" placeholder="ex. 1200"></div><div><label class="l" for="ht">Hauteur (m)</label><input class="f" id="ht" type="number" inputmode="decimal" step="0.1" placeholder="ex. 4"></div></div>' +
      '<label class="l">Où ?</label><div class="chips" style="margin-top:0">' + ["Intérieur", "Extérieur", "Les deux"].map(function (u) { return '<button type="button" class="chip" data-us="' + u + '">' + u + "</button>"; }).join("") + "</div>" +
      '<label class="l">Sol</label><div class="chips" style="margin-top:0"><button type="button" class="chip" data-sol="Lisse">Lisse (béton)</button><button type="button" class="chip" data-sol="Irrégulier">Irrégulier</button></div>' +
      '<label class="l" for="tx">Remarques</label><textarea class="f" id="tx" placeholder="Ex. décharger des camions, allées de 3 m…"></textarea></div>' +
      '<div class="card"><b>3. Les dates</b><div id="pk" style="margin-top:8px"></div></div>' +
      '<div class="card"><b>4. Le transport</b><div class="chips"><button type="button" class="chip on" data-mo="enlevement">Il vient la chercher à Ardon</button><button type="button" class="chip" data-mo="livraison">On livre sur le chantier</button></div>' +
      '<div id="livW" hidden><label class="l" for="adr">Adresse du chantier</label><input class="f" id="adr" placeholder="Rue, n°, NPA, localité"><label class="l" for="zn">Région</label><select class="f" id="zn">' + DB.zones.map(function (z) { return '<option value="' + z.id + '">' + esc(z.nom) + "</option>"; }).join("") + "</select></div></div>" +
      '<button class="btn" id="go">Choisir la machine et faire l\'offre →</button><p class="mu" id="gm" style="text-align:center"></p>';
    if (pm) {
      var cs = app.querySelectorAll(".card"); cs[1].hidden = true;
      cs[2].querySelector("b").textContent = "2. Les dates"; cs[3].querySelector("b").textContent = "3. Le transport";
      app.querySelector(".next").textContent = "👉 Machine choisie. Remplissez les 3 étapes avec le client, puis faites l'offre.";
    }
    function chips(attr, fn) { app.querySelectorAll("[" + attr + "]").forEach(function (x) { x.onclick = function () { app.querySelectorAll("[" + attr + "]").forEach(function (y) { y.classList.toggle("on", y === x); }); fn(x.getAttribute(attr)); }; }); }
    chips("data-tk", function (v) { b.tache = v; });
    chips("data-us", function (v) { b.usage = v; });
    chips("data-sol", function (v) { b.sol = v; });
    chips("data-mo", function (v) { mode = v; $("livW").hidden = mode !== "livraison"; });
    picker($("pk"), null, sel, function (s, a) { att = a; });
    $("go").onclick = function () {
      var v = function (i) { return $(i).value.trim(); }, manque = [];
      if (!v("cl")) manque.push("l'entreprise"); if (!v("tl")) manque.push("le téléphone"); if (!v("em")) manque.push("l'e-mail"); if (!sel.a || att) manque.push("les dates");
      if (mode === "livraison" && !v("adr")) manque.push("l'adresse du chantier");
      if (manque.length) { $("gm").textContent = "Il manque : " + manque.join(", ") + "."; return toast("Il manque : " + manque.join(", ")); }
      b.charge = +v("ch") || 0; b.hauteur = +v("ht") || 0; b.texte = v("tx");
      if (!pc) { var best = DB.machines.filter(function (x) { return x.etat !== "longue"; }).sort(function (x, y) { return score(y, b).pct - score(x, b).pct; })[0]; b.cat = best ? best.cat : ""; }
      var r = { id: uid(), machine: null, souhait: pm ? pm.id : "", besoin: b, debut: sel.a, fin: sel.b, client: v("cl"), contact: v("ct") || v("cl"), tel: v("tl"), email: v("em"), mode: mode, zone: mode === "livraison" ? $("zn").value : "", adresse: mode === "livraison" ? v("adr") : "", statut: "demande", note: "", cree: iso(today()), appel: true };
      DB.reservations.push(r); save(); go("envoyer/" + r.id);
    };
  };

  /* Mode d'emploi pour un nouvel utilisateur */
  VUES.aide = function () {
    var E = [
      ["Louer", "Un client appelle. Dans « Louer », touchez le type de machine, la marque si besoin, puis « Louer » sur la machine."],
      ["Dates, client, transport", "Touchez le premier et le dernier jour sur le calendrier, le client, puis « Il vient à Ardon » ou « On livre ». Le prix se calcule seul."],
      ["Envoyer l'offre", "Vérifiez le ticket et touchez « Envoyer l'offre par e-mail »."],
      ["En cours", "Toutes les locations sont dans « En cours ». Sur chaque ligne, un seul bouton rouge : faire signer l'offre sur le téléphone, check départ, bon de livraison signé par le client, machine rentrée, check retour."],
      ["Automatique", "Quand le client a signé, l'ordre de travail part par e-mail à l'atelier. Après le check, la facture est prête à envoyer."]
    ];
    app.innerHTML = '<div class="hd"><a class="back" href="#tableau">← À faire</a><button class="btn g sm" style="margin-left:auto" id="pr">Imprimer</button></div><h1 class="ph1">Mode d\'emploi</h1>' +
      '<p class="lead">Tout se fait depuis l\'écran <b>À faire</b> : chaque location affiche un seul bouton, celui de l\'action suivante. Suivez simplement les boutons.</p>' +
      E.map(function (e, i) { return '<div class="card step"><span class="num">' + (i + 1) + "</span><div><b>" + e[0] + '</b><p class="mu" style="margin:4px 0 0">' + e[1] + "</p></div></div>"; }).join("") +
      '<h2 class="h2">Les autres écrans</h2><div class="card"><p style="margin:0"><b>Planning</b> : qui a quelle machine, jour par jour.<br><b>Flotte</b> : l\'état de chaque machine (Prêt, En check, En location), ses tarifs, et si on la propose.<br><b>Réglages</b> : conditions générales, e-mail de l\'atelier, prix de livraison, statistiques.</p></div>' +
      '<h2 class="h2">Couleurs</h2><div class="card"><span class="pill ok">Prêt</span> machine disponible · <span class="pill bl">En check</span> à l\'atelier · <span class="pill or">En location</span> chez un client</div>';
    $("pr").onclick = function () { window.print(); };
  };

  /* Ordre de travail de préparation : adresse de livraison et ce qu'il faut préparer */
  var A_PREPARER = ["Contrôle de sécurité", "Batterie chargée à 100 %", "Plein carburant / gaz", "Nettoyage", "Contrôle fourches et chaînes", "Chargeur de batterie", "Clé et notice d'utilisation", "Autocollant n° de dépannage"];
  function otResume(r) {
    var o = r.ot;
    return '<div class="card"><b>' + esc(o.no) + '</b> · à prêter le <b>' + fd(o.date) + " à " + esc(o.heure) + '</b><div class="mu">' + (o.livraison ? "Livraison : " + esc(o.adresse) : "Enlèvement au dépôt d'Ardon") + "</div>" +
      '<ul class="tasks">' + o.taches.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" + (o.autre ? '<p class="note">' + esc(o.autre) + "</p>" : "") + '<a class="btn g sm" href="#ot/' + r.id + '">Voir l\'ordre de travail</a></div>';
  }
  VUES.ot = function (id, modif) {
    var r = resa(id); if (!r || RANG[r.statut] < RANG.signee) return go(r ? "resa/" + r.id : "tableau");
    var m = machine(r.machine), o = r.ot;
    if (o && !modif) {
      app.innerHTML = '<div class="hd"><a class="back" href="#encours">← En cours</a><button class="btn g sm" style="margin-left:auto" id="pr">Imprimer</button></div>' +
        '<article class="doc"><div class="doc-h"><div class="logo" style="color:var(--tx)">NEUWERTH<b>ATELIER</b></div><div class="mu" style="text-align:right;font-size:12px">Créé le ' + fdl(o.cree) + "</div></div>" +
        '<h2 class="h2" style="margin-top:10px">Ordre de travail ' + esc(o.no) + "</h2><p class=\"mu\" style=\"margin:0\">Préparation pour location</p>" +
        '<dl class="spec" style="margin:12px 0">' +
        "<dt>Machine</dt><dd>" + esc(m.nom) + "</dd><dt>N° Neuwerth</dt><dd>" + esc(m.id) + "</dd><dt>Compteur actuel</dt><dd>" + m.heures + " h</dd>" +
        "<dt>Prête le</dt><dd>" + fd(o.date) + " à " + esc(o.heure) + "</dd><dt>Location</dt><dd>" + periode(r) + "</dd>" +
        "<dt>Client</dt><dd>" + esc(r.client) + "</dd><dt>Contact sur place</dt><dd>" + esc(o.contact) + "<br>" + esc(o.tel) + "</dd>" +
        "<dt>" + (o.livraison ? "Adresse de livraison" : "Transport") + "</dt><dd>" + (o.livraison ? esc(o.adresse) : "Enlèvement au dépôt d'Ardon") + "</dd>" +
        (o.acces ? "<dt>Accès</dt><dd>" + esc(o.acces) + "</dd>" : "") + "</dl>" +
        '<b>À préparer</b><ul class="tasks box">' + o.taches.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
        (o.autre ? '<p><b>Autre :</b> ' + esc(o.autre) + "</p>" : "") + (r.note ? '<p class="mu">Remarque du client : ' + esc(r.note) + "</p>" : "") +
        '<div class="row" style="margin-top:16px;font-size:13px"><div>Préparé par :<br><br>________________</div><div>Date / heures :<br><br>________________</div></div></article>' +
        (r.statut === "ot" ? (o.envoye ? "" : '<p class="next">👉 Vérifiez l\'ordre de travail puis envoyez-le à l\'atelier.</p>') + '<a class="btn" href="#mail/ot/' + r.id + '">' + (o.envoye ? "Renvoyer à l'atelier par e-mail" : "Envoyer à l'atelier par e-mail") + '</a><a class="btn g" style="margin-top:8px" href="#ot/' + r.id + '/modifier">Modifier l\'ordre de travail</a>' + (o.envoye ? '<a class="btn dk" style="margin-top:8px" href="#atelier/' + r.id + '">Atelier : saisir la préparation</a>' : "") : "");
      $("pr").onclick = function () { window.print(); };
      return;
    }
    var liv = o ? o.livraison : r.mode === "livraison", pre = o || {};
    app.innerHTML = '<div class="hd"><a class="back" href="#encours">← En cours</a></div><h1 class="ph1">Ordre de travail</h1><p class="lead">Préparation de ' + esc(m.nom) + " (N° " + esc(m.id) + ") pour " + esc(r.client) + "</p>" +
      '<div class="card"><b>Livraison</b><div class="chips"><button type="button" class="chip' + (liv ? " on" : "") + '" data-lv="1">Livraison sur chantier</button><button type="button" class="chip' + (liv ? "" : " on") + '" data-lv="0">Enlèvement au dépôt</button></div>' +
      '<div id="adW"' + (liv ? "" : " hidden") + '><label class="l" for="ad">Adresse de livraison</label><textarea class="f" id="ad" style="min-height:60px">' + esc(pre.adresse || r.adresse) + '</textarea><label class="l" for="ac">Accès / horaires</label><input class="f" id="ac" value="' + esc(pre.acces || "") + '" placeholder="Quai n° 3, livraison avant 8 h…"></div>' +
      '<div class="row"><div><label class="l" for="ct">Contact sur place</label><input class="f" id="ct" value="' + esc(r.contact) + '"></div><div><label class="l" for="tl">Téléphone</label><input class="f" id="tl" value="' + esc(r.tel) + '"></div></div>' +
      '<div class="row"><div><label class="l" for="dt">Machine prête le</label><input class="f" type="date" id="dt" value="' + (pre.date || addD(r.debut, -1)) + '"></div><div><label class="l" for="hr">à</label><input class="f" type="time" id="hr" value="' + (pre.heure || "16:00") + '"></div></div></div>' +
      '<div class="card"><b>À préparer</b>' + A_PREPARER.map(function (t, i) { return '<label class="sw"><input type="checkbox" data-t="' + i + '"' + (o ? (o.taches.indexOf(t) >= 0 ? " checked" : "") : i === 2 && m.cat !== "nac" ? "" : " checked") + "> " + esc(t) + "</label>"; }).join("") +
      '<label class="l" for="fo" style="margin-top:10px">Longueur des fourches (mm)</label><input class="f" id="fo" type="number" placeholder="ex. 1200">' +
      '<label class="l" for="au">Autre à préparer</label><textarea class="f" id="au" placeholder="Positionneur de fourches, rallonges, gyrophare…">' + esc(pre.autre || "") + '</textarea>' +
      (r.note ? '<p class="note">Remarque du client : ' + esc(r.note) + "</p>" : "") + "</div>" +
      '<button class="btn" id="ok">' + (o ? "Enregistrer" : "Créer l\'ordre de travail") + '</button>';
    app.querySelectorAll("[data-lv]").forEach(function (b) { b.onclick = function () { liv = b.dataset.lv === "1"; app.querySelectorAll("[data-lv]").forEach(function (x) { x.classList.toggle("on", x === b); }); $("adW").hidden = !liv; }; });
    $("ok").onclick = function () {
      if (liv && !$("ad").value.trim()) return toast("Indiquez l'adresse de livraison");
      var t = []; app.querySelectorAll("[data-t]").forEach(function (c) { if (c.checked) t.push(A_PREPARER[+c.dataset.t]); });
      if ($("fo").value) t.push("Fourches " + $("fo").value + " mm");
      r.ot = { envoye: false, no: o ? o.no : "OT-" + (2400 + DB.reservations.indexOf(r)), cree: o ? o.cree : iso(today()), livraison: liv, adresse: liv ? $("ad").value.trim() : "", acces: liv ? $("ac").value.trim() : "", contact: $("ct").value.trim(), tel: $("tl").value.trim(), date: $("dt").value, heure: $("hr").value, taches: t, autre: $("au").value.trim() };
      if (liv) { r.mode = "livraison"; r.adresse = r.ot.adresse; }
      r.statut = "ot"; save(); toast("Ordre de travail enregistré"); go("ot/" + r.id);
    };
  };

  function journal(r) {
    var j = [];
    if (r.cree) j.push([r.cree, r.appel ? "Demande prise au téléphone" : "Demande reçue en ligne"]);
    if (r.offreLe) j.push([r.offreLe, "Offre envoyée"]);
    if (r.signeLe) j.push([r.signeLe, "Offre signée par " + r.signePar]);
    if (r.ot) j.push([r.ot.cree, "Ordre de travail " + r.ot.no + " créé"]);
    DB.edl.filter(function (e) { return e.resa === r.id; }).forEach(function (e) { j.push([e.date, (e.type === "depart" ? "Préparation atelier" : "Check de retour") + " · " + e.compteur + " h · visa " + (e.visa || "–")]); });
    ["aller", "retour"].forEach(function (s) { var t = (r.transports || {})[s]; if (t) j.push([t.date, (s === "aller" ? "Transport aller" : "Reprise") + " · " + (t.qui === "externe" ? t.transporteur : t.qui === "interne" ? "camion Neuwerth" + (t.chauffeur ? " (" + t.chauffeur + ")" : "") : "par le client") + " · " + t.heure]); });
    if (r.reception) j.push([r.reception.date, "Machine reçue par " + r.reception.par + " (signé)"]);
    if (r.finLe) j.push([r.finLe, "Fin de location confirmée par le client"]);
    if (r.factureLe) j.push([r.factureLe, "Facture finale envoyée"]);
    if (!j.length) return "";
    j.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
    return '<h2 class="h2">Historique</h2><div class="card">' + j.map(function (x) { return '<div class="ln"><span>' + esc(x[1]) + '</span><b class="mu" style="font-weight:600">' + fd(x[0]) + "</b></div>"; }).join("") + "</div>";
  }

  VUES.flotte = function () {
    app.innerHTML = '<h1 class="ph1">Flotte</h1><p class="lead">État de chaque machine, et choix de celles proposées aux clients.</p>' +
      '<div class="lg" style="margin-top:0"><span><span class="dot ok"></span>Prêt</span><span><span class="dot bl"></span>En check</span><span><span class="dot or"></span>En location</span></div>' +
      DB.machines.map(function (m) {
        var e = etatMachine(m), enc = e[3];
        return '<div class="card"><div style="display:flex;gap:10px;align-items:center"><div class="img fl">' + icone(m.icone) + '</div><div style="flex:1;min-width:0"><b>' + esc(m.nom) + '</b><div class="mu">N° ' + esc(m.id) + " · " + m.heures + " h</div></div>" +
          '<span class="pill ' + e[1] + '">' + e[0] + "</span></div>" +
          (enc ? '<p class="mu" style="margin:6px 0 0">Chez ' + esc(enc.client) + " jusqu'au " + fd(enc.fin) + "</p>" : "") +
          (m.etat !== "longue" ? '<div class="seg3">' + [["pret", "Prêt"], ["check", "En check"]].map(function (x) { return '<button class="' + (m.etat === x[0] ? "on" : "") + '" data-et="' + x[0] + '" data-m="' + m.id + '">' + x[1] + "</button>"; }).join("") + "</div>" : "") +
          '<label class="sw"><input type="checkbox" data-vis="' + m.id + '"' + (m.visible ? " checked" : "") + "> Proposée à la location dans l'appli</label>" +
          '<details class="tf"><summary>Tarifs de location (HT)</summary><div class="row">' + [["jour", "jour"], ["semaine", "semaine"], ["mois", "mois"], ["mois6", "6 mois"], ["an", "année"]].map(function (kk) { var k = kk[0]; return '<div><label class="l">' + kk[1] + '</label><input class="f" type="number" min="0" data-tf="' + m.id + '" data-k="' + k + '" value="' + tarifs(m)[k] + '"></div>'; }).join("") + "</div></details></div>";
      }).join("");
    app.querySelectorAll("[data-et]").forEach(function (b) { b.onclick = function () { machine(b.dataset.m).etat = b.dataset.et; save(); VUES.flotte(); }; });
    app.querySelectorAll("[data-vis]").forEach(function (c) { c.onchange = function () { machine(c.dataset.vis).visible = c.checked; save(); toast(c.checked ? "Machine visible pour les clients" : "Machine retirée du catalogue"); }; });
    app.querySelectorAll("[data-tf]").forEach(function (i) { i.onchange = function () { machine(i.dataset.tf).tarif[i.dataset.k] = Math.max(0, +i.value || 0); save(); toast("Tarif enregistré"); }; });
  };

  VUES.reglages = function () {
    var g = DB.reglages;
    app.innerHTML = '<h1 class="ph1">Réglages</h1><a class="btn g" href="#flotte">Machines et tarifs</a><a class="btn g" href="#planning" style="margin-top:8px">Planning</a><p class="lead" style="margin-top:14px">Conditions générales, transport et atelier.</p>' +
      '<div class="card"><b>Conditions générales de location</b><p class="mu" style="margin:2px 0 8px">Texte d\'exemple : remplacez-le par vos CG.</p><textarea class="f" id="cg" style="min-height:220px">' + esc(g.cg) + "</textarea>" +
      '<label class="btn g" style="cursor:pointer">📎 Joindre les CG en PDF<input type="file" id="cgf" accept=".pdf" hidden></label><p class="mu" id="cgn" style="margin:6px 0 0">' + (g.cgFichier ? esc(g.cgFichier.nom) + ' · <a href="#" id="cgx" style="color:var(--ac)">retirer</a>' : "Aucun fichier.") + "</p></div>" +
      '<div class="card"><b>Logiciel de gestion (ERP)</b><p class="mu" style="margin:2px 0 8px">Nom affiché pour les n° d\'offre, de bulletin et de facture saisis sur chaque location (ex. SelectLine, puis Odoo).</p><input class="f" id="erp" value="' + esc(g.erp || "SelectLine") + '"></div>' +
      '<div class="card"><b>E-mail de l\'atelier</b><p class="mu" style="margin:2px 0 8px">Les ordres de travail partent à cette adresse.</p><input class="f" id="ma" type="email" value="' + esc(g.mailAtelier || "") + '" placeholder="atelier@…"></div>' +
      '<div class="card"><b>Validité des offres</b><div class="row" style="margin-top:8px"><input class="f" id="vd" type="number" min="1" value="' + g.validite + '"><span class="mu" style="align-self:center">jours</span></div></div>' +
      '<div class="card"><b>Transport</b><p class="mu" style="margin:2px 0 8px">Prix d\'un trajet, hors TVA. Aller et retour = 2 trajets.</p>' + DB.transport.vehicules.map(function (v) {
        var cols = v.types.length ? v.types.concat(v.grue ? [["grue", "Suppl. grue"]] : []) : [["base", "Prix"]];
        return '<p style="margin:12px 0 4px"><b>' + esc(v.nom) + '</b></p><table class="trg"><tr><th></th>' + cols.map(function (c) { return "<th>" + c[1] + "</th>"; }).join("") + "</tr>" +
          v.zones.map(function (z) { return "<tr><td>" + esc(nomZone(z)) + "</td>" + cols.map(function (c) { return '<td><input class="f" type="number" min="0" data-tv="' + v.id + '" data-tz="' + z + '" data-tc="' + c[0] + '" value="' + ((v.prix[z] || {})[c[0]] || 0) + '"></td>'; }).join("") + "</tr>"; }).join("") + "</table>";
      }).join("") + "</div>" +
      '<button class="btn" id="sv">Enregistrer</button><a class="btn g" style="margin-top:10px" href="#stats">Statistiques et export Excel</a><a class="btn g" style="margin-top:10px" href="#aide">Mode d\'emploi</a>' + pied();
    $("cgf").onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      if (f.size > 1.5e6) return toast("Fichier trop lourd pour la démo (1,5 Mo max)");
      var fr = new FileReader(); fr.onload = function () { g.cgFichier = { nom: f.name, data: fr.result }; save(); VUES.reglages(); toast("CG jointes aux offres"); }; fr.readAsDataURL(f);
    };
    if ($("cgx")) $("cgx").onclick = function (e) { e.preventDefault(); g.cgFichier = null; save(); VUES.reglages(); };
    $("sv").onclick = function () {
      g.mailAtelier = $("ma").value.trim(); g.erp = $("erp").value.trim() || "SelectLine"; g.cg = $("cg").value; g.validite = Math.max(1, +$("vd").value || 10);
      app.querySelectorAll("[data-tv]").forEach(function (i) { var v = vehicule(i.dataset.tv); v.prix[i.dataset.tz] = v.prix[i.dataset.tz] || {}; v.prix[i.dataset.tz][i.dataset.tc] = Math.max(0, +i.value || 0); });
      save(); toast("Réglages enregistrés");
    };
    brancherPied();
  };

  VUES.stats = function () {
    var t = iso(today()), d30 = addD(t, -29), R = DB.reservations.filter(function (r) { return RANG[r.statut] >= RANG.signee; });
    function joursDans(r, a, b) { var x = r.debut > a ? r.debut : a, y = r.fin < b ? r.fin : b; return y < x ? 0 : nbJours(x, y); }
    var ca = 0, parCat = {}, parClient = {};
    R.forEach(function (r) {
      var m = machine(r.machine), j = joursDans(r, d30, t); if (!j) return;
      var v = calcul(m, r.debut, r.fin, r.mode, r.tr || r.zone, r.remise).ht * j / nbJours(r.debut, r.fin);
      ca += v; parClient[r.client] = (parClient[r.client] || 0) + v;
    });
    DB.categories.forEach(function (c) {
      var ms = DB.machines.filter(function (m) { return m.cat === c.id && m.etat !== "longue"; }), occ = 0;
      R.forEach(function (r) { if (machine(r.machine).cat === c.id) occ += joursDans(r, d30, t); });
      if (ms.length) parCat[c.nom] = Math.min(100, Math.round(occ / (ms.length * 30) * 100));
    });
    var av = DB.reservations.filter(function (r) { return r.avis; }), moy = av.length ? av.reduce(function (s, r) { return s + r.avis; }, 0) / av.length : 0;
    var top = Object.keys(parClient).sort(function (a, b) { return parClient[b] - parClient[a]; }).slice(0, 5), mx = top.length ? parClient[top[0]] : 1;
    var off = DB.reservations.filter(function (r) { return r.offreLe || r.statut === "offre" || r.signature; }), sig = off.filter(function (r) { return RANG[r.statut] >= RANG.signee; });
    app.innerHTML = '<div class="hd"><a class="back" href="#reglages">← Réglages</a></div><h1 class="ph1">Statistiques</h1><p class="lead">30 derniers jours · tarifs d\'exemple</p>' +
      '<div class="grid"><div class="tile"><span class="kpi">' + chf0(ca).replace("CHF ", "") + '</span><b>CHF HT</b><span>chiffre de location</span></div>' +
      '<div class="tile"><span class="kpi">' + R.length + '</span><b>Locations</b><span>signées ou terminées</span></div>' +
      '<div class="tile"><span class="kpi">' + (off.length ? Math.round(sig.length / off.length * 100) : 0) + ' %</span><b>Offres signées</b><span>' + sig.length + " sur " + off.length + "</span></div>" +
      '<div class="tile"><span class="kpi">' + (moy ? moy.toFixed(1) : "–") + ' ★</span><b>Avis clients</b><span>' + av.length + " note" + (av.length > 1 ? "s" : "") + "</span></div></div>" +
      '<h2 class="h2">Occupation par catégorie</h2><div class="card">' + Object.keys(parCat).map(function (k) { return '<div class="bar"><span>' + esc(k) + '</span><span class="tr"><i style="width:' + parCat[k] + '%"></i></span><b>' + parCat[k] + " %</b></div>"; }).join("") + "</div>" +
      '<h2 class="h2">Meilleurs clients</h2><div class="card">' + (top.length ? top.map(function (k) { return '<div class="bar"><span style="width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(k) + '</span><span class="tr"><i style="width:' + Math.round(parClient[k] / mx * 100) + '%"></i></span><b style="width:80px">' + chf0(parClient[k]) + "</b></div>"; }).join("") : '<p class="mu">Pas encore de données.</p>') + "</div>" +
      '<button class="btn g" id="csv">Exporter les réservations (Excel / CSV)</button>';
    $("csv").onclick = function () {
      var rows = [["N° machine", "Machine", "Client", "Contact", "Téléphone", "Du", "Au", "Jours", "Transport", "Statut", "Montant HT"]].concat(DB.reservations.map(function (r) {
        var m = mr(r), c = calcul(m, r.debut, r.fin, r.mode, r.tr || r.zone, r.remise); return [m.id, m.nom, r.client, r.contact, r.tel, r.debut, r.fin, c.jours, r.mode, (STATUTS[r.statut] || [r.statut])[0], c.ht.toFixed(2)];
      }));
      var csv = "﻿" + rows.map(function (l) { return l.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(";"); }).join("\r\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "neuwerth-reservations.csv"; a.click();
    };
  };

  render();
})();
