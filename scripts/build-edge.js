'use strict';
/* Genera la función de Supabase (supabase/functions/sinpan) a partir del MISMO código de api/ y public/js.
   Así hay una sola versión de la lógica.   Uso:  node scripts/build-edge.js */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'supabase/functions/sinpan');
fs.mkdirSync(OUT, { recursive: true });
const MODS = [
  ['public/js/config.js', 'm_config.mjs', {}],
  ['public/js/classify.js', 'm_classify.mjs', {}],
  ['api/_lib.js', 'm_lib.mjs', { '../public/js/config.js': 'm_config.mjs', '../public/js/classify.js': 'm_classify.mjs' }],
  ['api/config.js', 'm_api_config.mjs', { './_lib.js': 'm_lib.mjs' }],
  ['api/nearby.js', 'm_api_nearby.mjs', { './_lib.js': 'm_lib.mjs' }],
  ['api/place.js', 'm_api_place.mjs', { './_lib.js': 'm_lib.mjs' }],
  ['api/photo.js', 'm_api_photo.mjs', { './_lib.js': 'm_lib.mjs' }],
  ['api/geocode.js', 'm_api_geocode.mjs', { './_lib.js': 'm_lib.mjs' }],
  ['api/search.js', 'm_api_search.mjs', { './_lib.js': 'm_lib.mjs' }]
];
for (const [src, out, deps] of MODS) {
  const code = fs.readFileSync(path.join(ROOT, src), 'utf8');
  const names = Object.keys(deps);
  const head = '// GENERADO por scripts/build-edge.js a partir de ' + src + '. No editar aquí.\n'
    + names.map((d, i) => 'import __d' + i + " from './" + deps[d] + "';").join('\n') + '\n'
    + 'const __deps = {' + names.map((d, i) => JSON.stringify(d) + ': __d' + i).join(', ') + '};\n'
    + 'const require = (p) => __deps[p];\nconst module = { exports: {} };\n'
    + 'const process = { env: new Proxy({}, { get: (_, k) => Deno.env.get(String(k)) || \'\' }) };\n';
  fs.writeFileSync(path.join(OUT, out), head + code + '\nexport default module.exports;\n');
}
console.log('Función generada en', path.relative(ROOT, OUT));
