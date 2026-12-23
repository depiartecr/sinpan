// GENERADO por scripts/build-edge.js a partir de public/js/classify.js. No editar aquí.

const __deps = {};
const require = (p) => __deps[p];
const module = { exports: {} };
const process = { env: new Proxy({}, { get: (_, k) => Deno.env.get(String(k)) || '' }) };
/* Sinpan — clasificador de etiquetas dietéticas.
   Lo usan igual el servidor (datos reales de Google) y el navegador (datos de prueba).
   Regla central: nunca inventar. Cada etiqueta sale de texto real (reseñas, sitio, nombre, tipo)
   y lleva su fuente y su nivel de certeza. Sin evidencia => "sin confirmar". */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SinpanClassify = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var GF = '(?:sin\\s+gluten|libre\\s+de\\s+gluten|gluten[\\s-]?free|sin\\s+tacc)';
  var RX = {
    gfAny: GF + '|gluten[\\s-]?friendly|gluten[\\s-]?sensitive|cel[ií]ac(?:[oa]s?)?|coeliacs?|\\bGF\\s+(?:options?|menu|pizza|pasta|bread|buns?|friendly)',
    gfMenu: new RegExp('(?:men[uú]|carta|secci[oó]n|apartado)\\s+(?:aparte\\s+|especial\\s+|separad[oa]\\s+|completo\\s+)?(?:' + GF + '|para\\s+cel[ií]acos)|(?:' + GF + '|\\bGF|celiac)\\s+(?:menu|section)', 'i'),
    gfDedicated: new RegExp('100\\s?%\\s*(?:' + GF + '|GF\\b)|dedicated\\s+gluten[\\s-]?free|(?:entirely|completely|fully|totally)\\s+gluten[\\s-]?free|everything\\s+(?:is|here\\s+is)\\s+gluten[\\s-]?free|todo\\s+(?:el\\s+men[uú]\\s+|aqu[ií]\\s+)?(?:es|est[aá])\\s+(?:libre\\s+de|sin)\\s+gluten|(?:cocina|panader[ií]a|obrador)\\s+(?:100\\s?%\\s*)?(?:libre\\s+de|sin)\\s+gluten|gluten[\\s-]?free\\s+(?:kitchen|bakery|facility)|(?:totalmente|completamente)\\s+(?:libre\\s+de|sin)\\s+gluten', 'i'),
    gfNeg: /(?:\bno\s+(?:hay|tienen|tiene|ofrecen|cuentan|manejan|vi|encontr[eé])|\b(?:don'?t|doesn'?t|didn'?t|do\s+not|does\s+not)\s+(?:have|offer)|\bnot\s+(?:any|a\s+single|many|much)|\bning[uú]n[ao]?|\bnada\b|\bnothing\b|\bwithout\s+any|\bfaltan?\b|\bojal[aá]|\bwish\b|\bsin\s+opciones)[^.!?\n]{0,35}$/i,

    gfNegNear: /(?:\bnot|\bisn'?t|\baren'?t|\bwasn'?t|\bno\s+es|\bno\s+son|\bno\s+era|\bnada)\s+(?:very\s+|really\s+|exactly\s+|muy\s+|precisamente\s+)?$/i,

    kAny: '\\b(?:kosher|kasher|casher|kashrut)\\b',
    kCert: /(?:kosher|kasher|casher)\s+(?:certified|certificad[oa]|supervis\w+)|certifica(?:do|da|ci[oó]n)\s+(?:de\s+)?(?:kosher|kasher|casher)|certified\s+kosher|bajo\s+supervisi[oó]n\s+(?:rab[ií]nica|de)|rabbinical\s+supervision|under\s+(?:the\s+)?supervision\s+of|\bhechsher\b|\bhashgach[ao]h?\b|\bmashgiach\b|\bglatt\b|strictly\s+kosher|estrictamente\s+kosher|\bkosher\s+parve\b|cholov\s+yisroel|pas\s+yisroel/i,
    kBody: /(?:certificad[oa]\s+por|certified\s+by|supervisi[oó]n\s+(?:rab[ií]nica\s+)?del?|supervision\s+of)\s+((?:el\s+|la\s+|the\s+)?[A-ZÁÉÍÓÚÑ][\wÁÉÍÓÚÑáéíóúñ.'-]*(?:\s+(?:de\s+|del\s+|of\s+)?[A-ZÁÉÍÓÚÑ(][\wÁÉÍÓÚÑáéíóúñ.'()-]*){0,5})/,
    kNeg: /(?:\bno\s+(?:es|son|est[aá]|tiene|tienen)\b|\bnot\b|isn'?t|aren'?t|\bsin\s+certificaci[oó]n)[^.!?\n]{0,22}$/i,

    pork: '\\b(?:cerdo|chancho|puerco|tocino|tocineta|bacon|jam[oó]n|pork|ham|prosciutto|chicharr[oó]n(?:es)?|lech[oó]n|carnitas|panceta|pancetta|chorizo|salami|pepperoni|longaniza|morcilla)\\b',
    shell: '\\b(?:camar[oó]n(?:es)?|shrimps?|prawns?|langost(?:a|ino)s?|lobster|cangrejo|crab|mariscos?|seafood|shellfish|pulpo|octopus|calamar(?:es)?|squid|calamari|mejill[oó]n(?:es)?|mussels?|ostras?|oysters?|almejas?|clams?|scallops?|vieiras?|jaiba|gambas?)\\b',
    avoidNeg: /(?:\bsin|\bno|\bnada\s+de|\bni|\bfree\s+of|\bwithout|\bcero|\bnunca)\s+(?:[\wáéíóúñ]+\s+){0,2}$/i,

    veg: /(?:100\s?%\s*)?(?:vegan[oa]?|vegetarian[oa]?|plant[\s-]based|a\s+base\s+de\s+plantas)/i,
    vegSite: /100\s?%\s*(?:vegan[oa]?|vegetarian[oa]?|plant[\s-]based)|(?:restaurante|cocina|comida)\s+(?:100\s?%\s*)?(?:vegan[oa]|vegetarian[oa])|(?:vegan|vegetarian)\s+(?:restaurant|kitchen|cafe)/i,
    food: /\b(?:pollo|chicken|pescado|fish|salm[oó]n|at[uú]n|tuna|ensaladas?|salads?|pasta|pizza|arroz|rice|beef|cordero|lamb|sopas?|soups?|postres?|desserts?|hummus|falafel|tacos?|bowls?|s[aá]ndwich(?:es)?|risotto|tostadas?)\b/gi
  };

  var LABELS = {
    gluten: { dedicated: '100% sin gluten', menu: 'Menú sin gluten', options: 'Opciones sin gluten', none: 'Sin evidencia de opciones sin gluten' },
    kosher: { certified: 'Kosher certificado', apto: 'Apto sin cerdo ni mariscos', pocas: 'Pocas opciones', unknown: 'Kosher: sin confirmar' },
    certainty: { alta: 'Certeza alta', media: 'Certeza media', baja: 'Certeza baja' }
  };

  function fold(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’`.]/g, ''); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function list(a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : a[0]; }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  function snip(text, idx, len) {
    var start = Math.max(0, idx - 80), end = Math.min(text.length, idx + len + 90);
    while (start > 0 && /\S/.test(text[start - 1])) start--;
    while (end < text.length && /\S/.test(text[end])) end++;
    var s = text.slice(start, end).replace(/\s+/g, ' ').trim();
    return (start > 0 ? '… ' : '') + s + (end < text.length ? ' …' : '');
  }

  /* ---------- Gluten ---------- */
  function gfNegated(text, idx) { var pre = text.slice(Math.max(0, idx - 50), idx); return RX.gfNeg.test(pre) || RX.gfNegNear.test(pre); }
  function scanGluten(text) {
    if (!text) return { level: 0, neg: 0 };
    var re = new RegExp(RX.gfAny, 'gi'), m, pos = null, neg = 0;
    while ((m = re.exec(text))) {
      if (gfNegated(text, m.index)) neg++;
      else if (!pos) pos = { i: m.index, l: m[0].length };
    }
    if (!pos) return { level: 0, neg: neg };
    var level = 1, mm = RX.gfMenu.exec(text), md = RX.gfDedicated.exec(text);
    if (mm && !gfNegated(text, mm.index)) { level = 2; pos = { i: mm.index, l: mm[0].length }; }
    if (md && !gfNegated(text, md.index)) { level = 3; pos = { i: md.index, l: md[0].length }; }
    return { level: level, neg: neg, snippet: snip(text, pos.i, pos.l) };
  }

  function analyzeGluten(p, cfg) {
    var reviews = p.reviews || [], rs = [], n = [0, 0, 0, 0], negReviews = 0;
    reviews.forEach(function (r) {
      var s = scanGluten(r.text);
      if (!s.level && r.original && r.original !== r.text) { var s2 = scanGluten(r.original); if (s2.level) s = s2; else s.neg += s2.neg; }
      if (s.level) { for (var k = 1; k <= s.level; k++) n[k]++; rs.push({ level: s.level, from: 'Reseña de ' + (r.author || 'un cliente'), text: s.snippet }); }
      else if (s.neg) negReviews++;
    });
    var site = scanGluten(p.siteText), name = scanGluten(p.name), sum = scanGluten(p.summary);
    var docLevel = Math.max(site.level, sum.level, name.level ? 3 : 0);
    var positives = n[1] + (site.level ? 1 : 0) + (name.level ? 1 : 0) + (sum.level ? 1 : 0);

    var lv = 0;
    if (docLevel === 3 || n[3] >= 2) lv = 3;
    else if (docLevel === 2 || n[2] >= 1) lv = 2;
    else if (positives > 0) lv = 1;
    if (lv && !site.level && !name.level && !sum.level && negReviews > n[1]) lv = 0;

    var key = ['none', 'options', 'menu', 'dedicated'][lv];
    var out = { level: key, label: LABELS.gluten[key], certainty: null, source: '', note: '', snippets: [] };
    var manual = !lv && cfg && (cfg.manualGlutenOptions || []).some(function (w) { return fold(p.name).indexOf(fold(w)) >= 0; });
    if (manual) {
      out.level = 'options'; out.label = LABELS.gluten.options; out.certainty = 'media';
      out.source = 'agregado a mano por quien configuró la app';
      out.note = 'Ni las reseñas ni su sitio lo mencionan; pregunte por las opciones al llegar.';
      return out;
    }
    if (!lv) {
      out.source = negReviews ? plural(negReviews, 'reseña dice', 'reseñas dicen') + ' que no hay opciones' : 'ninguna reseña ni el sitio lo mencionan';
      return out;
    }
    var parts = [], docs = 0, nr = n[lv] || 0;
    if (site.level >= lv) { parts.push('el sitio del restaurante'); docs++; }
    if (name.level && lv === 3) { parts.push('el nombre del lugar'); docs++; }
    if (sum.level >= lv) { parts.push('la descripción en Google'); docs++; }
    if (nr) parts.push(plural(nr, 'reseña', 'reseñas'));
    if (!parts.length) { nr = n[1]; parts.push(plural(nr, 'reseña', 'reseñas')); }
    out.source = 'según ' + list(parts);
    out.certainty = (docs && nr) || nr >= 3 ? 'alta' : (docs || nr === 2 ? 'media' : 'baja');
    if (lv < 3 && n[3] === 1) out.note = 'Una reseña dice que todo es sin gluten; no está confirmado.';
    if (negReviews) out.note = (out.note ? out.note + ' ' : '') + plural(negReviews, 'reseña dice', 'reseñas dicen') + ' lo contrario.';

    if (site.level) out.snippets.push({ from: 'Sitio del restaurante', text: site.snippet });
    if (sum.level) out.snippets.push({ from: 'Descripción en Google', text: sum.snippet });
    rs.sort(function (a, b) { return b.level - a.level; }).forEach(function (r) { out.snippets.push({ from: r.from, text: r.text }); });
    out.snippets = out.snippets.slice(0, 4);
    return out;
  }

  /* ---------- Kosher, cerdo y mariscos ---------- */
  function scanAvoid(text) {
    var res = { pork: [], shell: [], noPork: false, noShell: false };
    if (!text) return res;
    [['pork', 'noPork'], ['shell', 'noShell']].forEach(function (pair) {
      var re = new RegExp(RX[pair[0]], 'gi'), m;
      while ((m = re.exec(text))) {
        if (RX.avoidNeg.test(text.slice(Math.max(0, m.index - 30), m.index))) res[pair[1]] = true;
        else res[pair[0]].push(m[0].toLowerCase());
      }
      res[pair[0]] = uniq(res[pair[0]]);
    });
    return res;
  }

  function scanKosher(text) {
    var res = { any: false, cert: false, neg: false, body: '', snippet: '' };
    if (!text) return res;
    var re = new RegExp(RX.kAny, 'gi'), m, first = null;
    while ((m = re.exec(text))) {
      if (RX.kNeg.test(text.slice(Math.max(0, m.index - 30), m.index))) res.neg = true;
      else if (!first) first = m;
    }
    var c = RX.kCert.exec(text);
    if (c && !RX.kNeg.test(text.slice(Math.max(0, c.index - 30), c.index)) && !/\bno\s+(?:est[aá]\s+)?$/i.test(text.slice(Math.max(0, c.index - 12), c.index))) {
      res.cert = true; res.any = true; res.snippet = snip(text, c.index, c[0].length);
      var b = RX.kBody.exec(text); if (b) res.body = b[1].split(/[.;]\s/)[0].replace(/[.,;]+$/, '').trim();
    } else if (first) { res.any = true; res.snippet = snip(text, first.index, first[0].length); }
    return res;
  }

  function analyzeKosher(p, cfg) {
    var reviews = p.reviews || [], types = p.types || [];
    var nAny = 0, nCert = 0, kNeg = 0, nAvoid = 0, body = '', terms = [], kSnips = [], noPork = false, noShell = false;
    reviews.forEach(function (r) {
      var text = (r.text || '') + (r.original && r.original !== r.text ? '\n' + r.original : '');
      var k = scanKosher(text), a = scanAvoid(text);
      if (k.any) { nAny++; if (k.cert) nCert++; if (k.body && !body) body = k.body; kSnips.push({ from: 'Reseña de ' + (r.author || 'un cliente'), text: k.snippet }); }
      else if (k.neg) kNeg++;
      if (a.pork.length || a.shell.length) { nAvoid++; terms = terms.concat(a.pork, a.shell); }
      noPork = noPork || a.noPork; noShell = noShell || a.noShell;
    });
    var siteK = scanKosher(p.siteText), sumK = scanKosher(p.summary), nameK = scanKosher(p.name);
    var siteA = scanAvoid(p.siteText), siteTerms = uniq(siteA.pork.concat(siteA.shell));
    noPork = noPork || siteA.noPork; noShell = noShell || siteA.noShell;
    if (siteK.body) body = siteK.body;
    terms = uniq(terms.concat(siteTerms));
    var foodWords = uniq(((p.siteText || '').match(RX.food) || []).map(function (w) { return w.toLowerCase(); })).length;
    var siteRich = foodWords >= 5;

    var out = { level: 'unknown', label: LABELS.kosher.unknown, certainty: null, source: '', note: '', body: '', snippets: [], avoid: terms.slice(0, 8) };
    function set(level, certainty, source, note) { out.level = level; out.label = LABELS.kosher[level]; out.certainty = certainty; out.source = source; out.note = note || ''; }
    if (siteK.any) out.snippets.push({ from: 'Sitio del restaurante', text: siteK.snippet });
    if (sumK.any) out.snippets.push({ from: 'Descripción en Google', text: sumK.snippet });
    out.snippets = out.snippets.concat(kSnips).slice(0, 4);

    var docCert = siteK.cert || sumK.cert;
    var docAny = siteK.any || sumK.any || nameK.any;
    if (docCert || nCert >= 2 || (nameK.any && nCert >= 1)) {
      var src = [];
      if (siteK.cert) src.push('el sitio del restaurante');
      if (sumK.cert) src.push('la descripción en Google');
      if (nCert) src.push(plural(nCert, 'reseña', 'reseñas'));
      set('certified', (docCert && nCert) || nCert >= 3 ? 'alta' : 'media', 'según ' + list(src),
        body ? 'Supervisión: ' + body + '.' : 'No se indica quién supervisa; pregunte por el certificado.');
      out.body = body;
    } else if ((docAny || nAny) && !kNeg) {
      var s2 = [];
      if (siteK.any) s2.push('el sitio del restaurante');
      if (nameK.any) s2.push('el nombre del lugar');
      if (sumK.any) s2.push('la descripción en Google');
      if (nAny) s2.push(plural(nAny, 'reseña', 'reseñas'));
      set('apto', docAny || nAny >= 2 ? 'media' : 'baja', 'según ' + list(s2), 'Se menciona como kosher, pero la certificación no está confirmada.');
    } else if (types.indexOf('vegetarian_restaurant') >= 0 || types.indexOf('vegan_restaurant') >= 0) {
      set('apto', 'alta', 'Google lo clasifica como restaurante ' + (types.indexOf('vegan_restaurant') >= 0 ? 'vegano' : 'vegetariano'), 'Sin carnes ni mariscos en la carta.');
    } else if (RX.veg.test(p.name || '') || RX.vegSite.test(p.summary || '') || RX.vegSite.test(p.siteText || '')) {
      set('apto', 'media', 'se presenta como restaurante vegetariano o vegano', 'Sin carnes ni mariscos en la carta.');
    } else if (noPork && noShell) {
      set('apto', 'media', 'el sitio o las reseñas dicen que no usan cerdo ni mariscos');
    } else if ((cfg.fewOptionsTypes || []).some(function (t) { return types.indexOf(t) >= 0; })
      || (reviews.length >= 3 && nAvoid / reviews.length >= 0.6) || siteTerms.length >= 7) {
      var s3 = [];
      if (nAvoid) s3.push(plural(nAvoid, 'reseña', 'reseñas'));
      if (siteTerms.length >= 7) s3.push('el menú de su sitio');
      if (!s3.length) s3.push('el tipo de restaurante');
      set('pocas', nAvoid >= 3 || siteTerms.length >= 7 ? 'media' : 'baja', 'según ' + list(s3), 'La carta gira alrededor de cerdo o mariscos.');
    } else if (siteRich && siteTerms.length <= 2) {
      set('apto', siteTerms.length ? 'baja' : 'media', 'según el menú en el sitio del restaurante',
        siteTerms.length ? 'En su carta también aparece: ' + siteTerms.join(', ') + '.' : 'No se encontraron platos con cerdo ni mariscos.');
    } else {
      out.source = nAvoid ? plural(nAvoid, 'reseña menciona', 'reseñas mencionan') + ' cerdo o mariscos' : 'no hay evidencia suficiente';
      out.note = 'Pregunte por las opciones antes de ir.';
    }
    if (kNeg && out.level !== 'certified') out.note = (out.note ? out.note + ' ' : '') + 'Una reseña aclara que no es kosher.';
    return out;
  }

  /* ---------- Filtros de exclusión ---------- */
  function screen(p, cfg) {
    var types = p.types || [], name = fold(p.name);
    function has(list) { return (list || []).some(function (w) { return name.indexOf(fold(w)) >= 0; }); }
    function type(list) { return (list || []).some(function (t) { return types.indexOf(t) >= 0; }); }
    if (p.businessStatus && p.businessStatus !== 'OPERATIONAL') return { excluded: true, code: 'cerrado', reason: 'Cerrado de forma temporal o definitiva' };
    if (type(cfg.junkTypes) || has(cfg.junkChains) || has(cfg.junkNameWords)) return { excluded: true, code: 'chatarra', reason: 'Comida rápida o chatarra' };
    if (type(cfg.seafoodTypes) || has(cfg.seafoodNameWords)) return { excluded: true, code: 'mariscos', reason: 'Lugar centrado en mariscos' };
    if (has(cfg.porkNameWords)) return { excluded: true, code: 'cerdo', reason: 'Lugar centrado en cerdo' };
    if (!(p.rating >= cfg.minRating)) return { excluded: true, code: 'calificacion', reason: 'Calificación menor a ' + String(cfg.minRating).replace('.', ',') };
    if (!(p.reviewCount >= cfg.minReviews)) return { excluded: true, code: 'resenas', reason: 'Menos de ' + cfg.minReviews + ' reseñas' };
    return { excluded: false };
  }

  function analyze(p, cfg) {
    var sc = screen(p, cfg);
    var a = { screen: sc, gluten: null, kosher: null };
    if (sc.excluded) return a;
    a.gluten = analyzeGluten(p, cfg);
    a.kosher = analyzeKosher(p, cfg);
    if (a.gluten.level === 'none') a.screen = { excluded: true, code: 'sin_evidencia', reason: 'Sin evidencia de opciones sin gluten' };
    return a;
  }

  /* ---------- Distancia y orden ---------- */
  function haversineKm(a, b) {
    var R = 6371, rad = Math.PI / 180, dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function score(p, radiusKm) {
    var a = p.analysis, r = Math.max(0, Math.min(1, (p.rating - 4) / 1));
    var n = Math.min(1, Math.log10(Math.max(10, p.reviewCount)) / 3.5);
    var d = Math.max(0, 1 - p.distanceKm / radiusKm);
    var g = { dedicated: 0.18, menu: 0.11, options: 0.03 }[a.gluten.level] || 0;
    var k = { certified: 0.12, apto: 0.07, unknown: 0, pocas: 0 }[a.kosher.level] || 0;
    return 0.4 * r + 0.08 * n + 0.3 * d + g + k;
  }

  function rank(places, center, radiusKm, cfg, sort) {
    var shown = [], hidden = [];
    places.forEach(function (p) {
      p.distanceKm = haversineKm(center, p);
      if (p.distanceKm > radiusKm) return;
      if (!p.analysis) p.analysis = analyze(p, cfg);
      if (p.analysis.screen.excluded) { hidden.push(p); return; }
      p.score = score(p, radiusKm);
      shown.push(p);
    });
    var last = function (p) { return p.analysis.kosher.level === 'pocas' ? 1 : 0; };
    shown.sort(function (a, b) {
      if (last(a) !== last(b)) return last(a) - last(b);
      if (sort === 'distancia') return a.distanceKm - b.distanceKm;
      if (sort === 'calificacion') return b.rating - a.rating || b.reviewCount - a.reviewCount;
      return b.score - a.score;
    });
    hidden.sort(function (a, b) { return a.distanceKm - b.distanceKm; });
    return { shown: shown, hidden: hidden };
  }

  return { analyze: analyze, analyzeGluten: analyzeGluten, analyzeKosher: analyzeKosher, screen: screen, rank: rank, haversineKm: haversineKm, LABELS: LABELS, fold: fold };
});

export default module.exports;
