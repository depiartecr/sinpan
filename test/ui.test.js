'use strict';
// Prueba de la app en vista móvil (iPhone 390x844) con Chrome real.  node test/ui.test.js
const { chromium } = require(process.env.PW || 'playwright');
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.join(__dirname, '..'), SHOTS = path.join(__dirname, 'shots'), LF = process.env.LEAFLET_DIST || '';
fs.mkdirSync(SHOTS, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
function serve(port, env, args) { return spawn('node', (args || []).concat('server.js'), { cwd: ROOT, env: Object.assign({}, process.env, { PORT: port, GOOGLE_MAPS_API_KEY: '' }, env), stdio: 'ignore' }); }

// Sustituto mínimo de Google Maps JS para comprobar que la app lo usa bien (sin red no se puede cargar el real).
const GM_STUB = `window.__gm = { markers: [], key: new URL(document.currentScript.src).searchParams.get('key') };
window.google = { maps: {
  SymbolPath: { CIRCLE: 0 },
  Map: function (el, o) { this.el = el; this.o = o; el.setAttribute('data-gmap', '1'); this.fitBounds = function (b) { window.__gm.bounds = b; }; },
  Circle: function (o) { this.getBounds = function () { return { r: o.radius }; }; },
  Marker: function (o) { this.o = o; window.__gm.markers.push(this); this.addListener = function (ev, cb) { this.click = cb; }; },
  InfoWindow: function () { this.setContent = function (h) { this.h = h; }; this.open = function () { var d = document.getElementById('gminfo') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'gminfo', className: 'gm-style' })); d.innerHTML = this.h; }; }
} };
window[new URL(document.currentScript.src).searchParams.get('callback')]();`;

(async () => {
  const demo = serve(3100, {}), live = serve(3101, { GOOGLE_MAPS_API_KEY: 'prueba', GOOGLE_MAPS_BROWSER_KEY: 'navegador' }, ['-r', './test/mock-google.js']);
  await wait(900);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errors = [];
  async function page(opts) {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'es-CR', timezoneId: 'America/Costa_Rica' }, opts));
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push('pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) errors.push('console: ' + m.text()); });
    await p.route('**/*', r => {
      const u = r.request().url();
      if (u.startsWith('http://localhost')) return r.continue();
      if (LF && /leaflet\.min\.js/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.js'), contentType: 'text/javascript' });
      if (LF && /leaflet\.min\.css/.test(u)) return r.fulfill({ path: path.join(LF, 'leaflet.css'), contentType: 'text/css' });
      if (/googleusercontent\.com/.test(u)) return r.fulfill({ path: path.join(ROOT, 'public/icons/icon-512.png'), contentType: 'image/png' });
      if (/maps\.googleapis\.com\/maps\/api\/js/.test(u)) return r.fulfill({ contentType: 'text/javascript', body: GM_STUB });
      return r.abort();
    });
    return p;
  }
  const geo = { geolocation: { latitude: 9.9366, longitude: -84.1087, accuracy: 18 }, permissions: ['geolocation'] };

  // 1. Datos de prueba, con GPS
  let p = await page(geo);
  await p.goto('http://localhost:3100/');
  await p.waitForSelector('.card');
  assert.strictEqual(await p.locator('#demoBanner').isVisible(), true, 'aviso de datos de prueba');
  assert.ok((await p.locator('.loc').innerText()).includes('Ubicación actual'), 'usa el GPS');
  assert.strictEqual(await p.locator('.card').count(), 8, '8 lugares a 3 km');
  const first = await p.locator('.card').first().innerText();
  assert.ok(/100% sin gluten/.test(first), 'la etiqueta va primero: ' + first.slice(0, 60));
  assert.ok((await p.locator('.card').last().innerText()).includes('Pocas opciones'), 'pocas opciones al final');
  assert.ok((await p.locator('.hid').innerText()).includes('4 lugares ocultos'));
  await p.screenshot({ path: SHOTS + '/1-lista.png' });
  // desbordes horizontales
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sin desborde horizontal');

  await p.locator('[data-act=radius][data-r="1"]').click(); await p.waitForSelector('.count');
  await wait(400); const n1 = await p.locator('.card').count(); assert.ok(n1 >= 1 && n1 < 8, 'radio 1 km filtra: ' + n1);
  await p.locator('[data-act=radius][data-r="10"]').click(); await wait(500);
  assert.strictEqual(await p.locator('.card').count(), 10, '10 lugares a 10 km');
  await p.locator('#findq').fill('tamar'); assert.strictEqual(await p.locator('.card').count(), 1, 'el buscador filtra la lista'); assert.ok(await p.locator('#findq').evaluate(e => e === document.activeElement), 'no pierde el foco al escribir');
  await p.locator('#findq').fill('mar abierto'); assert.ok((await p.locator('#results').innerText()).includes('No sale en la lista'), 'explica por qué un lugar oculto no sale');
  await p.locator('#findq').fill('zzz'); assert.ok((await p.locator('#results').innerText()).includes('No está en la lista'));
  await p.locator('[data-act=clearq]').click(); assert.strictEqual(await p.locator('.card').count(), 10);
  await p.locator('[data-act=filter][data-f=kosher]').click(); assert.strictEqual(await p.locator('.card').count(), 1); assert.ok((await p.locator('.card h3').innerText()).includes('Casa Tamar'));
  await p.locator('[data-act=filter][data-f=kosher]').click();
  await p.locator('#orden').selectOption('distancia'); await wait(100);
  const d = await p.evaluate(() => window.__sinpan.shown.filter(x => x.analysis.kosher.level !== 'pocas').map(x => x.distanceKm));
  assert.ok(d.every((x, i) => !i || x >= d[i - 1]), 'orden por distancia');
  await p.locator('#orden').selectOption('recomendado');
  await p.locator('[data-act=radius][data-r="3"]').click(); await wait(500);

  // Ficha
  await p.locator('.card-main').nth(1).click(); await p.waitForSelector('.d-title');
  assert.strictEqual(await p.locator('.d-title').innerText(), 'Casa Tamar');
  const sheetTxt = await p.locator('#sheet').innerText();
  for (const t of ['Kosher certificado', 'Menú sin gluten', 'Certeza alta', 'Comunidad Hebrea Local', 'contaminación cruzada', 'Cómo llegar', 'Horario', 'Reseñas', 'Pescado del día a la brasa', 'Rebeca']) assert.ok(sheetTxt.includes(t), 'la ficha incluye: ' + t);
  assert.strictEqual(await p.locator('.gal img').count(), 3, 'galería');
  await p.screenshot({ path: SHOTS + '/2-ficha.png' });
  await p.locator('#sheet').evaluate(e => e.scrollTo(0, 620)); await wait(150); await p.screenshot({ path: SHOTS + '/3-ficha-etiquetas.png' });
  await p.locator('#sheet').evaluate(e => e.scrollTo(0, 1500)); await wait(150); await p.screenshot({ path: SHOTS + '/4-ficha-menu.png' });
  await p.locator('#sheet').evaluate(e => e.scrollTo(0, 1e5)); await wait(150); await p.screenshot({ path: SHOTS + '/5-ficha-resenas.png' });
  assert.ok(await p.evaluate(() => document.querySelector('#sheet').scrollWidth <= innerWidth + 1), 'ficha sin desborde');
  await p.locator('#sheet [data-act=fav]').click(); await p.locator('#sheet [data-act=visited]').click();
  assert.ok((await p.locator('#sheet [data-act=visited]').innerText()).includes('✓'));
  await p.goBack(); await wait(200); assert.strictEqual(await p.locator('#sheet').isHidden(), true, 'el botón atrás del teléfono cierra la ficha');

  // Favoritos y Ya fui (persisten tras recargar)
  await p.reload(); await p.waitForSelector('.card');
  await p.locator('[data-tab=favoritos]').click(); assert.strictEqual(await p.locator('.card').count(), 1); await p.screenshot({ path: SHOTS + '/6-favoritos.png' });
  await p.locator('.card-main').click(); await p.waitForSelector('.d-title'); await p.locator('[data-act=close]').click();
  await p.locator('[data-tab=ya-fui]').click(); assert.ok((await p.locator('.card').innerText()).includes('Visitado el'));
  await p.locator('.fav').click(); await p.locator('[data-tab=favoritos]').click(); assert.ok((await p.locator('.empty').innerText()).includes('corazón'));

  // Mapa
  await p.locator('[data-tab=cerca]').click(); await p.locator('[data-act=view][data-v=mapa]').click(); await wait(900);
  if (LF) { assert.strictEqual(await p.locator('.pin').count(), 8, 'pines en el mapa'); await p.locator('.pin').first().click({ force: true }); await wait(400); assert.ok(await p.locator('.pop .btn').isVisible()); await p.screenshot({ path: SHOTS + '/7-mapa.png' }); await p.locator('.pop .btn').click(); await p.waitForSelector('.d-title'); await p.locator('[data-act=close]').click(); }
  await p.locator('[data-act=view][data-v=lista]').click();

  // Zona manual y Acerca de
  await p.locator('[data-act=zone]').click(); await p.waitForSelector('#zoneq'); await p.screenshot({ path: SHOTS + '/8-zona.png' });
  await p.locator('#zoneq').fill('Escazú'); await p.locator('#zoneForm button').click(); assert.ok((await p.locator('#zonemsg').innerText()).includes('datos reales'));
  await p.locator('[data-act=zonepick][data-src=p]').nth(6).click(); await p.waitForSelector('.card');
  assert.ok((await p.locator('.loc').innerText()).includes('Tel Aviv') && (await p.locator('.loc').innerText()).includes('no es su ubicación real'));
  await p.locator('[data-act=about]').click(); assert.ok((await p.locator('#sheet').innerText()).includes('Agregar a inicio')); await p.screenshot({ path: SHOTS + '/9-acerca.png' });
  await p.context().close();

  // 2. Sin permiso de ubicación
  p = await page({});
  await p.goto('http://localhost:3100/'); await p.waitForSelector('.card', { timeout: 20000 });
  assert.ok((await p.locator('.note').innerText()).length > 20, 'explica que no hay ubicación'); await p.screenshot({ path: SHOTS + '/10-sin-ubicacion.png' });
  await p.context().close();

  // 3. Datos "reales" (Google simulado)
  p = await page(Object.assign({}, geo, { geolocation: { latitude: 9.9281, longitude: -84.0907, accuracy: 12 } }));
  await p.goto('http://localhost:3101/'); await p.waitForSelector('.card');
  assert.strictEqual(await p.locator('#demoBanner').isHidden(), true);
  assert.strictEqual(await p.locator('.card').count(), 4); assert.ok((await p.locator('.hid').innerText()).includes('3 lugares ocultos'));
  await p.screenshot({ path: SHOTS + '/11-real-lista.png' });
  await p.locator('.card-main').first().click(); await p.waitForSelector('.d-title');
  const live1 = await p.locator('#sheet').innerText();
  for (const t of ['Abrir el menú', 'Llamar', '+506 2222 0000', 'Reseñas de Google', 'Find Me Gluten Free', 'Fotógrafa']) assert.ok(live1.includes(t), 'ficha real incluye: ' + t);
  await p.waitForFunction(() => /googleusercontent/.test((document.querySelector('.gal img') || {}).src || ''), null, { timeout: 8000 });
  assert.ok(live1.includes('Google Maps'), 'atribución a Google en la ficha');
  await p.locator('#sheet [data-act=fav]').click(); await p.locator('[data-act=close]').click();
  assert.ok((await p.locator('.gattr').first().innerText()).includes('Google Maps'), 'atribución a Google en la lista');
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('sinpan.favoritos')));
  assert.deepStrictEqual(Object.keys(Object.values(saved)[0]).sort(), ['at', 'id'], 'de Google solo se guarda el identificador del lugar');
  await p.reload(); await p.waitForSelector('.card'); await p.locator('[data-tab=favoritos]').click();
  await p.waitForSelector('.card h3'); assert.ok((await p.locator('.card h3').innerText()).includes('Tierra Sana'), 'el favorito se vuelve a pedir a Google por su id');
  await p.locator('.card-main').click(); await p.waitForSelector('.d-title'); await p.locator('[data-act=close]').click();
  await p.locator('[data-tab=cerca]').click(); await p.locator('[data-act=view][data-v=mapa]').click(); await p.waitForSelector('[data-gmap]');
  const gm = await p.evaluate(() => ({ n: window.__gm.markers.length, key: window.__gm.key, label: window.__gm.markers[1].o.label.text }));
  assert.deepStrictEqual(gm, { n: 5, key: 'navegador', label: '1' }, 'mapa de Google con 4 lugares + la ubicación');
  await p.evaluate(() => window.__gm.markers[1].click()); await p.locator('#gminfo .btn').dispatchEvent('click'); await p.waitForSelector('.d-title'); await p.locator('[data-act=close]').click();
  await p.screenshot({ path: SHOTS + '/12-real-mapa.png' });
  await p.locator('[data-act=view][data-v=lista]').click();
  await p.locator('#findq').fill('La Fonda'); await p.locator('#findForm button').click(); await p.waitForFunction(() => /No sale en la lista/.test(document.querySelector('#results').innerText));
  assert.ok((await p.locator('#results').innerText()).includes('sin evidencia de opciones sin gluten'), 'búsqueda por nombre con datos reales');
  await p.locator('[data-act=clearq]').click();
  await p.locator('[data-act=zone]').click(); await p.locator('#zoneq').fill('Escazú'); await p.locator('#zoneForm button').click();
  await p.waitForSelector('[data-act=zonepick][data-src=r]'); await p.locator('[data-act=zonepick][data-src=r]').click(); await p.waitForSelector('.count');
  assert.ok((await p.locator('.loc').innerText()).includes('Escazú'));
  await p.context().close();

  // 4. PWA: manifest, service worker, íconos
  p = await page(geo); await p.goto('http://localhost:3100/'); await p.waitForSelector('.card');
  const man = await (await p.request.get('http://localhost:3100/manifest.webmanifest')).json();
  assert.strictEqual(man.name, 'Sinpan'); assert.strictEqual(man.short_name, 'Sinpan');
  for (const i of man.icons) assert.strictEqual((await p.request.get('http://localhost:3100/' + i.src)).status(), 200, i.src);
  assert.strictEqual((await p.request.get('http://localhost:3100/icons/apple-touch-icon.png')).status(), 200);
  const sw = await p.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!r.active; });
  assert.ok(sw, 'service worker activo');
  await p.context().setOffline(true); await p.reload(); await p.waitForSelector('.card'); // abre sin conexión
  await p.context().close();

  await browser.close(); demo.kill(); live.kill();
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('OK: interfaz móvil (capturas en test/shots)');
})().catch(e => { console.error('FALLO:', e.message); process.exit(1); });
