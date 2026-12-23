// GENERADO por scripts/build-edge.js a partir de api/place.js. No editar aquí.
import __d0 from './m_lib.mjs';
const __deps = {"./_lib.js": __d0};
const require = (p) => __deps[p];
const module = { exports: {} };
const process = { env: new Proxy({}, { get: (_, k) => Deno.env.get(String(k)) || '' }) };
'use strict';
const L = require('./_lib.js');

// GET /api/place?id=PLACE_ID&lang=es -> ficha completa (para abrir un favorito sin buscar de nuevo)
module.exports = async (req, res) => {
  const q = L.query(req), id = q.id || '';
  const lang = /^[a-z]{2}(-[A-Za-z]{2})?$/.test(q.lang || '') ? q.lang : 'es';
  if (!L.KEY()) return L.send(res, 503, { error: 'sin_llave' });
  if (!/^[\w-]{10,200}$/.test(id)) return L.send(res, 400, { error: 'id_invalido' });
  try {
    const g = await L.google('places/' + encodeURIComponent(id) + '?languageCode=' + lang, { fieldMask: L.FIELDS.join(',') });
    const p = await L.classify(L.normalize(g), true);
    L.send(res, 200, { place: p });
  } catch (e) { L.send(res, e.status === 404 ? 404 : 502, { error: 'google', message: e.message }); }
};

export default module.exports;
