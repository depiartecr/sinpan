'use strict';
// Pruebas del clasificador con los datos de prueba:  node test/classify.test.js
const assert = require('assert');
const cfg = require('../public/js/config.js'), C = require('../public/js/classify.js'), DEMO = require('../public/js/demo-data.js');
const center = { lat: 9.9281, lng: -84.0907 };
const places = DEMO.build(center, new Date('2026-12-23T13:00:00'));
const by = {}; places.forEach(p => { p.analysis = C.analyze(p, cfg); by[p.id] = p; });
const exp = {
  'demo-espiga': ['dedicated', 'apto'], 'demo-tamar': ['menu', 'certified'], 'demo-raiz': ['dedicated', 'apto'],
  'demo-olivo': ['options', 'apto'], 'demo-luce': ['menu', 'apto'], 'demo-hummus': ['options', 'apto'],
  'demo-jacaranda': ['options', 'unknown'], 'demo-kumo': ['options', 'unknown'], 'demo-noa': ['options', 'pocas'], 'demo-bahia': ['menu', 'apto']
};
const hidden = { 'demo-almendra': 'sin_evidencia', 'demo-mar': 'mariscos', 'demo-rapido': 'chatarra', 'demo-luna': 'calificacion' };
for (const id in exp) {
  const a = by[id].analysis;
  console.log(id.padEnd(16), (a.gluten.label + ' [' + a.gluten.certainty + '] ' + a.gluten.source).padEnd(78), '|', a.kosher.label, '[' + a.kosher.certainty + ']', a.kosher.source, '·', a.kosher.note);
  assert.strictEqual(a.screen.excluded, false, id + ' no debería ocultarse');
  assert.strictEqual(a.gluten.level, exp[id][0], id + ' gluten');
  assert.strictEqual(a.kosher.level, exp[id][1], id + ' kosher');
  assert.ok(a.gluten.source && a.gluten.snippets.length, id + ' debe citar su fuente');
}
for (const id in hidden) { assert.strictEqual(by[id].analysis.screen.code, hidden[id], id); console.log(id.padEnd(16), 'oculto:', by[id].analysis.screen.reason); }
assert.ok(/Comunidad Hebrea/.test(by['demo-tamar'].analysis.kosher.body), 'debe indicar quién supervisa');

// Casos sueltos: negaciones y falsos positivos
const g = t => C.analyzeGluten({ name: 'X', reviews: [{ text: t }] }).level;
assert.strictEqual(g('No tienen opciones sin gluten, una lástima.'), 'none');
assert.strictEqual(g("They don't have any gluten free options."), 'none');
assert.strictEqual(g('My gf loved the pasta.'), 'none');
assert.strictEqual(g('Great GF options and a dedicated gluten-free kitchen.'), 'menu'); // una sola reseña no basta para "100%"
assert.strictEqual(g('Tienen menú para celíacos.'), 'menu');
assert.strictEqual(g('Cute cafe, very gluten friendly staff.'), 'options');
assert.strictEqual(g('Not gluten friendly at all, they have nothing.'), 'none');
assert.strictEqual(C.screen({ name: 'Cafetería La Mancha', types: ['cafe', 'coffee_shop'], rating: 4.7, reviewCount: 300 }, cfg).excluded, false, 'las cafeterías no se excluyen');
const man = C.analyze({ name: 'Furca Restaurante', types: ['restaurant'], rating: 4.6, reviewCount: 800, reviews: [{ text: 'Muy buena carne.' }] }, cfg);
assert.strictEqual(man.screen.excluded, false); assert.strictEqual(man.gluten.level, 'options'); assert.ok(/a mano/.test(man.gluten.source));
const k = t => C.analyzeKosher({ name: 'X', types: [], reviews: [{ text: t }] }, cfg).level;
assert.strictEqual(k('No es kosher, ojo.'), 'unknown');
assert.strictEqual(k('La hamburguesa es buenísima.'), 'unknown'); // "ham" no debe contar dentro de hamburguesa
assert.strictEqual(C.screen({ name: "McDonald's Escazú", types: ['restaurant'], rating: 4.5, reviewCount: 900 }, cfg).code, 'chatarra');
assert.strictEqual(C.screen({ name: 'Marisquería El Puerto', types: ['restaurant'], rating: 4.8, reviewCount: 900 }, cfg).code, 'mariscos');

const r = C.rank(places, center, 3, cfg);
assert.ok(r.shown.length >= 6 && r.shown[r.shown.length - 1].id === 'demo-noa', '"Pocas opciones" va al final');
assert.ok(r.shown.every(p => p.distanceKm <= 3));
console.log('\nOrden a 3 km:', r.shown.map(p => p.name).join(' > '));
console.log('OK: clasificador');
