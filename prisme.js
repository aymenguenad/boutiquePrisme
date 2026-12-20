/* Norma Access – démo "daltonisme" (vision des couleurs).
   Boutique fictive PRISME (maille colorée) en deux versions : inaccessible / accessible.
   Outils : simulation de quatre types de daltonisme (filtres SVG sur la page), explications.
   Le conteneur #na-prisme peut porter data-files (JSON nom -> URL) ou data-base (préfixe d'URL). */
(function () {
  "use strict";
  var root = document.getElementById("na-prisme");
  if (!root) return;
  var fileMap = {};
  try { fileMap = JSON.parse(root.getAttribute("data-files") || "{}"); } catch (e) { fileMap = {}; }
  var base = root.getAttribute("data-base") || "";
  function F(name) { return fileMap[name] || base + name; }
  function fr(s) { return String(s).replace(/ ([:;?!»%])/g, "\u00a0$1").replace(/« /g, "«\u00a0"); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  /* ---------- Données de la boutique ---------- */
  var PRODUCT = { name: "Pull Torsadé Lucien", price: "132 €", old: "189 €" };
  var COLORS = [
    { id: "vert", name: "Vert sapin", hex: "#3E6B3A", img: "img/torsade-vert-sapin.jpg", stock: "in" },
    { id: "rouge", name: "Rouge brique", hex: "#A8432F", img: "img/torsade-rouge-brique.jpg", stock: "low" },
    { id: "bleu", name: "Bleu nuit", hex: "#2F3E78", img: "img/torsade-bleu-nuit.jpg", stock: "in" },
    { id: "moutarde", name: "Moutarde", hex: "#C99A2E", img: "img/torsade-moutarde.jpg", stock: "out" }
  ];
  var SIZES = [{ id: "XS", ok: false }, { id: "S", ok: true }, { id: "M", ok: true }, { id: "L", ok: true }, { id: "XL", ok: false }];
  var CARDS = [
    { name: "Pull Damier", sub: "Laine mérinos · col rond", price: "165 €", img: "img/IMG_8102.jpg", badge: "Nouveau",
      dots: [["#E6E05F", "#5A49C2"], ["#2A9D8F", "#F2A7C3"]], names: "jaune et violet, turquoise et rose",
      alt: "Pull tricoté à grands carreaux jaune citron, violet et turquoise, porté par une femme dans la neige" },
    { name: "Pull Rayé Mona", sub: "Coton et laine · oversize", price: "102 €", old: "145 €", img: "img/IMG_8156.jpg",
      dots: [["#C42A6B", "#1F4E79"], ["#F3C9C0", "#2B2B2B"]], names: "framboise et bleu, rose poudré et noir",
      alt: "Pull à larges rayures framboise, bleu canard et rose pâle, porté devant un fond vert" },
    { name: "Pull Chenille Oscar", sub: "Chenille douce · col rond", price: "175 €", img: "img/IMG_8163.jpg",
      dots: [["#13504A"], ["#7A2E3B"], ["#C9A227"]], names: "vert émeraude, bordeaux, or",
      alt: "Pull en chenille vert émeraude, porté devant un fond jaune" },
    { name: "Pull Côtelé Oversize", sub: "Laine et alpaga · maille épaisse", price: "90 €", old: "129 €", img: "img/cotes-trio.jpg",
      dots: [["#C58A1E"], ["#EFE9DD"], ["#9A6A45"]], names: "moutarde, écru, camel",
      alt: "Trois pulls côtelés posés côte à côte : moutarde, écru et camel" }
  ];
  var NAV = ["Nouveautés", "Pulls", "Cardigans", "Accessoires", "Nos couleurs"];

  /* ---------- Explications (pastilles « ? ») ---------- */
  var PINS = {
    price: { label: "le prix soldé",
      bad: "Ici, « prix en rouge = soldé ». Une personne qui ne voit pas le rouge ne sait pas quels prix sont soldés, ni de combien (RGAA 3.1, WCAG 1.4.1).",
      good: "Le solde est écrit : « Soldes -30 % », et l’ancien prix est barré. La couleur n’est plus la seule information." },
    colors: { label: "les coloris",
      bad: "Les coloris sont des pastilles sans nom. Pour une personne daltonienne, le vert sapin et le rouge brique se ressemblent : elle ne sait pas quel pull elle commande. Et la pastille choisie est entourée d’un gris presque invisible (RGAA 3.1 et 3.3).",
      good: "Chaque coloris a son nom écrit. Le coloris choisi est coché, encadré en noir, et rappelé en haut : « Couleur : Vert sapin »." },
    sizes: { label: "les tailles",
      bad: "Taille disponible = cadre vert. Taille épuisée = cadre rouge. Sans voir la différence, on choisit une taille qui n’existe pas (RGAA 3.1).",
      good: "Une taille épuisée est barrée, avec le mot « épuisé ». On ne peut pas la choisir, et le lecteur d’écran l’annonce." },
    stock: { label: "le stock",
      bad: "Le stock est donné par la couleur du point : vert = en stock, orange = presque épuisé, rouge = épuisé. Le texte, lui, ne change jamais (RGAA 3.1).",
      good: "Le stock est écrit en toutes lettres, avec une icône différente pour chaque cas." },
    add: { label: "le bouton d’ajout au panier",
      bad: "Taille oubliée : seules les bordures deviennent rouges. Ajout réussi : le bouton devient vert. Coloris épuisé : il devient rouge. Rien n’est écrit (WCAG 1.4.1 et 3.3.1).",
      good: "Chaque cas a son message écrit : taille oubliée, coloris épuisé ou ajout réussi. Il est aussi annoncé aux lecteurs d’écran." },
    links: { label: "les liens dans le texte",
      bad: "Les liens dans le texte ne sont pas soulignés. Ils sont juste d’un rouge sombre, presque comme le texte (RGAA 10.6).",
      good: "Les liens sont soulignés : on les repère sans voir les couleurs." },
    cards: { label: "les fiches produits",
      bad: "Sur les fiches, le prix soldé est juste en rouge, et les coloris sont des pastilles sans nom (RGAA 3.1).",
      good: "Badge « Soldes », prix barré et nombre de coloris écrit. Le lecteur d’écran lit aussi le nom des coloris." },
    form: { label: "le formulaire",
      bad: "Champ obligatoire = libellé rouge. Erreur = bordure rouge. Envoi réussi = bordures vertes. Rien n’est écrit (RGAA 11.10).",
      good: "« (obligatoire) » est écrit à côté du libellé. Chaque erreur a son message, et la réussite aussi." }
  };
  function pin(id) {
    return '<button type="button" class="pd-pin" data-pin="' + id + '" aria-label="Explication de la démo : ' + PINS[id].label + '">?</button>';
  }

  /* ---------- Icônes ---------- */
  function svg(path, size) {
    return '<svg viewBox="0 0 24 24" width="' + (size || 22) + '" height="' + (size || 22) + '" aria-hidden="true" focusable="false">' + path + "</svg>";
  }
  var IC = {
    bag: '<path fill="currentColor" d="M7.5 7.5V7a4.5 4.5 0 0 1 9 0v.5H20l-1 13.5H5L4 7.5h3.5Zm1.6 0h5.8V7a2.9 2.9 0 0 0-5.8 0v.5Zm-3.4 1.6.8 10.3h11l.8-10.3H5.7Z"/>',
    user: '<path fill="currentColor" d="M12 12.2a4.6 4.6 0 1 1 0-9.2 4.6 4.6 0 0 1 0 9.2Zm0-1.6a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM4 21c0-4.2 3.6-6.9 8-6.9s8 2.7 8 6.9h-1.6c0-3.1-2.8-5.3-6.4-5.3S5.6 17.9 5.6 21H4Z"/>',
    search: '<path fill="currentColor" d="M10.5 4a6.5 6.5 0 0 1 5.1 10.5l4.5 4.5-1.1 1.1-4.5-4.5A6.5 6.5 0 1 1 10.5 4Zm0 1.6a4.9 4.9 0 1 0 0 9.8 4.9 4.9 0 0 0 0-9.8Z"/>',
    burger: '<path fill="currentColor" d="M3 6.2h18v1.6H3zm0 5h18v1.6H3zm0 5h18v1.6H3z"/>',
    check: '<path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="m5 12.5 4.5 4.5L19 7.5"/>',
    ok: '<circle cx="12" cy="12" r="10" fill="currentColor"/><path fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m7.5 12.3 3 3 6-6.3"/>',
    warn: '<path fill="currentColor" d="M12 2.5 23 21.5H1L12 2.5Z"/><path fill="#fff" d="M11 9h2v6.2h-2zm0 7.8h2v2h-2z"/>',
    no: '<circle cx="12" cy="12" r="10" fill="currentColor"/><path fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" d="m8.2 8.2 7.6 7.6m0-7.6-7.6 7.6"/>'
  };
  var STOCK_TXT = {
    "in": [IC.ok, "En stock · expédié sous 24 h"],
    "low": [IC.warn, "Plus que 2 en stock · expédié sous 24 h"],
    "out": [IC.no, "Épuisé dans ce coloris · retour prévu le 15 janvier"]
  };

  var state = { ok: false, cart: 0, color: "vert", size: null, sim: "", expl: true };
  function colorOf(id) { return COLORS.filter(function (c) { return c.id === id; })[0]; }
  function cartLabel() { return state.cart + (state.cart > 1 ? " articles" : " article"); }
  function dotsHTML(d) {
    return d.map(function (pair) {
      var bg = pair.length > 1 ? "linear-gradient(135deg," + pair[0] + " 50%," + pair[1] + " 50%)" : pair[0];
      return '<span class="p-dot" style="background:' + bg + '"></span>';
    }).join("");
  }

  /* ---------- La boutique ---------- */
  function store(ok) {
    var h = "";
    var c = colorOf(state.color);
    // bandeau
    h += ok
      ? '<a class="p-skip" href="#p-main">Aller au contenu</a><div class="p-announce"><p>Soldes d’hiver : <strong>-30 %</strong> sur les articles marqués « Soldes » · Livraison offerte dès 150 €</p></div>'
      : '<div class="p-announce"><div>Soldes d’hiver : <strong>-30 %</strong> sur tous les prix affichés <span class="p-red">en rouge</span> · Livraison offerte dès 150 €</div></div>';
    // en-tête
    if (ok) {
      h += '<header class="p-head"><div class="p-head__in">' +
        '<button type="button" class="p-burger" data-burger aria-expanded="false" aria-controls="p-nav">' + svg(IC.burger) + '<span class="p-sr">Menu</span></button>' +
        '<a class="p-search" href="#p-best">' + svg(IC.search, 20) + "<span>Rechercher</span></a>" +
        '<a class="p-logo" href="#p-main">PRISME<span class="p-sr">, accueil</span></a>' +
        '<div class="p-icons"><a class="p-ico" href="#p-club">' + svg(IC.user) + '<span class="p-sr">Mon compte</span></a>' +
        '<button type="button" class="p-ico" data-cart-btn aria-label="Panier, ' + cartLabel() + '">' + svg(IC.bag) + '<span class="p-count" data-count aria-hidden="true">' + state.cart + "</span></button></div></div>" +
        '<nav class="p-nav" id="p-nav" aria-label="Menu principal"><ul>' + NAV.map(function (n) { return '<li><a href="#p-best">' + n + "</a></li>"; }).join("") + "</ul></nav></header>";
    } else {
      h += '<div class="p-head"><div class="p-head__in">' +
        '<div class="p-burger" data-burger>' + svg(IC.burger) + "</div>" +
        '<div class="p-search">' + svg(IC.search, 20) + "<span>Rechercher</span></div>" +
        '<div class="p-logo">PRISME</div>' +
        '<div class="p-icons"><div class="p-ico">' + svg(IC.user) + '</div><div class="p-ico">' + svg(IC.bag) + '<span class="p-count" data-count>' + state.cart + "</span></div></div></div>" +
        '<div class="p-nav"><div class="p-nav__row">' + NAV.map(function (n) { return '<a href="#p-best">' + n + "</a>"; }).join("") + "</div></div></div>";
    }
    h += ok ? '<main id="p-main" tabindex="-1">' : "<div>";

    // grande image d'accueil
    h += ok ? '<section class="p-hero" aria-labelledby="p-hero-t">' : '<div class="p-hero">';
    h += '<div class="p-hero__imgs"><img src="' + F("img/IMG_7731.jpg") + '"' + (ok ? ' alt="Femme en pull à larges rayures rose, bleu, vert et jaune"' : "") + '>' +
      '<img src="' + F("img/IMG_7748.jpg") + '"' + (ok ? ' alt="Femme en pull patchwork multicolore sous un arbre fruitier"' : "") + "></div>";
    h += '<div class="p-hero__card">' + (ok ? '<p class="p-kicker">Collection hiver 2026</p><h1 id="p-hero-t">L’hiver en couleurs</h1><p>Pulls en laine et cachemire, tricotés au Portugal en petites séries.</p>'
      : '<div class="p-kicker">Collection hiver 2026</div><div class="p-h1">L’hiver en couleurs</div><div class="p-p">Pulls en laine et cachemire, tricotés au Portugal en petites séries.</div>') +
      '<a class="p-btn" href="#p-produit">Découvrir le best-seller</a></div>';
    h += ok ? "</section>" : "</div>";

    // fiche produit
    h += ok ? '<section class="p-pdp" id="p-produit" aria-labelledby="p-pdp-t">' : '<div class="p-pdp" id="p-produit">';
    h += '<div class="p-pdp__media"><img data-main src="' + F(c.img) + '"' + (ok ? ' alt="' + esc(mainAlt(c)) + '"' : "") + ">" +
      (ok ? '<span class="p-badge p-badge--sale">Soldes -30 %</span>' : "") + "</div>";
    h += '<div class="p-pdp__info">';
    h += ok ? '<p class="p-kicker">Best-seller · 100 % laine mérinos</p><h2 class="p-pdp__name" id="p-pdp-t">' + PRODUCT.name + "</h2>"
            : '<div class="p-kicker">Best-seller · 100 % laine mérinos</div><div class="p-pdp__name">' + PRODUCT.name + "</div>";
    h += ok
      ? '<p class="p-price"><span class="p-sr">Prix soldé : </span>' + PRODUCT.price + ' <s><span class="p-sr">au lieu de </span>' + PRODUCT.old + '</s> <span class="p-tag">-30 %</span>' + pin("price") + "</p>"
      : '<div class="p-price"><span class="p-price--red">' + PRODUCT.price + "</span>" + pin("price") + "</div>";
    // coloris
    if (ok) {
      h += '<fieldset class="p-opt"><legend>Couleur : <strong data-color-name>' + c.name + "</strong></legend><div class=\"p-sws\">";
      COLORS.forEach(function (x) {
        var out = x.stock === "out";
        h += '<input class="p-radio" type="radio" name="p-color" id="p-c-' + x.id + '" value="' + x.id + '"' + (x.id === state.color ? " checked" : "") + ">" +
          '<label class="p-sw' + (out ? " is-out" : "") + '" for="p-c-' + x.id + '"><span class="p-sw__chip" style="--c:' + x.hex + '">' + svg(IC.check, 16) + "</span>" +
          x.name + (out ? ' <span class="p-sw__out">(épuisé)</span>' : "") + "</label>";
      });
      h += pin("colors") + "</div></fieldset>";
    } else {
      h += '<div class="p-opt"><div class="p-opt__lab">Couleur</div><div class="p-sws">';
      COLORS.forEach(function (x) {
        h += '<button type="button" class="p-swk' + (x.id === state.color ? " is-sel" : "") + '" data-color="' + x.id + '" style="--c:' + x.hex + '"></button>';
      });
      h += pin("colors") + "</div></div>";
    }
    // tailles
    if (ok) {
      h += '<fieldset class="p-opt" data-sizes><legend>Taille</legend><div class="p-szs">';
      SIZES.forEach(function (s) {
        h += '<input class="p-radio" type="radio" name="p-size" id="p-s-' + s.id + '" value="' + s.id + '"' + (s.ok ? "" : " disabled") + (state.size === s.id ? " checked" : "") + ">" +
          '<label class="p-sz' + (s.ok ? "" : " is-out") + '" for="p-s-' + s.id + '">' + s.id + (s.ok ? "" : '<span class="p-sz__out">épuisé</span>') + "</label>";
      });
      h += pin("sizes") + '</div><p class="p-guide"><a href="#p-produit">Guide des tailles</a></p></fieldset>';
    } else {
      h += '<div class="p-opt"><div class="p-opt__lab">Taille</div><div class="p-szs">';
      SIZES.forEach(function (s) {
        h += '<button type="button" class="p-szk ' + (s.ok ? "is-ok" : "is-ko") + (state.size === s.id ? " is-sel" : "") + '" data-size="' + s.id + '">' + s.id + "</button>";
      });
      h += pin("sizes") + "</div></div>";
    }
    // stock
    h += ok
      ? '<p class="p-stock p-stock--' + c.stock + '" data-stock>' + svg(STOCK_TXT[c.stock][0], 20) + "<span>" + STOCK_TXT[c.stock][1] + "</span>" + pin("stock") + "</p>"
      : '<div class="p-stockk" data-stock><span class="p-led p-led--' + c.stock + '"></span><span>Expédié sous 24 h</span>' + pin("stock") + "</div>";
    // bouton
    h += '<div class="p-addrow"><button type="button" class="p-btn p-btn--add" data-add>Ajouter au panier</button>' + pin("add") + "</div>";
    h += ok ? '<div class="p-msg" data-msg aria-live="polite"></div>' : "";
    // description avec liens
    var desc = "Maille torsadée épaisse, col montant côtelé, coupe droite. Taille normalement : en cas de doute, consultez notre " +
      '<a href="#p-produit">guide des tailles</a> ou <a href="#p-club">écrivez-nous</a>. Entretien : lavage à la main, à plat.';
    h += (ok ? '<p class="p-desc">' : '<div class="p-desc">') + desc + pin("links") + (ok ? "</p>" : "</div>");
    h += "</div>";
    h += ok ? "</section>" : "</div>";

    // best-sellers
    h += ok ? '<section class="p-best" id="p-best" aria-labelledby="p-best-t"><div class="p-sechead"><h2 id="p-best-t">Les best-sellers</h2>' + pin("cards") + '<a href="#p-best">Voir tous les pulls</a></div><ul class="p-grid">'
            : '<div class="p-best" id="p-best"><div class="p-sechead"><div class="p-h2">Les best-sellers</div>' + pin("cards") + '<a href="#p-best">Tout voir ›</a></div><div class="p-grid">';
    CARDS.forEach(function (p) {
      var badges = (p.badge ? '<span class="p-badge">' + p.badge + "</span>" : "") + (ok && p.old ? '<span class="p-badge p-badge--sale">Soldes</span>' : "");
      h += ok ? '<li class="p-card">' : '<div class="p-card">';
      h += '<div class="p-card__media"><img src="' + F(p.img) + '"' + (ok ? ' alt="' + esc(p.alt) + '"' : "") + ' loading="lazy">' + (badges ? '<div class="p-card__badges">' + badges + "</div>" : "") + "</div>";
      h += ok ? '<h3 class="p-card__name"><a href="#p-best">' + p.name + "</a></h3>" : '<div class="p-card__name"><a href="#p-best">' + p.name + "</a></div>";
      h += '<p class="p-card__sub">' + p.sub + "</p>";
      h += ok
        ? '<p class="p-card__colors"><span class="p-dots" aria-hidden="true">' + dotsHTML(p.dots) + "</span>" + p.dots.length + ' coloris<span class="p-sr"> : ' + p.names + "</span></p>"
        : '<div class="p-card__colors"><span class="p-dots">' + dotsHTML(p.dots) + "</span></div>";
      if (ok) h += '<p class="p-card__price">' + (p.old ? '<span class="p-sr">Prix soldé : </span>' + p.price + ' <s><span class="p-sr">au lieu de </span>' + p.old + "</s>" : p.price) + "</p>";
      else h += '<div class="p-card__price' + (p.old ? " p-price--red" : "") + '">' + p.price + "</div>";
      h += ok ? "</li>" : "</div>";
    });
    h += ok ? "</ul></section>" : "</div></div>";

    // édito couleurs
    h += ok ? '<section class="p-edito" aria-labelledby="p-edito-t">' : '<div class="p-edito">';
    h += '<img src="' + F("img/edito-couleurs_FINAL.jpg") + '"' + (ok ? ' alt="Bras tendu dans une manche tricotée aux couleurs dégradées : turquoise, jaune, rose et violet"' : "") + ' loading="lazy">';
    h += '<div class="p-edito__txt">' + (ok ? '<h2 id="p-edito-t">24 couleurs, teintes à la main</h2><p>' : '<div class="p-h2">24 couleurs, teintes à la main</div><div class="p-p">') +
      'Chaque saison, notre atelier de Porto compose sa palette fil par fil. Découvrez le <a href="#p-best">nuancier complet</a> et <a href="#p-best">l’histoire de nos teintures</a>.' +
      (ok ? "</p>" : "</div>") + "</div>";
    h += ok ? "</section>" : "</div>";

    // club (formulaire)
    var OPTS = '<option value="">Choisir</option><option>Vert sapin</option><option>Rouge brique</option><option>Bleu nuit</option><option>Moutarde</option><option>Rose poudré</option>';
    if (ok) {
      h += '<section class="p-club" id="p-club" aria-labelledby="p-club-t"><div class="p-club__head"><h2 id="p-club-t">Le Club Prisme</h2>' + pin("form") + "</div>" +
        "<p>-10 % sur votre première commande et nos nouvelles couleurs en avant-première.</p>" +
        '<form class="p-form" data-club novalidate><p class="p-form__req">Les champs marqués « obligatoire » doivent être remplis.</p>' +
        '<div class="p-field"><label for="p-prenom">Prénom <span>(obligatoire)</span></label><input id="p-prenom" autocomplete="given-name" required aria-describedby="p-prenom-err"><p class="p-err" id="p-prenom-err"></p></div>' +
        '<div class="p-field"><label for="p-email">Adresse e-mail <span>(obligatoire)</span></label><input id="p-email" type="email" autocomplete="email" required aria-describedby="p-email-err"><p class="p-err" id="p-email-err"></p></div>' +
        '<div class="p-field p-field--wide"><label for="p-coul">Couleur préférée <span>(facultatif)</span></label><select id="p-coul">' + OPTS + "</select></div>" +
        '<button type="submit" class="p-btn">Rejoindre le club</button></form><p class="p-ok" data-club-ok></p></section>';
    } else {
      h += '<div class="p-club" id="p-club"><div class="p-club__head"><div class="p-h2">Le Club Prisme</div>' + pin("form") + "</div>" +
        '<div class="p-p">-10 % sur votre première commande et nos nouvelles couleurs en avant-première.</div>' +
        '<div class="p-form"><div class="p-form__req">Les champs en <span class="p-red">rouge</span> sont obligatoires.</div>' +
        '<div class="p-field"><div class="p-lab is-req">Prénom</div><input data-k="prenom"></div>' +
        '<div class="p-field"><div class="p-lab is-req">Adresse e-mail</div><input type="email" data-k="email"></div>' +
        '<div class="p-field p-field--wide"><div class="p-lab">Couleur préférée</div><select>' + OPTS + "</select></div>" +
        '<button type="button" class="p-btn" data-club-ko>OK</button></div></div>';
    }

    h += ok ? "</main>" : "</div>";
    // pied de page
    var COLS = [["Boutique", ["Nouveautés", "Pulls", "Cardigans", "Accessoires"]], ["Prisme", ["Notre atelier", "Nos couleurs", "Le Club"]], ["Aide", ["Livraison et retours", "Guide des tailles", "Accessibilité"]]];
    h += ok ? '<footer class="p-foot"><div class="p-foot__cols">' : '<div class="p-foot"><div class="p-foot__cols">';
    h += '<div class="p-foot__brand"><span class="p-logo p-logo--foot">PRISME</span><span>Maille colorée, tricotée au Portugal.</span></div>';
    COLS.forEach(function (col) {
      h += ok ? "<div><h2>" + col[0] + "</h2><ul>" + col[1].map(function (l) { return '<li><a href="#p-best">' + l + "</a></li>"; }).join("") + "</ul></div>"
              : '<div><div class="p-foot__h">' + col[0] + "</div>" + col[1].map(function (l) { return '<a href="#p-best">' + l + "</a>"; }).join("") + "</div>";
    });
    h += '</div><p class="p-foot__legal">© 2026 Prisme. Marque fictive : boutique de démonstration créée par Norma Access.</p>' + (ok ? "</footer>" : "</div>");
    h += ok ? '<div class="p-sr" role="status" data-live></div><div class="p-toast" data-toast aria-hidden="true"></div>' : "";
    return h;
  }
  function mainAlt(c) { return PRODUCT.name.replace("Pull Torsadé", "Pull torsadé") + " " + c.name.toLowerCase() + ", plié à plat sur un drap blanc"; }

  /* ---------- Coquille de la démo ---------- */
  // Matrices de Machado et al. (2009), sévérité maximale, appliquées en RVB linéaire.
  var MATRICES = {
    protan: "0.152286 1.052583 -0.204868 0 0  0.114503 0.786281 0.099216 0 0  -0.003882 -0.048116 1.051998 0 0  0 0 0 1 0",
    deutan: "0.367322 0.860646 -0.227968 0 0  0.280085 0.672501 0.047413 0 0  -0.011820 0.042940 0.968881 0 0  0 0 0 1 0",
    tritan: "1.255528 -0.076749 -0.178779 0 0  -0.078411 0.930809 0.147602 0 0  0.004733 0.691367 0.303900 0 0  0 0 0 1 0",
    achro: "0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
  };
  var SIM_TXT = {
    protan: "Protanopie : le rouge n’est pas perçu. Le rouge paraît sombre, et rouge, orange et vert se confondent.",
    deutan: "Deutéranopie : le vert n’est pas perçu. Rouge et vert se confondent. C’est la famille de daltonisme la plus fréquente.",
    tritan: "Tritanopie : le bleu n’est pas perçu. Bleu et vert, jaune et rose se confondent. C’est une forme rare.",
    achro: "Achromatopsie : aucune couleur, seulement des gris. C’est très rare, mais ça montre tout ce qui repose sur la couleur seule."
  };
  var filters = Object.keys(MATRICES).map(function (k) {
    return '<filter id="pd-' + k + '" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="' + MATRICES[k] + '"/></filter>';
  }).join("");

  root.className = "pd";
  root.innerHTML =
    '<svg class="pd-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' + filters + "</defs></svg>" +
    '<div class="pd-bar" role="region" aria-label="Commandes de la démonstration"><div class="pd-bar__in">' +
      '<p class="pd-brand"><strong>Norma Access</strong><span>Démo · daltonisme</span></p>' +
      '<div class="pd-seg" role="group" aria-label="Version du site">' +
        '<button type="button" data-ver="ko" aria-pressed="true">Inaccessible</button>' +
        '<button type="button" data-ver="ok" aria-pressed="false">Accessible</button></div>' +
      '<div class="pd-tools">' +
        '<label class="pd-sim"><span>Simuler</span><select data-sim>' +
          '<option value="">Vision normale</option><option value="protan">Protanopie (rouge)</option><option value="deutan">Deutéranopie (vert)</option>' +
          '<option value="tritan">Tritanopie (bleu)</option><option value="achro">Achromatopsie (aucune couleur)</option></select></label>' +
        '<button type="button" data-expl aria-pressed="true">Explications</button></div>' +
    "</div></div>" +
    '<div class="pd-stage"><div class="p" data-store></div></div>' +
    '<div class="pd-note" data-note role="status" aria-live="polite" hidden><p class="pd-note__tag" data-note-tag></p><p class="pd-note__txt" data-note-txt></p><button type="button" class="pd-note__x" data-note-x aria-label="Fermer l’explication">×</button></div>';

  var stEl = root.querySelector("[data-store]");
  var bar = root.querySelector(".pd-bar");
  var note = root.querySelector("[data-note]");

  var noteTimer;
  function explain(kind, txt, force) {
    if (!state.expl && !force) return;
    note.className = "pd-note pd-note--" + kind;
    note.querySelector("[data-note-tag]").textContent = kind === "bad" ? "Ce que vit une personne daltonienne" : kind === "sim" ? "Simulation" : "Version accessible";
    note.querySelector("[data-note-txt]").textContent = fr(txt);
    note.hidden = false;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(function () { note.hidden = true; }, 12000);
  }
  note.querySelector("[data-note-x]").addEventListener("click", function () { note.hidden = true; });

  function setTop() { stEl.style.setProperty("--pd-top", bar.offsetHeight + "px"); }
  function render() {
    stEl.className = "p " + (state.ok ? "p--ok" : "p--ko") + (state.expl ? " has-pins" : "");
    stEl.innerHTML = fr(store(state.ok));
    setTop();
    root.querySelectorAll("[data-ver]").forEach(function (b) { b.setAttribute("aria-pressed", String((b.getAttribute("data-ver") === "ok") === state.ok)); });
  }

  /* ---------- Fiche produit ---------- */
  function syncPdp() {
    var c = colorOf(state.color);
    var img = stEl.querySelector("[data-main]");
    img.src = F(c.img);
    if (state.ok) img.alt = mainAlt(c);
    var st = stEl.querySelector("[data-stock]");
    if (state.ok) {
      stEl.querySelector("[data-color-name]").textContent = c.name;
      st.className = "p-stock p-stock--" + c.stock;
      st.querySelector("svg").outerHTML = svg(STOCK_TXT[c.stock][0], 20);
      st.querySelector("span").textContent = fr(STOCK_TXT[c.stock][1]);
      msg("");
    } else {
      stEl.querySelectorAll("[data-color]").forEach(function (b) { b.classList.toggle("is-sel", b.getAttribute("data-color") === state.color); });
      stEl.querySelectorAll("[data-size]").forEach(function (b) { b.classList.toggle("is-sel", b.getAttribute("data-size") === state.size); b.classList.remove("is-err"); });
      st.querySelector(".p-led").className = "p-led p-led--" + c.stock;
    }
  }
  function msg(text, kind) {
    var m = stEl.querySelector("[data-msg]");
    if (!m) return;
    m.className = "p-msg" + (kind ? " p-msg--" + kind : "");
    m.innerHTML = text ? svg(kind === "err" ? IC.warn : IC.ok, 20) + "<span>" + fr(esc(text)) + "</span>" : "";
  }
  var flashTimer, toastTimer;
  function flash(btn, cls) {
    btn.classList.remove("is-good", "is-bad");
    void btn.offsetWidth;
    btn.classList.add(cls);
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { btn.classList.remove(cls); }, 1800);
  }
  function addToCart(btn) {
    var c = colorOf(state.color);
    var sz = SIZES.filter(function (s) { return s.id === state.size; })[0];
    if (state.ok) {
      if (c.stock === "out") {
        msg("Le coloris " + c.name + " est épuisé. Retour prévu le 15 janvier : choisissez un autre coloris.", "err");
        explain("good", "Le message dit clairement que le coloris est épuisé, et quand il revient. Pas besoin de voir une couleur.");
        return;
      }
      if (!sz) {
        msg("Choisissez une taille avant d’ajouter au panier.", "err");
        var first = stEl.querySelector('input[name="p-size"]:not([disabled])');
        if (first) first.focus();
        explain("good", "Taille oubliée : un message écrit le dit, et le curseur est placé sur les tailles.");
        return;
      }
      state.cart += 1;
      updateCount();
      var cb = stEl.querySelector("[data-cart-btn]"); if (cb) cb.setAttribute("aria-label", "Panier, " + cartLabel());
      var text = "Ajouté au panier : " + PRODUCT.name + ", " + c.name + ", taille " + sz.id + ".";
      msg(text, "ok");
      btn.textContent = "Ajouté au panier ✓";
      clearTimeout(flashTimer);
      flashTimer = setTimeout(function () { btn.textContent = "Ajouter au panier"; }, 2600);
      var live = stEl.querySelector("[data-live]"); live.textContent = ""; setTimeout(function () { live.textContent = fr(text + " Panier : " + cartLabel() + "."); }, 50);
      var t = stEl.querySelector("[data-toast]"); t.textContent = "✓ " + fr(text); t.classList.add("is-on");
      clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 3200);
      explain("good", PINS.add.good);
      return;
    }
    // version inaccessible : tout passe par la couleur
    if (c.stock === "out" || (sz && !sz.ok)) {
      flash(btn, "is-bad");
      explain("bad", "Le bouton devient rouge : " + (c.stock === "out" ? "ce coloris est épuisé" : "cette taille est épuisée") + ". Mais rien n’est écrit. Une personne daltonienne ne voit pas de changement clair et ne comprend pas pourquoi l’article n’est pas ajouté.");
      return;
    }
    if (!sz) {
      stEl.querySelectorAll("[data-size]").forEach(function (b) { b.classList.add("is-err"); });
      explain("bad", "Taille oubliée : les cadres des tailles deviennent rouges, c’est tout. Pour une personne daltonienne, ils étaient déjà verts ou rouges… rien ne change vraiment.");
      return;
    }
    state.cart += 1;
    updateCount();
    flash(btn, "is-good");
    explain("bad", "Ajout réussi ? Le bouton devient vert une seconde, et un petit chiffre change. Aucun message écrit : une personne daltonienne ne sait pas si ça a marché (WCAG 1.4.1).");
  }
  function updateCount() { stEl.querySelectorAll("[data-count]").forEach(function (n) { n.textContent = state.cart; }); }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

  /* ---------- Événements de la boutique ---------- */
  stEl.addEventListener("click", function (e) {
    var t = e.target;
    var p = t.closest("[data-pin]");
    if (p) { var id = p.getAttribute("data-pin"); explain(state.ok ? "good" : "bad", state.ok ? PINS[id].good : PINS[id].bad, true); return; }
    var add = t.closest("[data-add]");
    if (add) { addToCart(add); return; }
    var sw = t.closest("[data-color]");
    if (sw) {
      state.color = sw.getAttribute("data-color"); syncPdp();
      if (state.sim === "protan" || state.sim === "deutan" || state.sim === "achro") explain("bad", "Vert sapin ou rouge brique ? Avec cette vision, les deux pastilles se ressemblent, et aucun nom n’aide à choisir.");
      return;
    }
    var sz = t.closest("[data-size]");
    if (sz) { state.size = sz.getAttribute("data-size"); syncPdp(); return; }
    var bg = t.closest("[data-burger]");
    if (bg) {
      var nav = stEl.querySelector(".p-nav"), open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      if (state.ok) bg.setAttribute("aria-expanded", String(open));
      return;
    }
    if (t.closest("[data-club-ko]")) { clubKo(); return; }
    var a = t.closest('a[href^="#"]');
    if (a) {
      e.preventDefault();
      var hid = a.getAttribute("href").slice(1), d = hid && stEl.querySelector("#" + hid);
      if (d) { d.scrollIntoView({ block: "start" }); if (hid === "p-main") d.focus({ preventScroll: true }); }
    }
  });
  stEl.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "p-color") { state.color = t.value; syncPdp(); }
    else if (t.name === "p-size") { state.size = t.value; msg(""); }
  });
  function clubKo() {
    var good = true;
    stEl.querySelectorAll(".p-form [data-k]").forEach(function (inp) {
      var v = inp.value.trim(), bad = !v || (inp.getAttribute("data-k") === "email" && !validEmail(v));
      inp.classList.toggle("is-bad", bad); inp.classList.remove("is-good");
      if (bad) good = false;
    });
    var btn = stEl.querySelector("[data-club-ko]");
    if (good) {
      stEl.querySelectorAll(".p-form [data-k]").forEach(function (inp) { inp.classList.add("is-good"); });
      flash(btn, "is-good");
      explain("bad", "Inscription réussie ? Seules les bordures deviennent vertes. Rien n’est écrit : impossible de savoir si le formulaire est parti (RGAA 11.10).");
    } else {
      explain("bad", "Erreur : les champs à corriger ont juste une bordure rouge. Sans voir le rouge, on ne sait pas quoi corriger, ni même qu’il y a une erreur (RGAA 11.10).");
    }
  }
  stEl.addEventListener("submit", function (e) {
    var f = e.target; e.preventDefault();
    var okEl = stEl.querySelector("[data-club-ok]");
    var fields = [
      { el: f.querySelector("#p-prenom"), err: "Saisissez votre prénom.", test: function (v) { return !!v; } },
      { el: f.querySelector("#p-email"), err: null, test: validEmail }
    ];
    var firstBad = null;
    fields.forEach(function (x) {
      var v = x.el.value.trim(), ok = x.test(v);
      var errEl = stEl.querySelector("#" + x.el.id + "-err");
      if (ok) { x.el.removeAttribute("aria-invalid"); errEl.innerHTML = ""; }
      else {
        x.el.setAttribute("aria-invalid", "true");
        var t = x.err || (v ? "Cette adresse e-mail n’est pas valide. Exemple : prenom@domaine.fr" : "Saisissez votre adresse e-mail.");
        errEl.innerHTML = svg(IC.warn, 18) + "<span>" + fr(t) + "</span>";
        if (!firstBad) firstBad = x.el;
      }
    });
    if (firstBad) {
      okEl.textContent = ""; okEl.removeAttribute("role"); firstBad.focus();
      explain("good", "Chaque erreur a son message écrit, avec une icône, juste sous le champ. Le curseur va sur le premier champ à corriger.");
      return;
    }
    okEl.setAttribute("role", "status");
    okEl.innerHTML = svg(IC.ok, 20) + "<span>" + fr("Bienvenue au Club ! Votre code -10 % arrive par e-mail.") + "</span>";
    f.reset();
    explain("good", "La réussite est écrite : « Bienvenue au Club ! ». Elle est aussi annoncée aux lecteurs d’écran.");
  });

  /* ---------- Barre de la démo ---------- */
  var simSeen = false;
  function applySim() {
    var v = state.sim;
    document.documentElement.style.filter = v ? "url(#pd-" + v + ")" : "";
    if (v) explain("sim", (simSeen ? "" : "Environ 8 % des hommes et 0,5 % des femmes voient mal certaines couleurs. ") + SIM_TXT[v], true);
    else note.hidden = true;
    if (v) simSeen = true;
  }
  bar.addEventListener("click", function (e) {
    var v = e.target.closest("[data-ver]");
    if (v) {
      var ok = v.getAttribute("data-ver") === "ok";
      if (ok !== state.ok) { state.ok = ok; if (ok && SIZES.filter(function (s) { return s.id === state.size && !s.ok; }).length) state.size = null; note.hidden = true; render(); }
      return;
    }
    var x = e.target.closest("[data-expl]");
    if (x) {
      state.expl = !state.expl; x.setAttribute("aria-pressed", String(state.expl));
      stEl.classList.toggle("has-pins", state.expl);
      if (!state.expl) note.hidden = true;
    }
  });
  bar.querySelector("[data-sim]").addEventListener("change", function (e) { state.sim = e.target.value; applySim(); });

  window.addEventListener("resize", setTop);
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { root.classList.add("is-ready"); setTop(); });
  else root.classList.add("is-ready");
})();
