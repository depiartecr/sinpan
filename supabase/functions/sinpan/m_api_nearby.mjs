// GENERADO por scripts/build-edge.js a partir de api/nearby.js. No editar aquí.
import __d0 from './m_lib.mjs';
const __deps = {"./_lib.js": __d0};
const require = (p) => __deps[p];
const module = { exports: {} };
const process = { env: new Proxy({}, { get: (_, k) => Deno.env.get(String(k)) || '' }) };
'use strict';
const L = require('./_lib.js');

// GET /api/nearby?lat=..&lng=..&radius=3&lang=es  -> restaurantes cercanos ya clasificados
module.exports = async (req, res) => {
  const q = L.query(req), lat = +q.lat, lng = +q.lng;
  const radiusKm = Math.min(10, Math.max(0.5, +q.radius || L.cfg.defaultRadiusKm));
  const lang = /^[a-z]{2}(-[A-Za-z]{2})?$/.test(q.lang || '') ? q.lang : 'es';
  if (!L.KEY()) return L.send(res, 503, { error: 'sin_llave', message: 'Falta GOOGLE_MAPS_API_KEY en el servidor.' });
  if (!(Math.abs(lat) <= 90) || !(Math.abs(lng) <= 180) || (lat === 0 && lng === 0)) return L.send(res, 400, { error: 'ubicacion_invalida' });

  const center = { lat, lng };
  const fieldMask = L.FIELDS.map(f => 'places.' + f).join(',');
  const body = t => ({ textQuery: t, languageCode: lang, pageSize: 20, locationBias: { circle: { center: { latitude: lat, longitude: lng }, radius: radiusKm * 1000 } } });
  const results = await Promise.allSettled(L.cfg.searchQueries.map(t => L.google('places:searchText', { method: 'POST', body: body(t), fieldMask })));
  const ok = results.filter(r => r.status === 'fulfilled');
  if (!ok.length) return L.send(res, 502, { error: 'google', message: results[0].reason.message });

  const byId = new Map();
  ok.forEach(r => (r.value.places || []).forEach(g => { if (g.id && g.location && !byId.has(g.id)) byId.set(g.id, L.normalize(g)); }));
  // Lugares de la lista manual (config.manualGlutenOptions) que las búsquedas generales no trajeron:
  // se buscan por nombre. La búsqueda de solo identificadores y la consulta de ubicación son de los niveles
  // gratuitos de Google; la ficha completa solo se pide si el lugar está dentro del radio.
  const have = n => [...byId.values()].some(p => L.C.fold(p.name).includes(L.C.fold(n)));
  await Promise.all((L.cfg.manualGlutenOptions || []).filter(n => !have(n)).map(async n => {
    try {
      const ids = await L.google('places:searchText', { method: 'POST', fieldMask: 'places.id', body: { textQuery: n + ' restaurante', languageCode: lang, pageSize: 3, locationBias: { circle: { center: { latitude: lat, longitude: lng }, radius: radiusKm * 1000 } } } });
      for (const it of (ids.places || []).slice(0, 2)) {
        if (!it.id || byId.has(it.id)) continue;
        const loc = await L.google('places/' + encodeURIComponent(it.id), { fieldMask: 'id,location' });
        if (!loc.location || L.C.haversineKm(center, { lat: loc.location.latitude, lng: loc.location.longitude }) > radiusKm) continue;
        const g = await L.google('places/' + encodeURIComponent(it.id) + '?languageCode=' + lang, { fieldMask: L.FIELDS.join(',') });
        if (g.id && g.location && L.C.fold((g.displayName && g.displayName.text) || '').includes(L.C.fold(n))) byId.set(g.id, L.normalize(g));
      }
    } catch (e) { /* si falla un lugar manual, la búsqueda general sigue */ }
  }));
  const inRange = [...byId.values()].filter(p => L.C.haversineKm(center, p) <= radiusKm);

  // Primero los filtros baratos (chatarra, mariscos, calificación); el sitio web solo se lee para los que pasan.
  const candidates = [], rejected = [];
  inRange.forEach(p => { const s = L.C.screen(p, L.cfg); if (s.excluded) { p.analysis = { screen: s, gluten: null, kosher: null }; rejected.push(p); } else candidates.push(p); });
  candidates.sort((a, b) => L.C.haversineKm(center, a) - L.C.haversineKm(center, b));
  await L.pool(candidates, 8, async p => { await L.classify(p, candidates.indexOf(p) < L.cfg.maxSiteLookups); });

  const slim = p => ({ id: p.id, name: p.name, kind: p.kind, lat: p.lat, lng: p.lng, rating: p.rating, reviewCount: p.reviewCount, types: p.types, analysis: p.analysis });
  const payload = { places: candidates.concat(rejected.map(slim)), fetchedAt: new Date().toISOString() };
  L.send(res, 200, payload); // sin caché: el contenido de Google no se almacena
};

export default module.exports;
