/* Sinpan — interfaz. Sin dependencias ni paso de compilación (solo Leaflet para el mapa). */
(function () {
  'use strict';
  var CFG = window.SINPAN_CONFIG, C = window.SinpanClassify, DEMO = window.SINPAN_DEMO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var main = $('#main'), sheet = $('#sheet');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* Guardado en el dispositivo (favoritos, "ya fui", preferencias). Si el navegador lo bloquea, queda en memoria. */
  var mem = {};
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('sinpan.' + k); return v ? JSON.parse(v) : (k in mem ? mem[k] : d); } catch (e) { return k in mem ? mem[k] : d; } },
    set: function (k, v) { mem[k] = v; try { localStorage.setItem('sinpan.' + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } }
  };

  var S = {
    live: false, center: null, geoNote: '', locating: true, loading: false, error: '',
    radiusKm: store.get('radio', CFG.defaultRadiusKm), view: store.get('vista', 'lista'), sort: store.get('orden', 'recomendado'),
    filters: { dedicado: false, kosher: false, abierto: false },
    tab: 'cerca', places: [], shown: [], hidden: [], byId: {}, q: '', search: null,
    favs: store.get('favoritos', {}), visited: store.get('visitados', {}),
    sheetKind: null, detail: null, lastFix: 0, installEvt: null
  };
  if (CFG.radiiKm.indexOf(S.radiusKm) < 0) S.radiusKm = CFG.defaultRadiusKm;
  var lang = 'es'; // la app es en español: tipos de lugar, horarios y reseñas se piden a Google en español
  var map = null;

  /* ---------- Servidor y fotos ---------- */
  function api(path) {
    return fetch(CFG.apiBase + path, CFG.apiKey ? { headers: { apikey: CFG.apiKey, Authorization: 'Bearer ' + CFG.apiKey } } : undefined);
  }
  // Las fotos de Google se piden solo cuando van a verse (cada una es una solicitud facturada).
  var photoUri = {}, photoObs = null;
  function img(ph, cls, alt, eager) {
    if (!ph) return '';
    var a = (cls ? ' class="' + cls + '"' : '') + ' alt="' + esc(alt || '') + '"';
    if (ph.url) return '<img' + a + ' src="' + esc(ph.url) + '" loading="' + (eager ? 'eager' : 'lazy') + '">';
    return photoUri[ph.name] ? '<img' + a + ' src="' + esc(photoUri[ph.name]) + '">' : '<img' + a + ' data-photo="' + esc(ph.name) + '">';
  }
  function loadPhoto(el) {
    var name = el.dataset.photo; if (!name) return; el.removeAttribute('data-photo');
    var fail = function () { var fig = el.closest('figure'); if (fig) fig.remove(); else el.style.display = 'none'; };
    api('photo?name=' + encodeURIComponent(name) + '&w=' + (el.classList.contains('thumb') ? 300 : 900)).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.uri) { photoUri[name] = j.uri; el.src = j.uri; } else fail(); }).catch(fail);
  }
  function hydratePhotos(root) {
    var els = root.querySelectorAll('img[data-photo]'); if (!els.length) return;
    if (!('IntersectionObserver' in window)) return els.forEach(loadPhoto);
    if (!photoObs) photoObs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { photoObs.unobserve(e.target); loadPhoto(e.target); } }); }, { rootMargin: '200px' });
    els.forEach(function (el) { photoObs.observe(el); });
  }

  /* ---------- Utilidades de texto ---------- */
  function dist(km) { return km < 1 ? Math.max(10, Math.round(km * 100) * 10) + ' m' : km.toFixed(1).replace('.', ',') + ' km'; }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function rate(r) { return (Math.round(r * 10) / 10).toFixed(1).replace('.', ','); }
  var ICON = {
    wheat: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 21V9M12 9c-3 0-4-2-4-4 3 0 4 2 4 4zm0 0c3 0 4-2 4-4-3 0-4 2-4 4zM12 14c-3 0-4-2-4-4M12 14c3 0 4-2 4-4M4 4l16 16"/></svg>',
    star6: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7.800 13.500H4.200zM12 21L4.200 7.500h15.600z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.600-7 10-7 10z"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.500l2.700 2.700L16 9.800"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
  };
  function tags(a) {
    return '<div class="tags"><span class="tag g-' + a.gluten.level + '">' + ICON.wheat + esc(a.gluten.label) + '</span>'
      + '<span class="tag k-' + a.kosher.level + '">' + (a.kosher.level === 'certified' ? ICON.star6 : '') + esc(a.kosher.label) + '</span></div>';
  }
  function openTxt(p) { return p.openNow === true ? '<span class="open">Abierto ahora</span>' : p.openNow === false ? '<span class="closed">Cerrado ahora</span>' : ''; }
  function snap(p) {
    // Con datos de Google solo se guarda el identificador del lugar (lo único que sus políticas permiten almacenar).
    if (S.live && !p.demo) return { id: p.id, at: Date.now() };
    var a = p.analysis || { gluten: p.g, kosher: p.k };
    return { id: p.id, name: p.name, kind: p.kind, address: p.address, lat: p.lat, lng: p.lng, rating: p.rating, reviewCount: p.reviewCount,
      thumb: p.thumb || (p.photos && p.photos[0]) || null, g: { level: a.gluten.level, label: a.gluten.label }, k: { level: a.kosher.level, label: a.kosher.label }, at: Date.now() };
  }

  /* ---------- Arranque y ubicación ---------- */
  function init() {
    var done = false, go = function (live, key) { if (done) return; done = true; S.live = live; S.mapsKey = key || ''; $('#demoBanner').hidden = live; locate(); };
    var t = setTimeout(function () { go(false); }, 2500);
    try {
      api('config').then(function (r) { return r.ok ? r.json() : { live: false }; })
        .then(function (j) { clearTimeout(t); go(!!j.live, j.mapsKey); }).catch(function () { clearTimeout(t); go(false); });
    } catch (e) { clearTimeout(t); go(false); }
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) { /* no disponible aquí */ }
    }
  }

  function locate() {
    S.locating = true; S.geoNote = ''; render();
    var fallback = function (msg) {
      S.locating = false; S.geoNote = msg;
      if (!S.center) S.center = { lat: CFG.defaultCenter.lat, lng: CFG.defaultCenter.lng, label: CFG.defaultCenter.label, source: 'zona' };
      load();
    };
    if (!navigator.geolocation) return fallback('Este dispositivo no comparte su ubicación. Se muestra una zona de ejemplo; puede elegir otra.');
    var answered = false;
    var guard = setTimeout(function () { if (!answered) { answered = true; fallback('No se pudo obtener la ubicación a tiempo. Se muestra una zona de ejemplo; puede elegir otra o reintentar.'); } }, 13000);
    try {
      navigator.geolocation.getCurrentPosition(function (pos) {
        if (answered) return; answered = true; clearTimeout(guard);
        S.locating = false; S.lastFix = Date.now();
        S.center = { lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'Ubicación actual', acc: Math.round(pos.coords.accuracy || 0), source: 'gps' };
        load();
      }, function (err) {
        if (answered) return; answered = true; clearTimeout(guard);
        fallback(err && err.code === 1 ? 'La ubicación está desactivada para esta app. Actívela en los permisos del navegador, o elija una zona.' : 'No se pudo obtener la ubicación. Puede reintentar o elegir una zona.');
      }, { enableHighAccuracy: true, timeout: 11000, maximumAge: 60000 });
    } catch (e) { if (!answered) { answered = true; clearTimeout(guard); fallback('La ubicación no está disponible aquí. Puede elegir una zona.'); } }
  }

  function setZone(z) { S.center = { lat: z.lat, lng: z.lng, label: z.label, source: 'zona' }; S.geoNote = ''; closeSheet(); load(); }

  /* ---------- Carga de restaurantes ---------- */
  function load() {
    S.loading = true; S.error = ''; render();
    var c = S.center, req = c.lat + ',' + c.lng + ',' + S.radiusKm; S.req = req;
    var done = function (places) {
      if (S.req !== req) return;
      S.places = places; S.byId = {};
      places.forEach(function (p) { S.byId[p.id] = p; });
      S.loading = false; apply();
    };
    if (!S.live) { return setTimeout(function () { done(DEMO.build(c).map(function (p) { p.analysis = C.analyze(p, CFG); return p; })); }, 250); }
    api('nearby?lat=' + c.lat.toFixed(5) + '&lng=' + c.lng.toFixed(5) + '&radius=' + S.radiusKm + '&lang=' + lang)
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || 'No se pudo consultar Google Places.'); return j; }); })
      .then(function (j) { done(j.places || []); })
      .catch(function (e) { if (S.req !== req) return; S.loading = false; S.error = e.message || 'Sin conexión.'; S.places = []; apply(); });
  }

  function apply() {
    var r = C.rank(S.places, S.center, S.radiusKm, CFG, S.sort);
    S.hidden = r.hidden;
    S.shown = r.shown.filter(function (p) {
      var a = p.analysis;
      return (!S.filters.dedicado || a.gluten.level === 'dedicated') && (!S.filters.kosher || a.kosher.level === 'certified') && (!S.filters.abierto || p.openNow === true);
    });
    S.total = r.shown.length;
    render();
  }

  /* ---------- Pantallas ---------- */
  function card(p, i, extra) {
    var a = p.analysis || { gluten: p.g, kosher: p.k }, fav = !!S.favs[p.id];
    var thumb = p.thumb || (p.photos && p.photos[0]); if (typeof thumb === 'string') thumb = { url: thumb };
    if (thumb && !thumb.url && !CFG.listPhotos) thumb = null; // fotos de Google solo en la ficha (ahorro)
    var meta = ['<span class="star">★ ' + rate(p.rating) + '</span> (' + num(p.reviewCount) + ')'];
    if (p.distanceKm != null) meta.push(dist(p.distanceKm));
    var o = openTxt(p); if (o) meta.push(o);
    return '<article class="card"><button class="card-main" data-act="open" data-id="' + esc(p.id) + '">' + tags(a)
      + '<div class="card-body">' + img(thumb, 'thumb', '')
      + '<div><h3>' + (i != null ? '<span class="rank">' + (i + 1) + '</span>' : '') + esc(p.name) + '</h3>'
      + '<p class="meta">' + meta.join(' · ') + '</p>'
      + '<p class="meta">' + esc([p.kind, p.address].filter(Boolean).join(' · ')) + '</p>'
      + (a.gluten.source ? '<p class="src">Sin gluten ' + esc(a.gluten.source) + '</p>' : '') + (extra || '') + '</div></div></button>'
      + '<button class="fav" data-act="fav" data-id="' + esc(p.id) + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Quitar de favoritos' : 'Guardar en favoritos') + '">' + ICON.heart + '</button></article>';
  }

  function locBar() {
    var c = S.center, sub = S.locating ? 'Buscando su ubicación…' : c.source === 'gps' ? 'GPS' + (c.acc ? ' · precisión ±' + num(c.acc) + ' m' : '') : 'Zona elegida, no es su ubicación real';
    return '<button class="loc" data-act="zone">' + ICON.pin + '<span class="grow"><b>' + esc(S.locating && !c ? 'Ubicación' : c.label) + '</b><small>' + esc(sub) + '</small></span><span class="chg">Cambiar</span></button>'
      + (S.geoNote ? '<p class="note">' + esc(S.geoNote) + ' <button class="btn small ghost" data-act="relocate" style="margin-left:4px">Reintentar</button></p>' : '');
  }

  function viewCerca() {
    if (S.locating && !S.center) return '<div class="loading"><span class="spin"></span>Buscando su ubicación…</div>';
    var h = locBar();
    h += '<div class="row"><div class="seg grow" role="group" aria-label="Radio de búsqueda">' + CFG.radiiKm.map(function (r) { return '<button data-act="radius" data-r="' + r + '" class="' + (r === S.radiusKm ? 'on' : '') + '" aria-pressed="' + (r === S.radiusKm) + '">' + r + ' km</button>'; }).join('') + '</div>'
      + '<div class="seg" role="group" aria-label="Vista"><button data-act="view" data-v="lista" class="' + (S.view === 'lista' ? 'on' : '') + '" aria-pressed="' + (S.view === 'lista') + '">Lista</button><button data-act="view" data-v="mapa" class="' + (S.view === 'mapa' ? 'on' : '') + '" aria-pressed="' + (S.view === 'mapa') + '">Mapa</button></div></div>';
    h += '<div class="chips">'
      + [['dedicado', '100% sin gluten'], ['kosher', 'Kosher certificado'], ['abierto', 'Abierto ahora']].map(function (f) { return '<button class="chip' + (S.filters[f[0]] ? ' on' : '') + '" data-act="filter" data-f="' + f[0] + '" aria-pressed="' + S.filters[f[0]] + '">' + f[1] + '</button>'; }).join('')
      + '<select class="sortsel" id="orden" aria-label="Ordenar por"><option value="recomendado">Orden: recomendado</option><option value="distancia">Orden: más cerca</option><option value="calificacion">Orden: mejor calificación</option></select></div>';
    h += '<form class="search" id="findForm" role="search"><input id="findq" name="findq" type="search" placeholder="Buscar un restaurante por nombre" autocomplete="off" aria-label="Buscar un restaurante por nombre" value="' + esc(S.q) + '"><button class="btn" type="submit">Buscar</button></form>';
    return h + '<div id="results">' + resultsHTML() + '</div>';
  }

  // Lugares visibles: los de la lista, filtrados por lo escrito en el buscador.
  function visible() {
    var q = C.fold(S.q).trim();
    return q ? S.shown.filter(function (p) { return C.fold(p.name).indexOf(q) >= 0; }) : S.shown;
  }

  function infoCard(p) {
    return '<article class="card"><div class="card-main"><h3>' + esc(p.name) + '</h3><p class="meta">' + esc([p.kind, p.address].filter(Boolean).join(' · ')) + '</p>'
      + '<p class="meta"><b>No sale en la lista:</b> ' + esc(p.analysis.screen.reason.toLowerCase()) + '.</p></div></article>';
  }

  function resultsHTML() {
    if (S.loading) return '<div class="loading"><span class="spin"></span>Buscando dónde comer…</div>';
    if (S.error) return '<div class="empty"><h2>No se pudo cargar</h2><p>' + esc(S.error) + '</p><p><button class="btn" data-act="reload">Reintentar</button></p></div>';
    var q = C.fold(S.q).trim(), list = visible(), n = list.length, h = '';
    var hiddenHits = q ? S.hidden.filter(function (p) { return C.fold(p.name).indexOf(q) >= 0; }) : [];
    if (q) h += '<p class="count"><b>' + n + (n === 1 ? ' coincidencia' : ' coincidencias') + '</b> con “' + esc(S.q.trim()) + '” en la lista de ' + S.radiusKm + ' km <button class="btn small ghost" data-act="clearq" style="margin-left:6px">Borrar</button></p>';
    else h += '<p class="count"><b>' + n + (n === 1 ? ' lugar' : ' lugares') + '</b> a menos de ' + S.radiusKm + ' km' + (n < S.total ? ' (' + (S.total - n) + ' fuera por los filtros)' : '') + '</p>';
    if (!n && !q) {
      var next = CFG.radiiKm.filter(function (r) { return r > S.radiusKm; })[0];
      h += '<div class="empty"><h2>Nada por aquí todavía</h2><p>No hay lugares con opciones sin gluten y buena calificación en este radio' + (S.total ? ' con esos filtros' : '') + '.</p>'
        + (next ? '<p><button class="btn" data-act="radius" data-r="' + next + '">Ampliar a ' + next + ' km</button></p>' : '') + '</div>';
    } else if (n && S.view === 'mapa') {
      h += '<div id="map" aria-label="Mapa de restaurantes"></div><p class="mapnote" id="mapnote">Los números siguen el orden de la lista. Verde: 100% sin gluten. Rosado: menú u opciones sin gluten.</p>';
    } else if (n) {
      h += '<div class="list">' + list.map(function (p, i) { return card(p, i); }).join('') + '</div>';
    }
    if (hiddenHits.length) h += '<div class="list" style="margin-top:12px">' + hiddenHits.map(infoCard).join('') + '</div>';

    // Búsqueda por nombre fuera de la lista (botón Buscar)
    var sr = S.search;
    if (q && sr && sr.q === S.q.trim()) {
      h += '<h2 style="font-size:20px;margin:22px 2px 10px">Búsqueda por nombre</h2>';
      if (sr.loading) h += '<div class="loading" style="padding:24px 0"><span class="spin"></span>Buscando “' + esc(sr.q) + '”…</div>';
      else if (sr.error) h += '<p class="note">' + esc(sr.error) + '</p>';
      else if (!sr.places.length) h += '<p class="count">No se encontró ningún lugar con ese nombre cerca de esta zona.</p>';
      else {
        // No se repiten los que ya salen arriba en la lista.
        var extra = sr.places.filter(function (p) { return !list.some(function (x) { return x.id === p.id; }) && !hiddenHits.some(function (x) { return x.id === p.id; }); });
        h += extra.length ? '<div class="list">' + extra.map(function (p) { return p.analysis.screen.excluded ? infoCard(p) : card(p, null); }).join('') + '</div>'
          : '<p class="count">No hay más lugares con ese nombre aparte de los que ya aparecen arriba.</p>';
      }
    } else if (q && !n && !hiddenHits.length) {
      h += '<p class="count">' + (S.live ? 'No está entre los resultados cercanos. Pulse <b>Buscar</b> para consultarlo por nombre y ver si cumple las reglas.' : 'No está en la lista. La búsqueda por nombre fuera de la lista se activa con los datos reales.') + '</p>';
    }
    if (S.live) h += GATTR;
    if (!q && S.hidden.length) {
      h += '<details class="hid"><summary>' + S.hidden.length + (S.hidden.length === 1 ? ' lugar oculto' : ' lugares ocultos') + ' por sus reglas</summary><ul>'
        + S.hidden.map(function (p) { return '<li>' + esc(p.name) + ': ' + esc(p.analysis.screen.reason.toLowerCase()) + '</li>'; }).join('') + '</ul></details>';
    }
    return h;
  }

  function viewSaved(kind) {
    var src = kind === 'favoritos' ? S.favs : S.visited, items = Object.keys(src).map(function (k) { return src[k]; })
      .filter(function (s) { return S.live ? s.id.indexOf('demo-') !== 0 : !!s.name; }).sort(function (a, b) { return b.at - a.at; });
    var title = kind === 'favoritos' ? 'Favoritos' : 'Ya fui';
    if (!items.length) return '<div class="empty"><h2>' + title + '</h2><p>' + (kind === 'favoritos' ? 'Toque el corazón de un restaurante para guardarlo aquí.' : 'Marque “Ya fui” en la ficha de un restaurante para llevar la cuenta de los que conoce.') + '</p></div>';
    return '<h2 style="font-size:26px;margin:6px 2px 14px">' + title + '</h2><div class="list">' + items.map(function (s) {
      if (S.live) {
        var full = S.byId[s.id], favBtn = '<button class="fav" data-act="' + (kind === 'favoritos' ? 'fav' : 'visited') + '" data-id="' + esc(s.id) + '" aria-label="Quitar de la lista">✕</button>';
        if (!full || !full.analysis) { needSaved(s.id); return '<article class="card"><div class="card-main"><p class="meta">Cargando…</p></div></article>'; }
        if (full.analysis.screen.excluded) return '<article class="card"><div class="card-main"><h3>' + esc(full.name) + '</h3><p class="meta">Ya no se muestra: ' + esc(full.analysis.screen.reason.toLowerCase()) + '.</p></div>' + favBtn + '</article>';
        s = Object.assign({}, full, { at: s.at });
      }
      if (S.center && s.lat != null) s.distanceKm = C.haversineKm(S.center, s);
      var extra = kind === 'ya-fui' ? '<p class="src">Visitado el ' + new Date(s.at).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }) + '</p>' : '';
      return card(s, null, extra);
    }).join('') + '</div>' + (S.live ? GATTR : '');
  }

  var pendingSaved = {};
  function needSaved(id) {
    if (pendingSaved[id]) return; pendingSaved[id] = true;
    api('place?id=' + encodeURIComponent(id) + '&lang=' + lang).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || 'error'); return j.place; }); })
      .then(function (p) { S.byId[id] = p; })
      .catch(function () { S.byId[id] = { id: id, name: 'Lugar no disponible', analysis: { screen: { excluded: true, reason: 'No se pudo cargar' } } }; })
      .then(function () { delete pendingSaved[id]; if (S.tab !== 'cerca') render(); });
  }

  function render() {
    main.innerHTML = S.tab === 'cerca' ? viewCerca() : viewSaved(S.tab);
    document.querySelectorAll('.tabs button').forEach(function (b) { var on = b.dataset.tab === S.tab; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
    var sel = $('#orden'); if (sel) sel.value = S.sort;
    afterPaint();
  }
  function afterPaint() {
    hydratePhotos(main);
    if (map) { try { if (map.remove) map.remove(); } catch (e) { /* ya no existe */ } map = null; }
    if (S.tab === 'cerca' && S.view === 'mapa' && $('#map')) drawMap();
  }
  // Repinta solo los resultados (no el buscador), para no perder el foco mientras se escribe.
  function paintResults() { var r = $('#results'); if (!r) return render(); r.innerHTML = resultsHTML(); afterPaint(); }

  function findByName(q) {
    S.search = { q: q, loading: true, places: [] }; paintResults();
    var c = S.center;
    api('search?q=' + encodeURIComponent(q) + '&lat=' + c.lat.toFixed(5) + '&lng=' + c.lng.toFixed(5) + '&lang=' + lang)
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || 'No se pudo buscar.'); return j.places || []; }); })
      .then(function (places) {
        if (!S.search || S.search.q !== q) return;
        places.forEach(function (p) { p.distanceKm = C.haversineKm(c, p); if (!p.analysis.screen.excluded) S.byId[p.id] = p; });
        S.search = { q: q, loading: false, places: places }; paintResults();
      })
      .catch(function (e) { if (S.search && S.search.q === q) { S.search = { q: q, loading: false, places: [], error: e.message || 'No se pudo buscar.' }; paintResults(); } });
  }

  /* ---------- Mapa ----------
     Con datos reales el mapa es de Google (sus políticas prohíben mostrar resultados de Places sobre otro mapa).
     Con datos de prueba se usa Leaflet + OpenStreetMap, que no necesita llave. */
  var GATTR = '<p class="gattr">Datos de lugares, reseñas y fotos: <span translate="no">Google Maps</span></p>';
  var gmLoading = null;
  function loadGoogleMaps() {
    if (window.google && google.maps && google.maps.Map) return Promise.resolve();
    if (!gmLoading) gmLoading = new Promise(function (res, rej) {
      window.__sinpanMaps = function () { res(); };
      var s = document.createElement('script');
      s.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(S.mapsKey) + '&v=weekly&language=es&loading=async&callback=__sinpanMaps';
      s.async = true; s.onerror = function () { gmLoading = null; rej(new Error('mapa')); };
      document.head.appendChild(s);
    });
    return gmLoading;
  }
  function drawGoogleMap() {
    var el = $('#map'), note = $('#mapnote'), c = S.center, shown = visible().slice();
    if (!S.mapsKey) {
      el.outerHTML = '<div class="empty"><h2>Falta la llave del mapa</h2><p>La lista funciona completa. Para ver el mapa de Google dentro de la app hay que configurar GOOGLE_MAPS_BROWSER_KEY (ver README). Mientras tanto, cada ficha tiene el botón “Cómo llegar”.</p></div>';
      if (note) note.remove(); return;
    }
    loadGoogleMaps().then(function () {
      if (!el.isConnected) return;
      var gm = google.maps, COL = { dedicated: ['#A9BBA0', '#1F3320'], menu: ['#D99AA8', '#3D1422'], options: ['#F6D6DC', '#5A2B3A'] };
      map = new gm.Map(el, { center: { lat: c.lat, lng: c.lng }, zoom: 14, disableDefaultUI: true, zoomControl: true, clickableIcons: false, gestureHandling: 'greedy' });
      var ring = new gm.Circle({ map: map, center: { lat: c.lat, lng: c.lng }, radius: S.radiusKm * 1000, strokeColor: '#D99AA8', strokeWeight: 1.5, fillColor: '#EFC2CB', fillOpacity: 0.12, clickable: false });
      new gm.Marker({ map: map, position: { lat: c.lat, lng: c.lng }, title: c.label, zIndex: 1, icon: { path: gm.SymbolPath.CIRCLE, scale: 8, fillColor: '#5A2B3A', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 3 } });
      var info = new gm.InfoWindow();
      shown.forEach(function (p, i) {
        var col = COL[p.analysis.gluten.level] || COL.options;
        var m = new gm.Marker({ map: map, position: { lat: p.lat, lng: p.lng }, title: p.name, zIndex: 100 - i,
          label: { text: String(i + 1), color: col[1], fontWeight: '700', fontSize: '13px' },
          icon: { path: gm.SymbolPath.CIRCLE, scale: 15, fillColor: col[0], fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2 } });
        m.addListener('click', function () {
          info.setContent('<div class="pop"><h3>' + esc(p.name) + '</h3>' + tags(p.analysis) + '<p class="meta">★ ' + rate(p.rating) + ' · ' + dist(p.distanceKm) + '</p><button class="btn small" data-act="open" data-id="' + esc(p.id) + '">Ver ficha</button></div>');
          info.open({ map: map, anchor: m });
        });
      });
      map.fitBounds(ring.getBounds());
    }).catch(function () { if (el.isConnected) el.outerHTML = '<div class="empty"><p>No se pudo cargar el mapa de Google. Revise la conexión y la llave de navegador. La lista sigue disponible.</p></div>'; });
  }

  function drawMap() {
    if (S.live) return drawGoogleMap();
    var el = $('#map'), note = $('#mapnote');
    if (!window.L) { el.outerHTML = '<div class="empty"><p>El mapa necesita conexión a internet. La lista sigue disponible.</p></div>'; return; }
    var c = S.center;
    map = L.map(el, { zoomControl: true, attributionControl: true }).setView([c.lat, c.lng], 14);
    var loaded = false;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' })
      .on('tileload', function () { loaded = true; })
      .on('tileerror', function () { if (!loaded && note) note.textContent = 'El fondo del mapa no cargó aquí; los puntos conservan su posición y distancia reales respecto a su ubicación.'; })
      .addTo(map);
    var ring = L.circle([c.lat, c.lng], { radius: S.radiusKm * 1000, color: '#D99AA8', weight: 1.5, fillColor: '#EFC2CB', fillOpacity: 0.12 }).addTo(map);
    L.marker([c.lat, c.lng], { icon: L.divIcon({ className: '', html: '<div class="me"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }), keyboard: false, zIndexOffset: -10 }).addTo(map).bindPopup(esc(c.label));
    visible().forEach(function (p, i) {
      var a = p.analysis;
      L.marker([p.lat, p.lng], { title: p.name, icon: L.divIcon({ className: '', html: '<div class="pin g-' + a.gluten.level + '"><i>' + (i + 1) + '</i></div>', iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28] }) })
        .addTo(map).bindPopup('<div class="pop"><h3>' + esc(p.name) + '</h3>' + tags(a) + '<p class="meta">★ ' + rate(p.rating) + ' · ' + dist(p.distanceKm) + '</p><button class="btn small" data-act="open" data-id="' + esc(p.id) + '">Ver ficha</button></div>');
    });
    map.fitBounds(ring.getBounds(), { padding: [10, 10] });
  }

  /* ---------- Hojas ---------- */
  function openSheet(kind, html) {
    S.sheetKind = kind;
    sheet.innerHTML = '<div class="sheet-in">' + html + '</div>'; sheet.hidden = false; sheet.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    try { history.pushState({ sheet: kind }, ''); } catch (e) { /* sin historial */ }
    var b = $('.back', sheet); if (b) b.focus({ preventScroll: true });
  }
  function closeSheet(fromPop) {
    if (sheet.hidden) return;
    sheet.hidden = true; sheet.innerHTML = ''; S.sheetKind = null; S.detail = null; document.body.style.overflow = '';
    if (!fromPop) { try { if (history.state && history.state.sheet) history.back(); } catch (e) { /* sin historial */ } }
  }
  function bar(title, acts) { return '<div class="bar"><button class="back" data-act="close">' + ICON.back + esc(title) + '</button><div class="acts">' + (acts || '') + '</div></div>'; }

  function dietBox(title, d, extra) {
    var h = '<div class="diet-box"><span class="tag ' + d.cls + '">' + d.icon + esc(d.label) + '</span>'
      + '<p class="why">' + esc(title) + ' ' + esc(d.source || '') + '.' + (d.certainty ? ' <span class="cert ' + d.certainty + '">' + C.LABELS.certainty[d.certainty] + '</span>' : '') + '</p>'
      + (d.note ? '<p class="why">' + esc(d.note) + '</p>' : '');
    (d.snippets || []).forEach(function (s) { h += '<blockquote>“' + esc(s.text) + '”<cite>' + esc(s.from) + '</cite></blockquote>'; });
    return h + (extra || '') + '</div>';
  }

  function mark(text) {
    return esc(text).replace(/(sin\s+gluten|libre\s+de\s+gluten|gluten[\s-]?free|cel[ií]ac[oa]?s?|kosher|cerdo|tocino|jam[oó]n|chorizo|chicharr[oó]n|pork|bacon|camar[oó]n(?:es)?|mariscos?|cangrejo|shrimp|seafood)/gi, '<mark>$1</mark>');
  }

  function detailHTML(p) {
    var a = p.analysis, fav = !!S.favs[p.id], vis = !!S.visited[p.id];
    var acts = '<button class="iconbtn" data-act="fav" data-id="' + esc(p.id) + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Quitar de favoritos' : 'Guardar en favoritos') + '" style="color:var(--pink-d)">' + ICON.heart.replace('fill="none"', 'fill="' + (fav ? '#D99AA8' : 'none') + '"') + '</button>';
    var h = bar('Volver', acts);
    var ph = p.photos || [];
    if (ph.length) {
      h += '<div class="gal-wrap"><div class="gal" id="gal">' + ph.map(function (f, i) {
        return '<figure>' + img(f, '', 'Foto ' + (i + 1) + ' de ' + p.name, !i)
          + (f.credit ? '<figcaption>' + (f.creditUrl ? '<a href="' + esc(f.creditUrl) + '" target="_blank" rel="noopener">' + esc(f.credit) + '</a>' : esc(f.credit)) + '</figcaption>' : '') + '</figure>';
      }).join('') + '</div>' + (ph.length > 1 ? '<button class="galbtn prev" data-act="gal" data-d="-1" aria-label="Foto anterior">' + ICON.back + '</button><button class="galbtn next" data-act="gal" data-d="1" aria-label="Foto siguiente" style="transform:translateY(-50%) scaleX(-1)">' + ICON.back + '</button>' : '') + '</div>';
    }
    h += '<div class="pad"><h2 class="d-title">' + esc(p.name) + '</h2><p class="d-kind">' + esc([p.kind, p.address].filter(Boolean).join(' · ')) + '</p>';
    var meta = ['<span class="star">★ ' + rate(p.rating) + '</span> (' + num(p.reviewCount) + ' reseñas en Google)'];
    if (p.distanceKm != null) meta.push('a ' + dist(p.distanceKm));
    var o = openTxt(p); if (o) meta.push(o);
    h += '<p class="meta">' + meta.join(' · ') + '</p>' + (p.demo ? '' : GATTR);

    var g = a.gluten, k = a.kosher;
    h += '<div class="diet">' + dietBox('Sin gluten', { cls: 'g-' + g.level, icon: ICON.wheat, label: g.label, source: g.source, certainty: g.certainty, note: g.note, snippets: g.snippets })
      + dietBox(k.level === 'unknown' ? 'Cerdo y mariscos:' : 'Kosher,', { cls: 'k-' + k.level, icon: k.level === 'certified' ? ICON.star6 : '', label: k.label, source: k.source, certainty: k.certainty, note: k.note, snippets: k.snippets },
        k.avoid && k.avoid.length && k.level !== 'pocas' ? '<p class="avoid">Ojo: en reseñas o en su carta aparece ' + esc(k.avoid.join(', ')) + '. Hay que evitar esos platos.</p>' : '')
      + '</div><p class="aviso">Estas etiquetas salen de reseñas y del sitio del restaurante, no de una inspección. Confirme siempre con el restaurante, sobre todo por la contaminación cruzada.</p>';

    var dir = 'https://www.google.com/maps/dir/?api=1&destination=' + p.lat.toFixed(6) + ',' + p.lng.toFixed(6) + (p.demo ? '' : '&destination_place_id=' + encodeURIComponent(p.id));
    h += '<div class="actions"><a class="btn" href="' + dir + '" target="_blank" rel="noopener">Cómo llegar</a>'
      + (p.phone ? '<a class="btn ghost" href="tel:' + esc(p.phone.replace(/[^\d+]/g, '')) + '">Llamar</a>' : '<span class="btn ghost" aria-disabled="true">' + 'Sin teléfono' + '</span>')
      + '<button class="btn ghost" data-act="visited" data-id="' + esc(p.id) + '" aria-pressed="' + vis + '">' + (vis ? '✓ Ya fui' : 'Marcar “Ya fui”') + '</button>'
      + (p.website ? '<a class="btn ghost" href="' + esc(p.website) + '" target="_blank" rel="noopener">Sitio web</a>' : '<span class="btn ghost" aria-disabled="true">Sin sitio web</span>') + '</div>';
    if (p.phone) h += '<p class="meta" style="margin-top:8px">Teléfono: ' + esc(p.phone) + '</p>';

    h += '<div class="sec"><h2>Menú</h2>';
    if (p.menu && p.menu.length) {
      var T = { sg: ['Sin gluten', ''], v: ['Vegetariano', ''], p: ['Pescado', ''], c: ['Cerdo', 'no'], m: ['Mariscos', 'no'] };
      h += '<p class="hint">Menú de ejemplo. Las marcas rojas son platos que Alexa no come.</p>' + p.menu.map(function (s) {
        return '<div class="menu-sec"><h3>' + esc(s.section) + '</h3>' + s.items.map(function (it) {
          return '<div class="dish"><b>' + esc(it.name) + '</b>' + (it.desc ? '<p>' + esc(it.desc) + '</p>' : '') + it.tags.map(function (t) { return T[t] ? '<span class="mt ' + T[t][1] + '">' + T[t][0] + '</span>' : ''; }).join('') + '</div>';
        }).join('') + '</div>';
      }).join('');
    } else if (p.menuUrl) {
      h += '<p class="hint">Google no entrega el menú, así que se abre el del restaurante.</p><a class="btn" href="' + esc(p.menuUrl) + '" target="_blank" rel="noopener">Abrir el menú</a>';
    } else if (p.website) {
      h += '<p class="hint">No se encontró un enlace directo al menú. Suele estar en su sitio.</p><a class="btn ghost" href="' + esc(p.website) + '" target="_blank" rel="noopener">Abrir el sitio del restaurante</a>';
    } else h += '<p class="hint">Este lugar no publica su menú en línea.</p>';
    h += '</div>';

    if (p.hours && p.hours.length) h += '<div class="sec"><h2>Horario</h2><ul class="hours">' + p.hours.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';

    var rv = p.reviews || [];
    h += '<div class="sec"><h2>Reseñas</h2><p class="hint">' + (p.demo ? 'Reseñas de ejemplo, escritas para la demostración.' : 'Reseñas de Google. Google comparte hasta cinco por lugar.') + '</p>';
    h += rv.length ? rv.map(function (r) {
      return '<article class="review"><header><b>' + (r.authorUrl ? '<a href="' + esc(r.authorUrl) + '" target="_blank" rel="noopener">' + esc(r.author) + '</a>' : esc(r.author)) + '</b><span>' + esc(r.when) + '</span></header>'
        + '<div class="st" aria-label="' + r.rating + ' de 5 estrellas">' + '★★★★★'.slice(0, r.rating) + '<span style="color:#E6D6D0">' + '★★★★★'.slice(r.rating) + '</span></div><p>' + mark(r.text) + '</p></article>';
    }).join('') : '<p class="hint">Sin reseñas disponibles.</p>';
    var qn = encodeURIComponent(p.name + ' ' + (p.address || ''));
    h += '<div class="links">' + (p.mapsUrl ? '<a class="btn ghost" href="' + esc(p.mapsUrl) + '" target="_blank" rel="noopener">Ver todas las reseñas y fotos en Google Maps</a>' : '')
      + (p.demo ? '' : '<a class="btn ghost" href="https://www.google.com/search?q=' + qn + '+site%3Afindmeglutenfree.com" target="_blank" rel="noopener">Buscar este lugar en Find Me Gluten Free</a>') + '</div></div></div>';
    return h;
  }

  function openDetail(id) {
    var show = function (p) {
      if (S.center && p.lat != null) p.distanceKm = C.haversineKm(S.center, p);
      S.detail = p;
      if (S.sheetKind === 'detail') { $('.sheet-in', sheet).innerHTML = detailHTML(p); sheet.scrollTop = 0; } else openSheet('detail', detailHTML(p));
      hydratePhotos(sheet);
    };
    var p = S.byId[id];
    if (p && p.analysis && !p.analysis.screen.excluded && p.reviews) return show(p);
    if (!S.live) {
      p = DEMO.build(S.center || CFG.defaultCenter).filter(function (x) { return x.id === id; })[0];
      if (p) { p.analysis = C.analyze(p, CFG); return show(p); }
      return openSheet('detail', bar('Volver') + '<div class="empty"><h2>Ya no está disponible</h2><p>Este lugar era de los datos de prueba y ya no existe.</p></div>');
    }
    openSheet('detail', bar('Volver') + '<div class="loading"><span class="spin"></span>Abriendo la ficha…</div>');
    api('place?id=' + encodeURIComponent(id) + '&lang=' + lang).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || 'No se pudo abrir.'); return j.place; }); })
      .then(function (pl) { if (S.sheetKind !== 'detail') return; S.byId[pl.id] = pl; show(pl); })
      .catch(function (e) { if (S.sheetKind === 'detail') $('.sheet-in', sheet).innerHTML = bar('Volver') + '<div class="empty"><h2>No se pudo abrir</h2><p>' + esc(e.message) + '</p></div>'; });
  }

  function zoneSheet(results, msg) {
    var h = bar('Volver') + '<div class="pad"><h2 class="d-title">¿Dónde buscar?</h2>'
      + '<p style="margin-top:14px"><button class="btn" data-act="relocate" style="width:100%">' + ICON.pin + 'Usar mi ubicación actual</button></p>'
      + '<form class="search" id="zoneForm"><input id="zoneq" name="q" type="search" placeholder="Barrio, ciudad o dirección" autocomplete="off" aria-label="Buscar una zona"><button class="btn" type="submit">Buscar</button></form>'
      + '<p class="hint" id="zonemsg" aria-live="polite" style="font-size:13.5px;color:var(--ink2);margin:8px 2px 0">' + esc(msg || (S.live ? '' : 'La búsqueda por nombre se activa con los datos reales. Por ahora, elija una zona de la lista.')) + '</p>';
    if (results && results.length) h += '<ul class="zone-list">' + results.map(function (z, i) { return '<li><button data-act="zonepick" data-i="' + i + '" data-src="r">' + esc(z.label) + '</button></li>'; }).join('') + '</ul>';
    h += '<div class="sec"><h2>Zonas rápidas</h2><ul class="zone-list">' + CFG.presetZones.map(function (z, i) { return '<li><button data-act="zonepick" data-i="' + i + '" data-src="p">' + esc(z.label) + '</button></li>'; }).join('') + '</ul></div></div>';
    return h;
  }

  function aboutSheet() {
    return bar('Volver') + '<div class="pad prose"><h2 class="d-title" style="margin-bottom:12px">Sinpan</h2>'
      + '<p>Una guía hecha para Alexa: restaurantes cercanos con opciones sin gluten, sin cerdo y sin mariscos, y con buena calificación.</p>'
      + '<h2>Cómo leer las etiquetas</h2><p><b>100% sin gluten:</b> cocina dedicada. <b>Menú sin gluten:</b> carta o sección aparte. <b>Opciones sin gluten:</b> algunos platos.</p>'
      + '<p><b>Kosher certificado:</b> con supervisión. <b>Apto sin cerdo ni mariscos:</b> no es certificado, pero la carta lo permite. <b>Pocas opciones:</b> casi todo lleva cerdo o mariscos. <b>Sin confirmar:</b> no hay evidencia suficiente.</p>'
      + '<p>Cada etiqueta dice de dónde sale. Ninguna reemplaza preguntar en el restaurante.</p>'
      + '<h2>Qué se oculta</h2><p>Comida rápida y cadenas, marisquerías, lugares centrados en cerdo, lugares con menos de ' + String(CFG.minRating).replace('.', ',') + ' estrellas o menos de ' + CFG.minReviews + ' reseñas, y los que no tienen ninguna evidencia de opciones sin gluten.</p>'
      + '<h2>Instalar en el teléfono</h2>' + (S.installEvt ? '<p><button class="btn" data-act="install">Instalar Sinpan</button></p>' : '')
      + '<p><b>iPhone:</b></p><ol><li>Abra esta página en Safari.</li><li>Toque el botón Compartir.</li><li>Elija “Agregar a inicio”.</li></ol>'
      + '<p><b>Android:</b></p><ol><li>Abra esta página en Chrome.</li><li>Toque el menú de tres puntos.</li><li>Elija “Instalar app” o “Agregar a la pantalla principal”.</li></ol>'
      + '<h2>Datos, privacidad y condiciones</h2><p>' + (S.live ? 'Lugares, reseñas, fotos, horarios y mapa: Google Maps.' : 'Ahora mismo la app muestra datos de prueba ficticios. Mapa de prueba: OpenStreetMap.') + ' Los favoritos y los lugares visitados se guardan solo en este dispositivo.</p>'
      + '<p>La ubicación se usa únicamente para buscar restaurantes cercanos: se envía al servidor de Sinpan y a Google en cada búsqueda, y no se guarda. Sinpan no tiene cuentas, anuncios ni rastreo.</p>'
      + '<p>Esta app usa Google Maps Platform. Al usarla se aplican las <a href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noopener">Condiciones de Servicio de Google Maps</a> y la <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Política de Privacidad de Google</a>.</p></div>';
  }

  /* ---------- Acciones ---------- */
  function toggleSaved(kind, id) {
    var bag = kind === 'fav' ? S.favs : S.visited, key = kind === 'fav' ? 'favoritos' : 'visitados';
    if (bag[id]) delete bag[id];
    else {
      var p = (S.detail && S.detail.id === id && S.detail) || S.byId[id] || S.favs[id] || S.visited[id];
      if (!p) return; bag[id] = snap(p);
    }
    store.set(key, bag);
    if (S.sheetKind === 'detail' && S.detail && S.detail.id === id) { var y = sheet.scrollTop; $('.sheet-in', sheet).innerHTML = detailHTML(S.detail); sheet.scrollTop = y; hydratePhotos(sheet); }
    render();
  }

  var zoneResults = [];
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el) return;
    var act = el.dataset.act, id = el.dataset.id;
    if (act === 'open') openDetail(id);
    else if (act === 'close') closeSheet();
    else if (act === 'fav') toggleSaved('fav', id);
    else if (act === 'visited') toggleSaved('visited', id);
    else if (act === 'tab') { S.tab = el.dataset.tab; render(); window.scrollTo(0, 0); try { history.replaceState(null, '', '#' + S.tab); } catch (x) { /* sin historial */ } }
    else if (act === 'radius') { S.radiusKm = +el.dataset.r; store.set('radio', S.radiusKm); load(); }
    else if (act === 'view') { S.view = el.dataset.v; store.set('vista', S.view); render(); }
    else if (act === 'filter') { S.filters[el.dataset.f] = !S.filters[el.dataset.f]; apply(); }
    else if (act === 'reload') load();
    else if (act === 'clearq') { S.q = ''; S.search = null; render(); }
    else if (act === 'relocate') { closeSheet(); locate(); }
    else if (act === 'zone') openSheet('zone', zoneSheet());
    else if (act === 'about') openSheet('about', aboutSheet());
    else if (act === 'zonepick') setZone((el.dataset.src === 'p' ? CFG.presetZones : zoneResults)[+el.dataset.i]);
    else if (act === 'gal') { var g = $('#gal'); if (g) g.scrollBy({ left: +el.dataset.d * g.clientWidth * 0.86, behavior: 'smooth' }); }
    else if (act === 'install' && S.installEvt) { S.installEvt.prompt(); S.installEvt = null; }
  });
  document.addEventListener('change', function (e) { if (e.target.id === 'orden') { S.sort = e.target.value; store.set('orden', S.sort); apply(); } });
  document.addEventListener('input', function (e) { if (e.target.id === 'findq') { S.q = e.target.value; paintResults(); } });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'findForm') {
      e.preventDefault();
      var name = S.q.trim();
      if (name.length < 2 || !S.live || !S.center) return paintResults();
      if (e.target.querySelector('input')) e.target.querySelector('input').blur();
      return findByName(name);
    }
    if (e.target.id !== 'zoneForm') return;
    e.preventDefault();
    var q = $('#zoneq').value.trim(), msg = $('#zonemsg');
    if (q.length < 2) { msg.textContent = 'Escriba al menos dos letras.'; return; }
    if (!S.live) { msg.textContent = 'La búsqueda por nombre se activa con los datos reales. Por ahora, elija una zona de la lista.'; return; }
    msg.textContent = 'Buscando…';
    api('geocode?q=' + encodeURIComponent(q) + '&lang=' + lang).then(function (r) { return r.json(); }).then(function (j) {
      zoneResults = j.zones || [];
      $('.sheet-in', sheet).innerHTML = zoneSheet(zoneResults, zoneResults.length ? 'Elija la zona correcta:' : 'No se encontró esa zona. Pruebe con otro nombre.');
      $('#zoneq').value = q;
    }).catch(function () { msg.textContent = 'No se pudo buscar. Revise la conexión.'; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sheet.hidden) closeSheet();
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && S.sheetKind === 'detail') { var g = $('#gal'); if (g) g.scrollBy({ left: (e.key === 'ArrowLeft' ? -1 : 1) * g.clientWidth * 0.86, behavior: 'smooth' }); }
  });
  // Si una foto no carga, se oculta en vez de mostrar el ícono de imagen rota.
  document.addEventListener('error', function (e) {
    var t = e.target; if (!t || t.tagName !== 'IMG') return;
    var fig = t.closest('figure'); if (fig) fig.remove(); else t.style.display = 'none';
    var g = $('#gal'); if (g && !g.children.length) g.parentNode.remove();
  }, true);
  window.addEventListener('popstate', function () { closeSheet(true); });
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); S.installEvt = e; });
  // Al volver a la app después de un rato, se actualiza la ubicación real.
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && S.center && S.center.source === 'gps' && Date.now() - S.lastFix > 3 * 60000 && sheet.hidden) locate();
  });

  var start = (location.hash || '').slice(1);
  if (start === 'favoritos' || start === 'ya-fui') S.tab = start;
  window.__sinpan = S;
  init();
})();
