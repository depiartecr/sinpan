// GENERADO por scripts/build-edge.js a partir de api/_lib.js. No editar aquí.
import __d0 from './m_config.mjs';
import __d1 from './m_classify.mjs';
const __deps = {"../public/js/config.js": __d0, "../public/js/classify.js": __d1};
const require = (p) => __deps[p];
const module = { exports: {} };
const process = { env: new Proxy({}, { get: (_, k) => Deno.env.get(String(k)) || '' }) };
/* Sinpan — utilidades del servidor. La llave de Google vive solo aquí (variable de entorno). */
'use strict';
const cfg = require('../public/js/config.js');
const C = require('../public/js/classify.js');

// SINPAN_GOOGLE_KEY es el nombre que se usa en Supabase (proyecto compartido con SIAMO, para no chocar con otros secretos).
const KEY = () => process.env.SINPAN_GOOGLE_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
const BASE = 'https://places.googleapis.com/v1/';

// Campos verificados contra la documentación de Places API (New): reviews, photos, websiteUri,
// regularOpeningHours y currentOpeningHours existen; no hay ningún campo de "sin gluten" ni "kosher".
const FIELDS = ['id', 'displayName', 'formattedAddress', 'shortFormattedAddress', 'location', 'rating', 'userRatingCount',
  'types', 'primaryTypeDisplayName', 'businessStatus', 'googleMapsUri', 'websiteUri', 'nationalPhoneNumber',
  'internationalPhoneNumber', 'regularOpeningHours.weekdayDescriptions', 'currentOpeningHours.openNow',
  'currentOpeningHours.weekdayDescriptions', 'photos', 'reviews', 'editorialSummary'];

/* Caché en memoria (por instancia del servidor). */
const cache = new Map();
function cget(k) { const e = cache.get(k); if (!e) return null; if (e.exp < Date.now()) { cache.delete(k); return null; } return e.v; }
function cset(k, v, ttlMs) { if (cache.size > 3000) cache.clear(); cache.set(k, { v, exp: Date.now() + ttlMs }); return v; }

function send(res, status, obj, cacheSeconds) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheSeconds ? 'public, max-age=' + cacheSeconds : 'no-store');
  res.end(JSON.stringify(obj));
}
function query(req) { return Object.fromEntries(new URL(req.url, 'http://x').searchParams); }

async function google(path, { method = 'GET', body, fieldMask } = {}) {
  const r = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': KEY(), 'X-Goog-FieldMask': fieldMask },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(9000)
  });
  if (!r.ok) {
    let msg = ''; try { msg = (await r.json()).error.message; } catch (e) { /* sin detalle */ }
    throw Object.assign(new Error('Google respondió ' + r.status + (msg ? ': ' + msg : '')), { status: r.status });
  }
  return r.json();
}

function normalize(g) {
  const hours = (g.currentOpeningHours && g.currentOpeningHours.weekdayDescriptions) || (g.regularOpeningHours && g.regularOpeningHours.weekdayDescriptions) || [];
  return {
    id: g.id,
    name: (g.displayName && g.displayName.text) || '',
    kind: (g.primaryTypeDisplayName && g.primaryTypeDisplayName.text) || '',
    types: g.types || [],
    summary: (g.editorialSummary && g.editorialSummary.text) || '',
    address: g.shortFormattedAddress || g.formattedAddress || '',
    lat: g.location ? g.location.latitude : null,
    lng: g.location ? g.location.longitude : null,
    rating: g.rating || 0,
    reviewCount: g.userRatingCount || 0,
    businessStatus: g.businessStatus || 'OPERATIONAL',
    phone: g.internationalPhoneNumber || g.nationalPhoneNumber || null,
    website: g.websiteUri || null,
    menuUrl: null,
    mapsUrl: g.googleMapsUri || null,
    openNow: g.currentOpeningHours && typeof g.currentOpeningHours.openNow === 'boolean' ? g.currentOpeningHours.openNow : null,
    hours,
    photos: (g.photos || []).slice(0, 8).map(ph => {
      const a = (ph.authorAttributions || [])[0] || {};
      return { name: ph.name, credit: a.displayName || '', creditUrl: a.uri || '' }; // la app pide la imagen a /photo con este nombre
    }),
    reviews: (g.reviews || []).map(r => ({
      author: (r.authorAttribution && r.authorAttribution.displayName) || 'Usuario de Google',
      authorUrl: (r.authorAttribution && r.authorAttribution.uri) || '',
      rating: r.rating || 0,
      when: r.relativePublishTimeDescription || '',
      text: (r.text && r.text.text) || (r.originalText && r.originalText.text) || '',
      original: (r.originalText && r.originalText.text) || '',
      url: r.googleMapsUri || ''
    })).filter(r => r.text)
  };
}

