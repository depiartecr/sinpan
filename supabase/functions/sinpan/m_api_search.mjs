// GENERADO por scripts/build-edge.js a partir de api/search.js. No editar aquí.
import __d0 from './m_lib.mjs';
const __deps = {"./_lib.js": __d0};
const require = (p) => __deps[p];
const module = { exports: {} };
const process = { env: new Proxy({}, { get: (_, k) => Deno.env.get(String(k)) || '' }) };
'use strict';
const L = require('./_lib.js');

// GET /api/search?q=Furca&lat=..&lng=..  -> hasta 5 lugares con ese nombre cerca de la zona, ya clasificados.
// Devuelve también los que no cumplen las reglas, con el motivo, para poder explicar por qué no salen en la lista.
// Cada llamada es una sola solicitud de Text Search a Google (más la lectura de los sitios web de los resultados,
// que no tiene costo). El radio de 30 km es solo una preferencia de cercanía: Google puede devolver lugares más lejanos
// si el nombre coincide mejor. Solo se devuelven lugares de comida (restaurantes, cafés, panaderías y similares).
module.exports = async (req, res) => {
  const q = L.query(req), text = (q.q || '').trim().slice(0, 80), lat = +q.lat, lng = +q.lng;
  const lang = /^[a-z]{2}(-[A-Za-z]{2})?$/.test(q.lang || '') ? q.lang : 'es';
  if (!L.KEY()) return L.send(res, 503, { error: 'sin_llave' });
  if (text.length < 2) return L.send(res, 400, { error: 'texto_muy_corto' });
  const body = { textQuery: text, languageCode: lang, pageSize: 5 };
  if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat || lng)) body.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius: 30000 } };
  try {
    const g = await L.google('places:searchText', { method: 'POST', body, fieldMask: L.FIELDS.map(f => 'places.' + f).join(',') });
    const FOOD = /restaurant|cafe|coffee|bakery|bar$|food|meal|bistro|pizzeria|deli/;
    const places = (g.places || []).filter(p => p.id && p.location).map(L.normalize)
      .filter(p => (p.types || []).some(t => FOOD.test(t)));
    await L.pool(places, 5, async p => { await L.classify(p, true); });
    L.send(res, 200, { places });
  } catch (e) { L.send(res, 502, { error: 'google', message: e.message }); }
};

export default module.exports;
