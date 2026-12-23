// Prueba la función de Supabase bajo Node, con un sustituto de Deno y el Google simulado.  node test/edge.test.mjs
import assert from 'node:assert';
import { createRequire } from 'node:module';
process.env.GOOGLE_MAPS_API_KEY = 'prueba'; process.env.SINPAN_ORIGINS = 'https://ejemplo.github.io';
createRequire(import.meta.url)('./mock-google.js');
let handler;
globalThis.Deno = { env: { get: (k) => process.env[k] }, serve: (fn) => { handler = fn; } };
await import('../supabase/functions/sinpan/index.ts');
const B = 'https://x.supabase.co/functions/v1/sinpan/';
const get = (p, origin = 'https://ejemplo.github.io') => handler(new Request(B + p, { headers: origin ? { origin } : {} }));

let r = await handler(new Request(B + 'nearby', { method: 'OPTIONS', headers: { origin: 'https://ejemplo.github.io' } }));
assert.strictEqual(r.headers.get('access-control-allow-origin'), 'https://ejemplo.github.io');
r = await get('config'); assert.deepStrictEqual(await r.json(), { live: true, mapsKey: '' });
r = await get('nearby?lat=9.9281&lng=-84.0907&radius=3'); assert.strictEqual(r.status, 200);
const j = await r.json(); const t = j.places.find((p) => p.name.startsWith('Tierra Sana'));
assert.strictEqual(t.analysis.gluten.level, 'dedicated'); assert.strictEqual(j.places.find((p) => p.name === 'Shalom Grill').analysis.kosher.level, 'certified');
assert.strictEqual(r.headers.get('cache-control'), 'no-store'); assert.ok(!JSON.stringify(j).includes('prueba'));
r = await get('photo?name=' + encodeURIComponent(t.photos[0].name)); assert.ok(/^https:\/\/lh3/.test((await r.json()).uri));
r = await get('place?id=' + t.id); assert.strictEqual((await r.json()).place.name, t.name);
r = await get('geocode?q=Escazu'); assert.strictEqual((await r.json()).zones.length, 1);
r = await get('config', 'https://otro-sitio.com'); assert.strictEqual(r.status, 403, 'otros sitios no pueden usar la función');
r = await get('nada'); assert.strictEqual(r.status, 404);
let last; for (let i = 0; i < 45; i++) last = await get('geocode?q=Escazu');
assert.strictEqual(last.status, 429, 'tope de búsquedas por dispositivo');
console.log('OK: función de Supabase');
