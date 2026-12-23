// Sinpan — función de Supabase. Atiende /config, /nearby, /place, /photo, /geocode y /search.
// La llave de Google vive aquí como secreto (GOOGLE_MAPS_API_KEY) y nunca llega al navegador.
// Los archivos m_*.mjs se generan con: node scripts/build-edge.js
import config from './m_api_config.mjs';
import nearby from './m_api_nearby.mjs';
import place from './m_api_place.mjs';
import photo from './m_api_photo.mjs';
import geocode from './m_api_geocode.mjs';
import search from './m_api_search.mjs';

const ROUTES = { config, nearby, place, photo, geocode, search };
// Sitios autorizados a usar esta función, separados por coma. Por defecto, el sitio de GitHub Pages de Sinpan.
// El secreto SINPAN_ORIGINS lo reemplaza (use * para permitir cualquiera).
const ORIGINS = (Deno.env.get('SINPAN_ORIGINS') || 'https://depiartecr.github.io').split(',').map((s) => s.trim()).filter(Boolean);
const LIMIT = { searches: 40, windowMs: 10 * 60 * 1000 }; // tope de búsquedas por dispositivo, para cuidar la cuota de Google
const hits = new Map();

function allowed(origin) { return ORIGINS.includes('*') || ORIGINS.includes(origin) || /^http:\/\/localhost(:\d+)?$/.test(origin); }
function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin && allowed(origin) ? origin : (ORIGINS[0] || '*'),
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Vary': 'Origin'
  };
}
function json(status, obj, headers) { return new Response(JSON.stringify(obj), { status, headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } }); }

Deno.serve(async (req) => {
  const origin = req.headers.get('origin') || '', h = cors(origin);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: h });
  if (req.method !== 'GET') return json(405, { error: 'metodo' }, h);
  if (origin && !allowed(origin)) return json(403, { error: 'origen_no_autorizado' }, h);

  const url = new URL(req.url), name = url.pathname.split('/').filter(Boolean).pop() || '';
  const fn = ROUTES[name];
  if (!fn) return json(404, { error: 'ruta' }, h);

  if (name === 'nearby' || name === 'place' || name === 'geocode' || name === 'search') {
    const ip = (req.headers.get('x-forwarded-for') || 'x').split(',')[0].trim(), now = Date.now();
    const list = (hits.get(ip) || []).filter((t) => now - t < LIMIT.windowMs);
    if (list.length >= LIMIT.searches) return json(429, { error: 'limite', message: 'Demasiadas búsquedas seguidas. Espere unos minutos.' }, h);
    list.push(now); hits.set(ip, list);
    if (hits.size > 5000) hits.clear();
  }

  return await new Promise((resolve) => {
    const headers = new Headers(h);
    const res = {
      statusCode: 200,
      setHeader(k, v) { headers.set(k, String(v)); },
      end(body) { resolve(new Response(body == null ? null : body, { status: this.statusCode, headers })); }
    };
    Promise.resolve(fn({ url: url.pathname + url.search }, res))
      .catch((e) => resolve(json(500, { error: 'servidor', message: String(e && e.message || e) }, h)));
  });
});
