// GENERADO por scripts/build-edge.js a partir de api/config.js. No editar aquí.
import __d0 from './m_lib.mjs';
const __deps = {"./_lib.js": __d0};
const require = (p) => __deps[p];
const module = { exports: {} };
const process = { env: new Proxy({}, { get: (_, k) => Deno.env.get(String(k)) || '' }) };
'use strict';
const { KEY, send } = require('./_lib.js');
// Le dice a la app si hay llave de Google configurada (datos reales) o no (datos de prueba).
// mapsKey es la llave de NAVEGADOR (pública por diseño, restringida por dominio) para dibujar el mapa de Google.
module.exports = (req, res) => send(res, 200, { live: !!KEY(), mapsKey: KEY() ? (process.env.SINPAN_GOOGLE_BROWSER_KEY || process.env.GOOGLE_MAPS_BROWSER_KEY || '') : '' });

export default module.exports;
