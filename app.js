/* Neuwerth Location · démo
   Appli de location reprise de l'Espace loueur de NautiConnect, adaptée au matériel de manutention.
   Données fictives, gardées dans le navigateur (localStorage). Aucune donnée n'est envoyée. */
(function () {
  "use strict";
  var KEY = "nw-demo-v3", MKEY = "nw-mode", TVA = 0.081, FRAIS_LIVRAISON = 120;
  var DB = load(), MODE = localStorage.getItem(MKEY) || "client";
  var app = document.getElementById("app"), nav = document.getElementById("nav");
  var catFiltre = "", siteFiltre = "", recherche = "";

  /* ---------- données ---------- */
  function load() { try { var x = JSON.parse(localStorage.getItem(KEY)); if (x && x.machines) return x; } catch (e) {} return NW_SEED(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { toast("Stockage plein : photos non gardées"); } }
  function reset() { localStorage.removeItem(KEY); DB = NW_SEED(); save(); toast("Démo réinitialisée"); go(MODE === "pro" ? "tableau" : "accueil"); }
  function machine(id) { return DB.machines.filter(function (m) { return m.id === id; })[0]; }
  function resa(id) { return DB.reservations.filter(function (r) { return r.id === id; })[0]; }
  function cat(id) { return DB.categories.filter(function (c) { return c.id === id; })[0] || { nom: "" }; }
  function uid() { return "r" + Date.now().toString(36); }

  /* ---------- outils ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function chf(n) { return "CHF " + Math.round(n).toLocaleString("fr-CH").replace(/ | /g, "'"); }
  function today() { var x = new Date(); x.setHours(0, 0, 0, 0); return x; }
  function iso(x) { var y = new Date(x.getTime() - x.getTimezoneOffset() * 60000); return y.toISOString().slice(0, 10); }
  function addD(s, n) { var x = new Date(s + "T00:00:00"); x.setDate(x.getDate() + n); return iso(x); }
  function nbJours(a, b) { return Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 864e5) + 1; }
  var JS = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"], MS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  function fd(s) { var x = new Date(s + "T00:00:00"); return JS[x.getDay()] + " " + x.getDate() + " " + MS[x.getMonth()]; }
  function periode(r) { return r.debut === r.fin ? fd(r.debut) : fd(r.debut) + " → " + fd(r.fin); }
  function toast(t) { var e = document.createElement("div"); e.className = "toast"; e.textContent = t; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 2600); }
  function go(h) { if (location.hash === "#" + h) render(); else location.hash = h; }

  function prix(m, debut, fin, mode) {
    var j = Math.max(1, nbJours(debut, fin)), sem = Math.floor(j / 7), rest = j % 7;
    var loc = 0;
    var liv = mode === "livraison" ? FRAIS_LIVRAISON * 2 : 0, ht = loc + liv;
    return { jours: j, loc: loc, liv: liv, ht: ht, tva: ht * TVA, ttc: ht * (1 + TVA) };
  }
  var ACTIFS = { demande: 1, confirmee: 1, en_cours: 1 };
  function occupe(mid, jour, sauf) {
    return DB.reservations.filter(function (r) { return r.machine === mid && r.id !== sauf && ACTIFS[r.statut] && r.debut <= jour && r.fin >= jour; })[0];
  }
  function libre(m, debut, fin, sauf) {
    if (m.etat !== "dispo") return false;
    for (var j = debut; j <= fin; j = addD(j, 1)) if (occupe(m.id, j, sauf)) return false;
    return true;
  }
  var STATUTS = { demande: ["Demande", "or"], confirmee: ["Confirmée", "ok"], en_cours: ["En location", "ok"], terminee: ["Terminée", ""], refusee: ["Refusée", "red"], annulee: ["Annulée", "red"] };
  function pill(st) { var s = STATUTS[st] || [st, ""]; return '<span class="pill ' + s[1] + '">' + s[0] + "</span>"; }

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
    vent: '<path d="M6 34h32q7 0 9 6v4H6z" ' + K + '/><path d="M14 34V18h20l10 6" ' + SK + ' stroke-width="4"/><path d="M8 32L4 24h6" ' + SK + ' stroke-width="2.5"/><rect x="47" y="14" width="3" height="28" ' + K + '/><circle cx="55" cy="21" r="5" ' + R + '/><circle cx="55" cy="34" r="5" ' + R + '/>' + roue(14, 47, 5) + roue(38, 47, 5)
  };
  IC.nac = IC.mat;
  function icone(n) { return '<svg viewBox="0 0 64 56" aria-hidden="true">' + (IC[n] || IC.chel) + "</svg>"; }
  var NI = {
    accueil: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    catalogue: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    mes: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M8 14h4"/>',
    tableau: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    demandes: '<path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    planning: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 13h3M13 13h5M8 17h8"/>',
    flotte: '<path d="M4 18V8h7l4 6v4"/><path d="M18 4v14M18 16h4"/><circle cx="7" cy="19" r="2"/><circle cx="13" cy="19" r="2"/>',
    stats: '<path d="M4 19l5-6 4 3 7-9"/><path d="M15 7h5v5"/>'
  };
  function ni(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + NI[n] + "</svg>"; }

  /* ---------- navigation ---------- */
  function renderNav(route) {
    var items = MODE === "pro"
      ? [["tableau", "Tableau"], ["demandes", "Demandes"], ["planning", "Planning"], ["flotte", "Flotte"], ["stats", "Stats"]]
      : [["accueil", "Accueil"], ["catalogue", "Catalogue"], ["mes", "Mes locations"]];
    var nd = DB.reservations.filter(function (r) { return r.statut === "demande"; }).length;
    nav.innerHTML = items.map(function (i) {
      var on = route === i[0] || (i[0] === "catalogue" && /^(machine|reserver)$/.test(route)) || (i[0] === "planning" && route === "edl");
      return '<a href="#' + i[0] + '"' + (on ? ' class="on" aria-current="page"' : "") + ">" + ni(i[0]) + i[1] + (i[0] === "demandes" && nd ? "<em>" + nd + "</em>" : "") + "</a>";
    }).join("");
    document.querySelectorAll(".mode button").forEach(function (b) { b.classList.toggle("on", b.dataset.mode === MODE); });
  }
  document.querySelectorAll(".mode button").forEach(function (b) {
    b.onclick = function () { MODE = b.dataset.mode; localStorage.setItem(MKEY, MODE); go(MODE === "pro" ? "tableau" : "accueil"); };
  });

  var VUES = {};
  function render() {
    var h = (location.hash || "").slice(1).split("/"), route = h[0] || (MODE === "pro" ? "tableau" : "accueil");
    var pro = { tableau: 1, demandes: 1, planning: 1, flotte: 1, stats: 1, edl: 1, resa: 1 };
    if (pro[route] && MODE !== "pro") { MODE = "pro"; localStorage.setItem(MKEY, MODE); }
    if (!pro[route] && MODE === "pro" && VUES[route]) { MODE = "client"; localStorage.setItem(MKEY, MODE); }
    if (!VUES[route]) route = MODE === "pro" ? "tableau" : "accueil";
    renderNav(route);
    app.innerHTML = "";
    VUES[route](h[1]);
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);

  function carteMachine(m) {
    return '<a class="mc" href="#machine/' + m.id + '"><div class="img">' + icone(m.icone) + '</div><div class="tx"><b>' + esc(m.nom) + '</b><span class="mu">' + esc(cat(m.cat).nom) + " · " + esc(m.site) + '</span><div><span class="mu">N° ' + esc(m.id) + '</span>' +
      (m.etat === "maintenance" ? ' <span class="pill">En entretien</span>' : m.etat === "longue" ? ' <span class="pill red">Location longue durée</span>' : occupe(m.id, iso(today())) ? ' <span class="pill or">Louée aujourd\'hui</span>' : ' <span class="pill ok">Disponible</span>') + "</div></div></a>";
  }

  /* ================= CÔTÉ CLIENT ================= */
  VUES.accueil = function () {
    var cats = DB.categories.map(function (c) {
      var n = DB.machines.filter(function (m) { return m.cat === c.id; }).length;
      return '<button class="ctile" data-cat="' + c.id + '">' + icone(c.id) + "<b>" + esc(c.nom) + "</b><span>" + n + " machine" + (n > 1 ? "s" : "") + '</span><em>Voir les machines</em></button>';
    }).join("");
    app.innerHTML =
      '<section class="hero"><h1>Location de chariots élévateurs et de nacelles</h1><p>Réservez en ligne, livré sur votre chantier depuis Ardon ou Genève.</p>' +
      '<form class="search" id="srch"><input id="q" placeholder="Chariot, nacelle 12 m…" aria-label="Rechercher une machine"><button class="btn sm">Chercher</button></form></section>' +
      '<h2 class="h2 rule">Nos machines disponibles à la location</h2><div class="grid">' + cats + "</div>" +
      '<h2 class="h2">Disponibles cette semaine</h2>' +
      DB.machines.filter(function (m) { return libre(m, iso(today()), addD(iso(today()), 6)); }).slice(0, 4).map(carteMachine).join("") +
      '<div class="card"><b>Comment ça marche</b><ol class="mu" style="margin:6px 0 0;padding-left:20px"><li>Choisissez une machine et vos dates.</li><li>Envoyez la demande : Neuwerth confirme en général dans la journée.</li><li>Livraison sur chantier ou enlèvement au dépôt, avec état des lieux signé au départ et au retour.</li></ol></div>' +
      '<p class="mu" style="text-align:center">Démo : vraies machines, réservations fictives. <a href="#" id="rst" style="color:var(--ac);font-weight:700">Réinitialiser</a></p>';
    app.querySelectorAll("[data-cat]").forEach(function (b) { b.onclick = function () { catFiltre = b.dataset.cat; recherche = ""; go("catalogue"); }; });
    document.getElementById("srch").onsubmit = function (e) { e.preventDefault(); recherche = document.getElementById("q").value.trim(); catFiltre = ""; go("catalogue"); };
    document.getElementById("rst").onclick = function (e) { e.preventDefault(); reset(); };
  };

  VUES.catalogue = function () {
    function chips() {
      return '<div class="chips">' + [["", "Tout"]].concat(DB.categories.map(function (c) { return [c.id, c.nom]; })).map(function (c) { return '<button class="chip' + (catFiltre === c[0] ? " on" : "") + '" data-c="' + c[0] + '">' + esc(c[1]) + "</button>"; }).join("") + "</div>";
    }
    var q = recherche.toLowerCase();
    var list = DB.machines.filter(function (m) { return (!catFiltre || m.cat === catFiltre) && (!siteFiltre || m.site === siteFiltre) && (!q || (m.nom + " " + cat(m.cat).nom).toLowerCase().indexOf(q) >= 0); });
    app.innerHTML = '<h1 class="ph1">Catalogue</h1><p class="lead">' + DB.machines.length + " machines dans la flotte de location. Prix sur demande.</p>" +
      '<input class="f" id="q" type="search" placeholder="Rechercher…" value="' + esc(recherche) + '">' + chips() +
      (list.length ? list.map(carteMachine).join("") : '<p class="empty">Aucune machine ne correspond.</p>');
    app.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { catFiltre = b.dataset.c; VUES.catalogue(); }; });
    app.querySelectorAll("[data-s]").forEach(function (b) { b.onclick = function () { siteFiltre = b.dataset.s; VUES.catalogue(); }; });
    var qi = document.getElementById("q");
    qi.oninput = function () { recherche = qi.value; var p = qi.selectionStart; VUES.catalogue(); var n = document.getElementById("q"); n.focus(); n.setSelectionRange(p, p); };
  };

  function calendrier(m, jours) {
    var t = today(), off = (t.getDay() + 6) % 7, out = ["lu", "ma", "me", "je", "ve", "sa", "di"].map(function (j) { return '<div class="h">' + j + "</div>"; });
    for (var i = 0; i < off; i++) out.push('<div class="d p"></div>');
    for (var k = 0; k < jours; k++) {
      var j = addD(iso(t), k), x = m.etat !== "dispo" || occupe(m.id, j);
      out.push('<div class="d' + (x ? " x" : "") + '" title="' + fd(j) + (x ? " · indisponible" : " · libre") + '">' + new Date(j + "T00:00:00").getDate() + "</div>");
    }
    return '<div class="cal">' + out.join("") + "</div>";
  }

  VUES.machine = function (id) {
    var m = machine(id); if (!m) return go("catalogue");
    var sp = Object.keys(m.specs).map(function (k) { return "<dt>" + esc(k) + "</dt><dd>" + esc(m.specs[k]) + "</dd>"; }).join("");
    app.innerHTML = '<div class="hd"><a class="back" href="#catalogue">← Catalogue</a></div>' +
      '<div class="big">' + icone(m.icone) + "</div>" +
      '<h1 class="ph1">' + esc(m.nom) + '</h1><p class="lead">' + esc(cat(m.cat).nom) + " · dépôt de " + esc(m.site) + "</p>" +
      '<div class="card" style="text-align:center"><div class="kpi">Prix sur demande</div><p class="mu" style="margin:6px 0 0">N° Neuwerth ' + esc(m.id) + ' · ' + esc(m.marque) + ' ' + esc(m.modele) + (m.permis ? ' · <b>' + esc(m.permis) + ' requis</b>' : '') + '</p></div>' +
      '<div class="card"><b>Caractéristiques</b><dl class="spec" style="margin:8px 0 0">' + sp + "</dl></div>" +
      (m.equip && m.equip.length ? '<div class="card"><b>Équipements</b><div class="chips" style="margin-bottom:0">' + m.equip.map(function (e) { return '<span class="pill ok">' + esc(e) + '</span>'; }).join("") + '</div></div>' : '') +
      '<div class="card"><b>Disponibilités sur 4 semaines</b><p class="mu" style="margin:2px 0 8px">Vert : libre · rouge : déjà réservé</p>' + calendrier(m, 28) + "</div>" +
      (m.etat === "longue" ? '<p class="note">Cette machine est en location longue durée. Demandez-nous une machine équivalente.</p><a class="btn" href="#reserver/' + m.id + '">Demander une machine équivalente</a>' : m.etat === "maintenance" ? '<p class="note">Cette machine est en entretien. Elle sera de nouveau disponible très bientôt.</p>' : '<a class="btn" href="#reserver/' + m.id + '">Demander un devis</a>');
  };

  VUES.reserver = function (id) {
    var m = machine(id); if (!m) return go("catalogue");
    var d0 = iso(today()), me = DB.moi, d1v = addD(d0, 1);
    for (var k = 1; k < 60 && !libre(m, d1v, d1v); k++) d1v = addD(d0, k + 1);
    app.innerHTML = '<div class="hd"><a class="back" href="#machine/' + m.id + '">← ' + esc(m.nom) + "</a></div>" +
      '<h1 class="ph1">Demander un devis</h1><p class="lead">Neuwerth vérifie la disponibilité et vous confirme par téléphone ou e-mail.</p>' +
      '<form id="fr"><div class="card"><div class="row"><div><label class="l" for="d1">Du</label><input class="f" type="date" id="d1" min="' + d0 + '" value="' + d1v + '" required></div>' +
      '<div><label class="l" for="d2">Au</label><input class="f" type="date" id="d2" min="' + d0 + '" value="' + d1v + '" required></div></div>' +
      '<label class="l">Transport</label><div class="chips" style="margin-top:0"><button type="button" class="chip on" data-mo="enlevement">Enlèvement à ' + esc(m.site) + '</button><button type="button" class="chip" data-mo="livraison">Livraison sur chantier</button></div>' +
      '<div id="adrW" hidden><label class="l" for="adr">Adresse du chantier</label><input class="f" id="adr" placeholder="Rue, n°, NPA, localité"></div></div>' +
      '<div class="card"><label class="l" for="cl">Entreprise</label><input class="f" id="cl" value="' + esc(me.client) + '" required>' +
      '<div class="row"><div><label class="l" for="ct">Contact</label><input class="f" id="ct" value="' + esc(me.contact) + '" required></div><div><label class="l" for="tl">Téléphone</label><input class="f" id="tl" type="tel" value="' + esc(me.tel) + '" required></div></div>' +
      '<label class="l" for="em">E-mail</label><input class="f" id="em" type="email" value="' + esc(me.email) + '" required>' +
      '<label class="l" for="nt">Remarques (accès, horaires…)</label><textarea class="f" id="nt"></textarea>' +
      (m.permis ? '<label style="display:flex;gap:8px;align-items:flex-start;font-size:14px"><input type="checkbox" id="pm" required style="margin-top:3px"> Le conducteur a la qualification requise : ' + esc(m.permis) + ".</label>" : "") + "</div>" +
      '<div class="card" id="dv"></div><button class="btn" id="go">Envoyer la demande de devis</button></form>';
    var mode = "enlevement", d1 = document.getElementById("d1"), d2 = document.getElementById("d2");
    app.querySelectorAll("[data-mo]").forEach(function (b) {
      b.onclick = function () { mode = b.dataset.mo; app.querySelectorAll("[data-mo]").forEach(function (x) { x.classList.toggle("on", x === b); }); document.getElementById("adrW").hidden = mode !== "livraison"; document.getElementById("adr").required = mode === "livraison"; devis(); };
    });
    function devis() {
      if (d2.value < d1.value) d2.value = d1.value;
      d2.min = d1.value;
      var p = prix(m, d1.value, d2.value, mode), ok = libre(m, d1.value, d2.value);
      document.getElementById("dv").innerHTML = "<b>Récapitulatif</b>" +
        '<p style="margin:6px 0 0">' + esc(m.nom) + "<br>" + fd(d1.value) + (p.jours > 1 ? " → " + fd(d2.value) : "") + " · " + p.jours + " jour" + (p.jours > 1 ? "s" : "") + "<br>" + (mode === "livraison" ? "Livraison sur chantier" : "Enlèvement au dépôt") + "</p>" +
        '<p class="mu" style="margin:6px 0 0">Neuwerth vous envoie un devis avec le prix, la caution et les frais de transport.</p>' +
        (ok ? "" : '<p class="note">La machine est déjà réservée sur une partie de ces dates. Vous pouvez envoyer la demande : Neuwerth vous proposera une machine équivalente.</p>');
    }
    d1.onchange = devis; d2.onchange = devis; devis();
    document.getElementById("fr").onsubmit = function (e) {
      e.preventDefault();
      var v = function (i) { return document.getElementById(i).value.trim(); };
      var r = { id: uid(), machine: m.id, debut: d1.value, fin: d2.value, client: v("cl"), contact: v("ct"), tel: v("tl"), email: v("em"), mode: mode, adresse: mode === "livraison" ? v("adr") : "", statut: "demande", note: v("nt"), cree: iso(today()), moi: true };
      DB.reservations.push(r); DB.moi = { client: r.client, contact: r.contact, tel: r.tel, email: r.email }; save();
      toast("Demande de devis envoyée à Neuwerth"); go("mes");
    };
  };

  VUES.mes = function () {
    var me = DB.moi.client, list = DB.reservations.filter(function (r) { return r.moi || r.client === me; }).sort(function (a, b) { return a.debut < b.debut ? 1 : -1; });
    app.innerHTML = '<h1 class="ph1">Mes locations</h1><p class="lead">' + esc(me) + "</p>" +
      (list.length ? list.map(function (r) {
        var m = machine(r.machine), p = prix(m, r.debut, r.fin, r.mode);
        return '<div class="card"><div style="display:flex;gap:8px;align-items:center"><b style="flex:1">' + esc(m.nom) + "</b>" + pill(r.statut) + '</div><div class="mu">' + periode(r) + " · " + (r.mode === "livraison" ? "livraison" : "enlèvement à " + esc(m.site)) + "</div>" +
          (r.statut === "demande" ? '<p class="mu" style="margin:6px 0 0">En attente de confirmation par Neuwerth.</p><button class="btn g sm" style="margin-top:8px" data-an="' + r.id + '">Annuler la demande</button>' : "") +
          (r.statut === "terminee" && !r.avis ? '<div style="margin-top:8px"><span class="mu">Votre avis : </span>' + [1, 2, 3, 4, 5].map(function (n) { return '<button class="chip" data-av="' + r.id + '" data-n="' + n + '">' + n + " ★</button>"; }).join(" ") + "</div>" : "") +
          (r.avis ? '<p class="mu" style="margin:6px 0 0">Votre note : ' + "★".repeat(r.avis) + "</p>" : "") + "</div>";
      }).join("") : '<p class="empty">Aucune location pour l\'instant.<br><a class="btn sm" style="margin-top:10px" href="#catalogue">Voir le catalogue</a></p>');
    app.querySelectorAll("[data-an]").forEach(function (b) { b.onclick = function () { resa(b.dataset.an).statut = "annulee"; save(); toast("Demande annulée"); VUES.mes(); }; });
    app.querySelectorAll("[data-av]").forEach(function (b) { b.onclick = function () { resa(b.dataset.av).avis = +b.dataset.n; save(); toast("Merci pour votre avis"); VUES.mes(); }; });
  };

  /* ================= CÔTÉ NEUWERTH ================= */
  function ligneResa(r, actions) {
    var m = machine(r.machine), p = prix(m, r.debut, r.fin, r.mode);
    return '<div class="card"><div style="display:flex;gap:8px;align-items:center"><b style="flex:1">' + esc(r.client) + "</b>" + pill(r.statut) + "</div>" +
      '<div class="mu">' + esc(m.nom) + "</div><div>" + periode(r) + ' · <span class="mu">' + p.jours + " j</span></div>" +
      '<div class="mu">' + (r.mode === "livraison" ? "🚚 Livraison : " + esc(r.adresse) : "Enlèvement à " + esc(m.site)) + "</div>" +
      '<div class="mu">' + esc(r.contact) + " · <a href=\"tel:" + esc(r.tel.replace(/\s/g, "")) + '" style="color:var(--ac);font-weight:700">' + esc(r.tel) + "</a></div>" +
      (r.note ? '<p class="note">' + esc(r.note) + "</p>" : "") + (actions || "") + "</div>";
  }

  VUES.tableau = function () {
    var t = iso(today()), R = DB.reservations;
    var dem = R.filter(function (r) { return r.statut === "demande"; });
    var dep = R.filter(function (r) { return r.statut === "confirmee" && r.debut <= addD(t, 1); });
    var ret = R.filter(function (r) { return r.statut === "en_cours" && r.fin <= addD(t, 1); });
    var enLoc = R.filter(function (r) { return r.statut === "en_cours"; }).length;
    var svc = DB.machines.filter(function (m) { return m.service && m.service - m.heures <= 100; });
    function bloc(titre, list, btn) {
      return '<h2 class="h2">' + titre + "</h2>" + (list.length ? list.map(function (r) { return ligneResa(r, btn(r)); }).join("") : '<p class="mu">Rien pour l\'instant.</p>');
    }
    app.innerHTML = '<h1 class="ph1">Bonjour 👋</h1><p class="lead">' + fd(t) + " · " + DB.machines.length + " machines dans la flotte</p>" +
      '<div class="grid"><a class="tile" href="#demandes"><span class="kpi" style="color:var(--or)">' + dem.length + "</span><b>Demandes</b><span>à confirmer</span></a>" +
      '<a class="tile" href="#planning"><span class="kpi">' + enLoc + "</span><b>En location</b><span>en ce moment</span></a>" +
      '<a class="tile" href="#planning"><span class="kpi">' + dep.length + "</span><b>Départs</b><span>aujourd'hui et demain</span></a>" +
      '<a class="tile" href="#planning"><span class="kpi">' + ret.length + "</span><b>Retours</b><span>aujourd'hui et demain</span></a></div>" +
      (svc.length ? '<h2 class="h2">Entretien à prévoir</h2>' + svc.map(function (m) { return '<div class="card" style="display:flex;gap:8px;align-items:center"><b style="flex:1">' + esc(m.nom) + '</b><span class="pill or">service dans ' + Math.max(0, m.service - m.heures) + " h</span></div>"; }).join("") : "") +
      bloc("Départs à préparer", dep, function (r) { return '<a class="btn dk" style="margin-top:8px" href="#edl/' + r.id + '">État des lieux de départ</a>'; }) +
      bloc("Retours attendus", ret, function (r) { return '<a class="btn dk" style="margin-top:8px" href="#edl/' + r.id + '">État des lieux de retour</a>'; }) +
      '<p class="mu" style="text-align:center;margin-top:20px">Démo : vraies machines, réservations fictives. <a href="#" id="rst" style="color:var(--ac);font-weight:700">Réinitialiser</a></p>';
    document.getElementById("rst").onclick = function (e) { e.preventDefault(); reset(); };
  };

  VUES.demandes = function () {
    var R = DB.reservations, dem = R.filter(function (r) { return r.statut === "demande"; });
    var avn = R.filter(function (r) { return r.statut === "confirmee"; }).sort(function (a, b) { return a.debut < b.debut ? -1 : 1; });
    app.innerHTML = '<h1 class="ph1">Demandes</h1><p class="lead">Confirmez ou refusez les demandes des clients.</p>' +
      (dem.length ? dem.map(function (r) {
        var conflit = !libre(machine(r.machine), r.debut, r.fin, r.id);
        return ligneResa(r, (conflit ? '<p class="note">⚠️ Conflit : la machine est déjà prise ou en entretien sur ces dates.</p>' : "") +
          '<div class="row" style="margin-top:8px"><button class="btn ok" data-ok="' + r.id + '"' + (conflit ? " disabled" : "") + '>Confirmer</button><button class="btn g" data-no="' + r.id + '">Refuser</button></div>');
      }).join("") : '<p class="empty">Aucune demande en attente. 👍</p>') +
      '<h2 class="h2">Confirmées à venir</h2>' + (avn.length ? avn.map(function (r) { return ligneResa(r, '<a class="btn dk" style="margin-top:8px" href="#edl/' + r.id + '">État des lieux de départ</a>'); }).join("") : '<p class="mu">Aucune.</p>');
    app.querySelectorAll("[data-ok]").forEach(function (b) { b.onclick = function () { resa(b.dataset.ok).statut = "confirmee"; save(); toast("Réservation confirmée, le client est prévenu"); VUES.demandes(); renderNav("demandes"); }; });
    app.querySelectorAll("[data-no]").forEach(function (b) { b.onclick = function () { resa(b.dataset.no).statut = "refusee"; save(); toast("Demande refusée"); VUES.demandes(); renderNav("demandes"); }; });
  };

  var plDebut = null;
  VUES.planning = function () {
    if (!plDebut) plDebut = addD(iso(today()), -2);
    var N = 21, jours = [], t = iso(today());
    for (var i = 0; i < N; i++) jours.push(addD(plDebut, i));
    var head = '<tr><th></th>' + jours.map(function (j) { var x = new Date(j + "T00:00:00"), we = x.getDay() % 6 === 0; return '<th class="' + (we ? "we " : "") + (j === t ? "td" : "") + '">' + JS[x.getDay()].slice(0, 2) + "<br>" + x.getDate() + "</th>"; }).join("") + "</tr>";
    var rows = DB.machines.map(function (m) {
      var cells = "", k = 0;
      while (k < N) {
        var j = jours[k], r = occupe(m.id, j), we = new Date(j + "T00:00:00").getDay() % 6 === 0;
        if (m.etat === "maintenance") { cells += '<td class="b mt" colspan="' + (N - k) + '">en entretien</td>'; break; }
        if (m.etat === "longue") { cells += '<td class="b" colspan="' + (N - k) + '">location longue durée</td>'; break; }
        if (r) {
          var span = 1; while (k + span < N && occupe(m.id, jours[k + span]) === r) span++;
          cells += '<td class="b' + (r.statut === "demande" ? " att" : "") + '" colspan="' + span + '"><a href="#resa/' + r.id + '" style="display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-width:' + span * 30 + 'px;padding:0 4px">' + esc(r.client) + "</a></td>";
          k += span;
        } else { cells += '<td class="' + (we ? "we" : "") + '"></td>'; k++; }
      }
      return '<tr><td class="nm" title="' + esc(m.nom) + '">' + esc(m.nom) + "</td>" + cells + "</tr>";
    }).join("");
    app.innerHTML = '<h1 class="ph1">Planning</h1><p class="lead">Réservations jour par jour, machine par machine. Touchez une réservation pour l\'ouvrir.</p>' +
      '<div class="row" style="margin-bottom:8px"><button class="btn g sm" id="pv">← 1 semaine</button><button class="btn g sm" id="pt">Aujourd\'hui</button><button class="btn g sm" id="pn">1 semaine →</button></div>' +
      '<div class="pl"><table><thead>' + head + "</thead><tbody>" + rows + "</tbody></table></div>" +
      '<div class="lg"><span><i style="background:var(--ac)"></i>Confirmée / en location</span><span><i style="background:var(--or)"></i>Demande</span><span><i style="background:#8a96a0"></i>Entretien</span></div>';
    document.getElementById("pv").onclick = function () { plDebut = addD(plDebut, -7); VUES.planning(); };
    document.getElementById("pn").onclick = function () { plDebut = addD(plDebut, 7); VUES.planning(); };
    document.getElementById("pt").onclick = function () { plDebut = null; VUES.planning(); };
  };

  VUES.resa = function (id) {
    var r = resa(id); if (!r) return go("planning");
    var acts = { demande: '<div class="row" style="margin-top:8px"><button class="btn ok" data-st="confirmee">Confirmer</button><button class="btn g" data-st="refusee">Refuser</button></div>',
      confirmee: '<a class="btn dk" style="margin-top:8px" href="#edl/' + r.id + '">État des lieux de départ</a><button class="btn g" style="margin-top:8px" data-st="annulee">Annuler la réservation</button>',
      en_cours: '<a class="btn dk" style="margin-top:8px" href="#edl/' + r.id + '">État des lieux de retour</a>' }[r.statut] || "";
    var edls = DB.edl.filter(function (e) { return e.resa === r.id; });
    app.innerHTML = '<div class="hd"><a class="back" href="#planning">← Planning</a></div><h1 class="ph1">Réservation</h1>' + ligneResa(r, acts) +
      (edls.length ? '<h2 class="h2">États des lieux</h2>' + edls.map(function (e) {
        var ko = e.points.filter(function (p) { return p[1] === "ko"; });
        return '<div class="card"><b>' + (e.type === "depart" ? "Départ" : "Retour") + "</b> · " + fd(e.date) + " · compteur " + esc(e.compteur) + ' h<div class="mu">' + (ko.length ? "À signaler : " + ko.map(function (p) { return esc(p[0]); }).join(", ") : "Rien à signaler") + "</div>" +
          (e.remarque ? '<p class="note">' + esc(e.remarque) + "</p>" : "") + (e.photos && e.photos.length ? '<div class="phs">' + e.photos.map(function (s) { return '<img src="' + s + '" alt="">'; }).join("") + "</div>" : "") +
          (e.signature ? '<img src="' + e.signature + '" alt="Signature du client" style="max-width:220px;border:1px solid var(--bd);border-radius:8px;margin-top:6px">' : "") + "</div>";
      }).join("") : "");
    app.querySelectorAll("[data-st]").forEach(function (b) { b.onclick = function () { r.statut = b.dataset.st; save(); toast(pill(r.statut).replace(/<[^>]+>/g, "")); VUES.resa(id); }; });
  };

  var POINTS = ["Carrosserie et capots", "Fourches / plateforme", "Pneus ou roues", "Niveau batterie ou carburant", "Éclairage et avertisseur", "Dispositifs de sécurité", "Propreté"];
  VUES.edl = function (id) {
    var r = resa(id); if (!r) return go("planning");
    var m = machine(r.machine), type = r.statut === "en_cours" ? "retour" : "depart", st = {}, photos = [];
    app.innerHTML = '<div class="hd"><a class="back" href="#resa/' + r.id + '">← Réservation</a></div>' +
      '<h1 class="ph1">État des lieux de ' + (type === "depart" ? "départ" : "retour") + '</h1><p class="lead">' + esc(m.nom) + " · " + esc(r.client) + "</p>" +
      '<div class="card">' + POINTS.map(function (p, i) { return '<div class="ck"><span>' + esc(p) + '</span><div class="seg"><button class="ok" data-i="' + i + '" data-v="ok">OK</button><button class="ko" data-i="' + i + '" data-v="ko">À signaler</button></div></div>'; }).join("") + "</div>" +
      '<div class="card"><label class="l" for="cp">Compteur horaire (h)</label><input class="f" id="cp" type="number" inputmode="numeric" value="' + m.heures + '" min="' + m.heures + '">' +
      '<label class="l" for="rq">Remarques</label><textarea class="f" id="rq" placeholder="Rayure côté gauche, fourche légèrement tordue…"></textarea>' +
      '<label class="btn g" style="cursor:pointer">📷 Ajouter des photos<input type="file" id="ph" accept="image/*" capture="environment" multiple hidden></label><div class="phs" id="phs"></div></div>' +
      '<div class="card"><label class="l">Signature du client</label><canvas class="sig" id="sg"></canvas><button type="button" class="btn g sm" id="sgc" style="margin-top:6px">Effacer</button></div>' +
      '<button class="btn" id="ok">Valider l\'état des lieux</button>';
    app.querySelectorAll(".seg button").forEach(function (b) {
      b.onclick = function () { st[b.dataset.i] = b.dataset.v; b.parentNode.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); }); };
    });
    document.getElementById("ph").onchange = function (e) {
      Array.prototype.forEach.call(e.target.files, function (f) {
        var img = new Image(), u = URL.createObjectURL(f);
        img.onload = function () { var c = document.createElement("canvas"), s = Math.min(1, 480 / Math.max(img.width, img.height)); c.width = img.width * s; c.height = img.height * s; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); var d = c.toDataURL("image/jpeg", .7); photos.push(d); URL.revokeObjectURL(u); document.getElementById("phs").insertAdjacentHTML("beforeend", '<img src="' + d + '" alt="">'); };
        img.src = u;
      });
    };
    var cv = document.getElementById("sg"), cx, sig = false, dn = false;
    function sz() { var r2 = cv.getBoundingClientRect(); cv.width = r2.width * 2; cv.height = r2.height * 2; cx = cv.getContext("2d"); cx.scale(2, 2); cx.lineWidth = 2.2; cx.lineCap = "round"; cx.strokeStyle = "#1b2228"; }
    sz();
    function pt(e) { var r2 = cv.getBoundingClientRect(); return [e.clientX - r2.left, e.clientY - r2.top]; }
    cv.onpointerdown = function (e) { dn = true; sig = true; cv.setPointerCapture(e.pointerId); var p = pt(e); cx.beginPath(); cx.moveTo(p[0], p[1]); };
    cv.onpointermove = function (e) { if (!dn) return; var p = pt(e); cx.lineTo(p[0], p[1]); cx.stroke(); };
    cv.onpointerup = cv.onpointercancel = function () { dn = false; };
    document.getElementById("sgc").onclick = function () { cx.clearRect(0, 0, cv.width, cv.height); sig = false; };
    document.getElementById("ok").onclick = function () {
      if (Object.keys(st).length < POINTS.length) return toast("Cochez chaque point (OK ou À signaler)");
      if (!sig) return toast("Il manque la signature du client");
      var cp = +document.getElementById("cp").value || m.heures;
      DB.edl.push({ resa: r.id, type: type, date: iso(today()), compteur: cp, points: POINTS.map(function (p, i) { return [p, st[i]]; }), remarque: document.getElementById("rq").value.trim(), photos: photos, signature: cv.toDataURL("image/png") });
      m.heures = Math.max(m.heures, cp);
      r.statut = type === "depart" ? "en_cours" : "terminee";
      save(); toast(type === "depart" ? "Départ validé : machine en location" : "Retour validé : location terminée"); go("resa/" + r.id);
    };
  };

  VUES.flotte = function () {
    app.innerHTML = '<h1 class="ph1">Flotte</h1><p class="lead">Dépôt, compteur et entretien de chaque machine.</p>' +
      DB.machines.map(function (m) {
        var r = occupe(m.id, iso(today())), reste = m.service ? m.service - m.heures : null;
        return '<div class="card"><div style="display:flex;gap:10px;align-items:center"><div class="mc" style="border:0;padding:0;margin:0;width:auto"><div class="img" style="width:56px;height:56px">' + icone(m.icone) + '</div></div><div style="flex:1;min-width:0"><b>' + esc(m.nom) + '</b><div class="mu">' + esc(m.site) + (m.heures ? " · " + m.heures + " h" : "") + (reste != null && m.service ? " · service à " + m.service + " h" : "") + "</div></div>" +
          (m.etat === "maintenance" ? '<span class="pill">Entretien</span>' : m.etat === "longue" ? '<span class="pill red">Location longue</span>' : r ? '<span class="pill or">Louée</span>' : '<span class="pill ok">Libre</span>') + "</div>" +
          (reste != null && m.service && reste <= 100 ? '<p class="note">Service dans ' + Math.max(0, reste) + " h</p>" : "") +
          '<div class="row" style="margin-top:8px"><select class="f" data-site="' + m.id + '" style="margin:0">' + DB.sites.map(function (s) { return "<option" + (s === m.site ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select>" +
          '<button class="btn g" data-mt="' + m.id + '">' + (m.etat === "maintenance" ? "Remettre en service" : "Mettre en entretien") + "</button></div></div>";
      }).join("");
    app.querySelectorAll("[data-site]").forEach(function (s) { s.onchange = function () { machine(s.dataset.site).site = s.value; save(); toast("Dépôt mis à jour"); }; });
    app.querySelectorAll("[data-mt]").forEach(function (b) {
      b.onclick = function () { var m = machine(b.dataset.mt); if (m.etat === "maintenance") { m.etat = "dispo"; if (m.service) m.service = m.heures + 500; } else m.etat = "maintenance"; save(); VUES.flotte(); };
    });
  };

  VUES.stats = function () {
    var t = iso(today()), d30 = addD(t, -29), R = DB.reservations.filter(function (r) { return r.statut === "confirmee" || r.statut === "en_cours" || r.statut === "terminee"; });
    function joursDans(r, a, b) { var x = r.debut > a ? r.debut : a, y = r.fin < b ? r.fin : b; return y < x ? 0 : nbJours(x, y); }
    var ca = 0, parCat = {}, parClient = {};
    R.forEach(function (r) {
      var m = machine(r.machine), j = joursDans(r, d30, t); if (!j) return;
      var v = j;
      ca += v; parClient[r.client] = (parClient[r.client] || 0) + v;
    });
    DB.categories.forEach(function (c) {
      var ms = DB.machines.filter(function (m) { return m.cat === c.id; }), occ = 0;
      R.forEach(function (r) { if (machine(r.machine).cat === c.id) occ += joursDans(r, d30, t); });
      parCat[c.nom] = ms.length ? Math.round(occ / (ms.length * 30) * 100) : 0;
    });
    var av = DB.reservations.filter(function (r) { return r.avis; }), moy = av.length ? av.reduce(function (s, r) { return s + r.avis; }, 0) / av.length : 0;
    var tot = DB.machines.length * 30, occT = R.reduce(function (s, r) { return s + joursDans(r, d30, t); }, 0);
    var top = Object.keys(parClient).sort(function (a, b) { return parClient[b] - parClient[a]; }).slice(0, 5), mx = top.length ? parClient[top[0]] : 1;
    app.innerHTML = '<h1 class="ph1">Statistiques</h1><p class="lead">30 derniers jours</p>' +
      '<div class="grid"><div class="tile"><span class="kpi">' + ca + '</span><b>Jours loués</b><span>toutes machines</span></div>' +
      '<div class="tile"><span class="kpi">' + Math.round(occT / tot * 100) + ' %</span><b>Occupation</b><span>de toute la flotte</span></div>' +
      '<div class="tile"><span class="kpi">' + R.length + '</span><b>Locations</b><span>confirmées ou terminées</span></div>' +
      '<div class="tile"><span class="kpi">' + (moy ? moy.toFixed(1) : "–") + ' ★</span><b>Avis clients</b><span>' + av.length + " note" + (av.length > 1 ? "s" : "") + "</span></div></div>" +
      '<h2 class="h2">Occupation par catégorie</h2><div class="card">' + Object.keys(parCat).map(function (k) { return '<div class="bar"><span>' + esc(k) + '</span><span class="tr"><i style="width:' + parCat[k] + '%"></i></span><b>' + parCat[k] + " %</b></div>"; }).join("") + "</div>" +
      '<h2 class="h2">Meilleurs clients (jours)</h2><div class="card">' + (top.length ? top.map(function (k) { return '<div class="bar"><span style="width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(k) + '</span><span class="tr"><i style="width:' + Math.round(parClient[k] / mx * 100) + '%"></i></span><b style="width:80px">' + parClient[k] + " j</b></div>"; }).join("") : '<p class="mu">Pas encore de données.</p>') + "</div>" +
      '<button class="btn g" id="csv">Exporter les réservations (Excel / CSV)</button>';
    document.getElementById("csv").onclick = function () {
      var rows = [["Client", "Contact", "Téléphone", "Machine", "Du", "Au", "Jours", "Transport", "Statut"]].concat(DB.reservations.map(function (r) {
        var m = machine(r.machine), p = prix(m, r.debut, r.fin, r.mode); return [r.client, r.contact, r.tel, m.nom, r.debut, r.fin, p.jours, r.mode, (STATUTS[r.statut] || [r.statut])[0]];
      }));
      var csv = "﻿" + rows.map(function (l) { return l.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(";"); }).join("\r\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "neuwerth-reservations.csv"; a.click();
    };
  };

  render();
})();
