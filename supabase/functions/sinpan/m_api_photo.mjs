// GENERADO por scripts/build-edge.js a partir de api/photo.js. No editar aquí.
import __d0 from './m_lib.mjs';
const __deps = {"./_lib.js": __d0};
const require = (p) => __deps[p];
const module = { exports: {} };
const process = { env: new Proxy({}, { get: (_, k) => Deno.env.get(String(k)) || '' }) };
'use strict';
const L = require('./_lib.js');

// GET /api/photo?name=places/XXX/photos/YYY&w=900 -> { uri } con la dirección temporal de la foto, sin exponer la llave
// (con &redirect=1 redirige directo a la imagen)
module.exports = async (req, res) => {
  const q = L.query(req), name = q.name || '', w = Math.min(1600, Math.max(200, +q.w || 900));
  if (!L.KEY()) return L.send(res, 503, { error: 'sin_llave' });
  if (!/^places\/[\w-]+\/photos\/[\w-]+$/.test(name)) return L.send(res, 400, { error: 'foto_invalida' });
  try {
    let uri;
    {
      const r = await fetch('https://places.googleapis.com/v1/' + name + '/media?maxWidthPx=' + w + '&skipHttpRedirect=true', { headers: { 'X-Goog-Api-Key': L.KEY() }, signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error('foto ' + r.status);
      uri = (await r.json()).photoUri;
      if (!/^https:\/\//.test(uri || '')) throw new Error('foto sin dirección');
    }
    if (q.redirect) { res.statusCode = 302; res.setHeader('Location', uri); res.setHeader('Cache-Control', 'private, max-age=3600'); return res.end(); }
    L.send(res, 200, { uri });
  } catch (e) { L.send(res, 502, { error: 'foto', message: e.message }); }
};

export default module.exports;
