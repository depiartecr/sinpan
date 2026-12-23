'use strict';
/* Prepara la carpeta docs/ que publica GitHub Pages: la app (public/) apuntando a la función de Supabase.
   Uso:  node scripts/build-pages.js https://<ref>.supabase.co/functions/v1/sinpan/ <llave publicable>
   Sin argumentos: publica la app con datos de prueba (sin servidor). */
const fs = require('fs'), path = require('path');
const [base, key] = process.argv.slice(2);
const demo = !base && !key;
if (!demo && (!/^https:\/\/.+\/$/.test(base || '') || !key)) { console.error('Faltan la dirección de la función (terminada en /) y la llave publicable.'); process.exit(1); }
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'docs');
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'public'), OUT, { recursive: true });
const f = path.join(OUT, 'js/config.js');
if (!demo) {
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace("apiBase: 'api/'", 'apiBase: ' + JSON.stringify(base)).replace("apiKey: ''", 'apiKey: ' + JSON.stringify(key));
  if (!s.includes(base) || !s.includes(key)) { console.error('No se pudo configurar config.js'); process.exit(1); }
  fs.writeFileSync(f, s);
}
// Sello de versión: obliga a los teléfonos a bajar los archivos nuevos en cada publicación.
const stamp = Date.now().toString(36);
const html = path.join(OUT, 'index.html');
fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace(/(src|href)="((?:js|css)\/[\w.-]+)"/g, '$1="$2?v=' + stamp + '"'));
const sw = path.join(OUT, 'sw.js');
fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace("'sinpan-v1'", "'sinpan-" + stamp + "'"));
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log(demo ? 'Listo: docs/ con datos de prueba' : 'Listo: docs/ apunta a ' + base);
