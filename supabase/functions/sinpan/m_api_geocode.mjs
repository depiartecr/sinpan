// GENERADO por scripts/build-edge.js a partir de api/geocode.js. No editar aquí.
import __d0 from './m_lib.mjs';
const __deps = {"./_lib.js": __d0};
const require = (p) => __deps[p];
const module = { exports: {} };
const process = { env: new Proxy({}, { get: (_, k) => Deno.env.get(String(k)) || '' }) };
'use strict';
const L = require('./_lib.js');

// GET /api/geocode?q=Barrio Escalante -> hasta 5 zonas con coordenadas, para "Elegir zona"
module.exports = async (req, res) => {
  const q = L.query(req), text = (q.q || '').trim().slice(0, 120);
  const lang = /^[a-z]{2}(-[A-Za-z]{2})?$/.test(q.lang || '') ? q.lang : 'es';
  if (!L.KEY()) return L.send(res, 503, { error: 'sin_llave' });
  if (text.length < 2) return L.send(res, 400, { error: 'texto_muy_corto' });
  try {
    const g = await L.google('places:searchText', { method: 'POST', body: { textQuery: text, languageCode: lang, pageSize: 5 }, fieldMask: 'places.displayName,places.formattedAddress,places.location' });
    const zones = (g.places || []).filter(p => p.location).map(p => ({ label: [p.displayName && p.displayName.text, p.formattedAddress].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(' · '), lat: p.location.latitude, lng: p.location.longitude }));
    L.send(res, 200, { zones });
  } catch (e) { L.send(res, 502, { error: 'google', message: e.message }); }
};

export default module.exports;
