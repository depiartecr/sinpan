'use strict';
// Prueba las funciones del servidor contra un Google simulado:  node test/api.test.js
process.env.GOOGLE_MAPS_API_KEY = 'prueba';
require('./mock-google.js');
const assert = require('assert');
function call(name, qs) {
  return new Promise(resolve => {
    const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { resolve({ status: this.statusCode, headers: this.headers, body: b ? JSON.parse(b) : null }); } };
    Promise.resolve(require('../api/' + name + '.js')({ url: '/api/' + name + '?' + qs }, res)).catch(e => resolve({ status: 500, body: { message: e.message } }));
  });
}
(async () => {
  let r = await call('config', ''); assert.strictEqual(r.body.live, true); assert.strictEqual(r.body.mapsKey, '');
  r = await call('nearby', 'lat=9.9281&lng=-84.0907&radius=3&lang=es');
  assert.strictEqual(r.status, 200, JSON.stringify(r.body));
  const by = {}; r.body.places.forEach(p => by[p.name] = p);
  console.log(r.body.places.map(p => p.name + ' -> ' + (p.analysis.screen.excluded ? 'OCULTO (' + p.analysis.screen.code + ')' : p.analysis.gluten.label + ' / ' + p.analysis.kosher.label + ' [' + p.analysis.gluten.source + ']')).join('\n'));
  assert.ok(!by['Lejos Gluten Free'], 'fuera del radio no se devuelve');
  assert.strictEqual(by['KFC Centro'].analysis.screen.code, 'chatarra');
  assert.strictEqual(by['Ostrería del Puerto'].analysis.screen.code, 'mariscos');
  assert.strictEqual(by['La Fonda'].analysis.screen.code, 'sin_evidencia');
  const t = by['Tierra Sana Gluten Free Bakery'];
  assert.strictEqual(t.analysis.gluten.level, 'dedicated'); assert.ok(/sitio/.test(t.analysis.gluten.source));
  assert.strictEqual(t.menuUrl, 'http://tierrasana.test/menu', 'detecta el enlace al menú');
  assert.strictEqual(t.analysis.kosher.level, 'apto', 'lee el menú del sitio; el texto dentro de <script> no cuenta');
  assert.ok(!('siteText' in t), 'el texto del sitio no se envía al navegador');
  assert.ok(/^places\/[\w-]+\/photos\//.test(t.photos[0].name) && !JSON.stringify(r.body).includes('prueba'), 'la llave nunca sale del servidor');
  const f = by['Furca'];
  assert.ok(f && f.analysis.gluten.level === 'options' && /a mano/.test(f.analysis.gluten.source), 'los lugares de la lista manual se buscan por nombre y se muestran');
  const s = by['Shalom Grill'];
  assert.strictEqual(s.analysis.kosher.level, 'certified'); assert.ok(/Rabinato de Prueba/.test(s.analysis.kosher.body)); assert.strictEqual(s.analysis.gluten.level, 'menu');
  const v = by['Verde Vivo'];
  assert.strictEqual(v.analysis.gluten.level, 'options', 'respeta robots.txt: no lee el sitio que lo prohíbe');
  assert.strictEqual(v.analysis.kosher.level, 'apto');
  assert.strictEqual(r.headers['Cache-Control'], 'no-store', 'el contenido de Google no se guarda en caché');
  const g1 = global.__mockCalls.length, s1 = global.__siteCalls.length;
  r = await call('nearby', 'lat=9.9281&lng=-84.0907&radius=3&lang=es');
  assert.ok(global.__mockCalls.length > g1, 'Google se consulta de nuevo (no se almacena su contenido)');
  assert.strictEqual(global.__siteCalls.length, s1, 'los sitios de los restaurantes sí salen de la caché');
  assert.strictEqual(r.body.places.find(p => p.name === 'Tierra Sana Gluten Free Bakery').analysis.gluten.level, 'dedicated');
  r = await call('place', 'id=ChIJmock00000002'); assert.strictEqual(r.body.place.name, 'Shalom Grill'); assert.strictEqual(r.body.place.analysis.kosher.level, 'certified');
  r = await call('place', 'id=../../etc'); assert.strictEqual(r.status, 400);
  r = await call('photo', 'name=places/ChIJmock00000001/photos/AAA111&w=600'); assert.strictEqual(r.status, 200); assert.ok(/^https:\/\/lh3/.test(r.body.uri));
  r = await call('photo', 'name=https://evil.test/x'); assert.strictEqual(r.status, 400);
  r = await call('search', 'q=La%20Fonda&lat=9.9281&lng=-84.0907'); assert.strictEqual(r.body.places[0].analysis.screen.code, 'sin_evidencia', 'la búsqueda por nombre explica por qué un lugar no sale');
  r = await call('search', 'q=Shalom&lat=9.9281&lng=-84.0907'); assert.strictEqual(r.body.places[0].analysis.kosher.level, 'certified');
  r = await call('geocode', 'q=Escazu'); assert.strictEqual(r.body.zones[0].lat, 9.92);
  r = await call('nearby', 'lat=abc&lng=1'); assert.strictEqual(r.status, 400);
  process.env.GOOGLE_MAPS_API_KEY = '';
  r = await call('nearby', 'lat=9.9&lng=-84&radius=3'); assert.strictEqual(r.status, 503);
  r = await call('config', ''); assert.strictEqual(r.body.live, false);
  console.log('OK: servidor');
})().catch(e => { console.error('FALLO:', e.message); process.exit(1); });