/* ---------- Lectura del sitio del restaurante ---------- */
function safeUrl(u) {
  try {
    const url = new URL(u);
    if (!/^https?:$/.test(url.protocol)) return null;
    const h = url.hostname.toLowerCase();
    if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || !h.includes('.')) return null;
    if (/^(\d+\.){3}\d+$/.test(h) || h.includes(':')) return null; // sin IP directas
    return url;
  } catch (e) { return null; }
}
async function get(url, ms) {
  const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(ms), headers: { 'User-Agent': 'SinpanBot/1.0 (app personal de restaurantes)', 'Accept': 'text/html,text/plain' } });
  if (!r.ok) throw new Error('http ' + r.status);
  if (!safeUrl(r.url)) throw new Error('redirección no permitida');
  return { type: r.headers.get('content-type') || '', text: (await r.text()).slice(0, 400000), url: r.url };
}
function htmlToText(html) {
  return html.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (m, d) => String.fromCharCode(+d))
    .replace(/&(aacute|eacute|iacute|oacute|uacute|ntilde);/g, (m, n) => ({ aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ' }[n]))
    .replace(/\s+/g, ' ').trim();
}
async function robotsAllows(origin) {
  try {
    const r = await get(origin + '/robots.txt', 2000);
    let star = false, blocked = false;
    r.text.split(/\r?\n/).forEach(line => {
      const m = /^\s*(user-agent|disallow)\s*:\s*(.*?)\s*$/i.exec(line); if (!m) return;
      if (m[1].toLowerCase() === 'user-agent') star = m[2] === '*' || /sinpan/i.test(m[2]);
      else if (star && m[2] === '/') blocked = true;
    });
    return !blocked;
  } catch (e) { return true; }
}
async function readSite(website) {
  const out = { siteText: '', menuUrl: null };
  const url = safeUrl(website); if (!url) return out;
  if (!(await robotsAllows(url.origin))) return out; // el sitio pide no ser leído por robots
  let home;
  try { home = await get(url.href, 3500); } catch (e) { return out; }
  if (!/html/i.test(home.type)) return out;
  out.siteText = htmlToText(home.text);
  const re = /<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi; let m;
  while ((m = re.exec(home.text))) {
    if (!/men[uú]|carta|\bmenu\b|men%C3%BA/i.test(m[1] + ' ' + htmlToText(m[2]))) continue;
    let link; try { link = safeUrl(new URL(m[1], home.url).href); } catch (e) { link = null; }
    if (!link) continue;
    out.menuUrl = link.href;
    if (link.hostname === new URL(home.url).hostname && !/\.(pdf|jpe?g|png|webp)(\?|$)/i.test(link.pathname) && link.href !== home.url) {
      try { const mp = await get(link.href, 3000); if (/html/i.test(mp.type)) out.siteText += ' ' + htmlToText(mp.text); } catch (e) { /* menú no legible */ }
    }
    break;
  }
  out.siteText = out.siteText.slice(0, 30000);
  return out;
}

/* Clasifica un lugar. Lo caro (leer el sitio del restaurante) se guarda 24 h por place_id.
   Las políticas de Google solo permiten guardar el place_id, así que las reseñas y demás datos de
   Google NO se guardan: la etiqueta se recalcula en cada consulta (es solo CPU, no cuesta). */
async function classify(place, withSite) {
  let site = cget('site:' + place.id);
  if (!site) {
    site = { siteText: '', menuUrl: null };
    if (withSite && place.website) {
      try { site = await Promise.race([readSite(place.website), new Promise(r => setTimeout(() => r(site), 7000))]); } catch (e) { /* sin sitio */ }
      cset('site:' + place.id, site, 24 * 3600e3);
    }
  }
  place.siteText = site.siteText; place.menuUrl = site.menuUrl;
  place.analysis = C.analyze(place, cfg);
  delete place.siteText;
  return place;
}

async function pool(items, size, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => { while (i < items.length) { const it = items[i++]; await fn(it); } }));
}

module.exports = { cfg, C, KEY, FIELDS, google, normalize, classify, pool, cget, cset, send, query, readSite, htmlToText, safeUrl };

export default module.exports;
