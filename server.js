/* Sinpan — servidor mínimo sin dependencias. Sirve la app (public/) y las funciones (/api/*).
   Uso local:  node server.js   ->  http://localhost:3000
   En Vercel no se usa: allí cada archivo de api/ es una función serverless. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');

// Lee .env si existe (KEY=valor por línea)
try {
  fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(l => {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(l); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  });
} catch (e) { /* sin .env: modo de prueba */ }

const PUB = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const API = { config: 1, nearby: 1, place: 1, photo: 1, geocode: 1, search: 1 };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const api = /^\/api\/([a-z]+)$/.exec(url.pathname);
  if (api) {
    if (!API[api[1]]) { res.statusCode = 404; return res.end('{}'); }
    try { return await require('./api/' + api[1] + '.js')(req, res); }
    catch (e) { console.error(e); res.statusCode = 500; res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify({ error: 'servidor', message: e.message })); }
  }
  let file = path.normalize(path.join(PUB, decodeURIComponent(url.pathname)));
  if (!file.startsWith(PUB)) { res.statusCode = 403; return res.end(); }
  if (url.pathname.endsWith('/')) file = path.join(file, 'index.html');
  fs.readFile(file, (err, buf) => {
    if (err) { res.statusCode = 404; return res.end('No encontrado'); }
    res.setHeader('Content-Type', MIME[path.extname(file)] || 'application/octet-stream');
    res.setHeader('Cache-Control', /sw\.js$|index\.html$/.test(file) ? 'no-cache' : 'public, max-age=3600');
    res.end(buf);
  });
}).listen(process.env.PORT || 3000, () => console.log('Sinpan en http://localhost:' + (process.env.PORT || 3000) + (process.env.GOOGLE_MAPS_API_KEY ? ' (datos reales)' : ' (datos de prueba: falta GOOGLE_MAPS_API_KEY)')));
