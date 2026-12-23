'use strict';
/* Simula Google Places y los sitios de los restaurantes para probar el servidor sin llave real.
   Uso:  GOOGLE_MAPS_API_KEY=prueba node -r ./test/mock-google.js server.js */
const C = { lat: 9.9281, lng: -84.0907 };
const at = (dx, dy) => ({ latitude: C.lat + dy / 110.574, longitude: C.lng + dx / 109.6 });
const rev = (name, rating, text) => ({ rating, relativePublishTimeDescription: 'hace 2 semanas', text: { text }, originalText: { text }, authorAttribution: { displayName: name, uri: 'https://www.google.com/maps/contrib/1' }, googleMapsUri: 'https://maps.google.com/?r=1' });
const place = (id, name, type, dx, dy, rating, n, reviews, extra) => Object.assign({
  id, displayName: { text: name }, primaryTypeDisplayName: { text: type }, types: ['restaurant'], location: at(dx, dy), rating, userRatingCount: n,
  shortFormattedAddress: 'Calle ' + id.slice(-2) + ', San José', businessStatus: 'OPERATIONAL', googleMapsUri: 'https://maps.google.com/?cid=' + id,
  internationalPhoneNumber: '+506 2222 0000', currentOpeningHours: { openNow: true, weekdayDescriptions: ['lunes: 11:00–22:00', 'martes: 11:00–22:00'] },
  photos: [{ name: 'places/' + id + '/photos/AAA111', authorAttributions: [{ displayName: 'Fotógrafa', uri: 'https://maps.google.com/u/1' }] }], reviews
}, extra || {});
const PLACES = [
  place('ChIJmock00000001', 'Tierra Sana Gluten Free Bakery', 'Panadería', 0.3, 0.2, 4.8, 320, [rev('Ann', 5, 'A dedicated gluten-free kitchen, finally. Everything is gluten free.'), rev('Luis', 5, 'Todo es sin gluten y riquísimo.')], { types: ['bakery', 'cafe'], websiteUri: 'http://tierrasana.test/' }),
  place('ChIJmock00000002', 'Shalom Grill', 'Restaurante israelí', -0.5, 0.4, 4.7, 210, [rev('Dana', 5, 'Certified kosher, glatt. They have a gluten free menu.'), rev('Ari', 5, 'Kosher certificado, con mashgiach. Hay menú sin gluten.')], { websiteUri: 'http://shalomgrill.test/' }),
  place('ChIJmock00000003', 'KFC Centro', 'Comida rápida', 0.2, -0.2, 4.4, 1500, [rev('Ed', 4, 'ok')], { types: ['fast_food_restaurant', 'restaurant'] }),
  place('ChIJmock00000004', 'Ostrería del Puerto', 'Mariscos', 0.6, 0.6, 4.6, 300, [rev('Mar', 5, 'Opciones sin gluten y ostras frescas')]),
  place('ChIJmock00000005', 'La Fonda', 'Restaurante', -0.2, -0.6, 4.6, 180, [rev('Pepe', 5, 'Muy rico el casado.')]),
  place('ChIJmock00000006', 'Lejos Gluten Free', 'Restaurante', 30, 30, 4.9, 500, [rev('X', 5, 'gluten free')]),
  place('ChIJmock00000007', 'Verde Vivo', 'Restaurante vegetariano', 0.8, -0.3, 4.5, 90, [rev('Sol', 5, 'Varias opciones sin gluten.')], { types: ['vegetarian_restaurant', 'restaurant'], websiteUri: 'http://verdevivo.test/' })
];
const FURCA = place('ChIJmock00000008', 'Furca', 'Parrilla', -0.9, 0.5, 4.6, 900, [rev('Leo', 5, 'Excelentes cortes y buen vino.')]);
const SITES = {
  'http://tierrasana.test/robots.txt': ['text/plain', 'User-agent: *\nDisallow: /admin'],
  'http://tierrasana.test/': ['text/html', '<html><body><h1>Tierra Sana</h1><p>100% gluten free bakery.</p><a href="/menu">Nuestro men&uacute;</a><script>var x="cerdo"</script></body></html>'],
  'http://tierrasana.test/menu': ['text/html', '<html><body><ul><li>Ensalada de pollo</li><li>Sopa de tomate</li><li>Pasta al pesto</li><li>Tostadas de salmón</li><li>Postres</li></ul></body></html>'],
  'http://shalomgrill.test/': ['text/html', '<html><body><p>Restaurante kosher certificado bajo supervisión rabínica del Rabinato de Prueba. Pescado, pollo, cordero, ensaladas, hummus.</p></body></html>'],
  'http://verdevivo.test/robots.txt': ['text/plain', 'User-agent: *\nDisallow: /'],
  'http://verdevivo.test/': ['text/html', '<html><body>NO DEBE LEERSE: cocina 100% sin gluten</body></html>']
};
const calls = [], siteCalls = [];
global.__mockCalls = calls; global.__siteCalls = siteCalls;
const real = global.fetch;
global.fetch = async (url, opts) => {
  url = String(url); opts = opts || {};
  const json = (o, status) => new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json' } });
  if (url.startsWith('https://places.googleapis.com/')) {
    calls.push(url + ' ' + (opts.body || ''));
    if (!opts.headers || opts.headers['X-Goog-Api-Key'] !== 'prueba') return json({ error: { message: 'API key not valid' } }, 403);
    if (url.includes('/media')) return json({ photoUri: 'https://lh3.googleusercontent.com/mock-photo' });
    if (url.endsWith('places:searchText')) {
      const b = JSON.parse(opts.body);
      if (/^la fonda$/i.test(b.textQuery)) return json({ places: PLACES.filter(p => p.displayName.text === 'La Fonda') });
      if (/^shalom$/i.test(b.textQuery)) return json({ places: PLACES.filter(p => /Shalom/.test(p.displayName.text)) });
      if (!b.locationBias) return json({ places: [{ displayName: { text: 'Escazú' }, formattedAddress: 'Escazú, San José, Costa Rica', location: { latitude: 9.92, longitude: -84.14 } }] });
      if (opts.headers['X-Goog-FieldMask'] === 'places.id') return json({ places: /furca/i.test(b.textQuery) ? [{ id: FURCA.id }] : [] });
      if (!opts.headers['X-Goog-FieldMask'].includes('places.reviews')) return json({ error: { message: 'falta reviews en FieldMask' } }, 400);
      return json({ places: /kosher/.test(b.textQuery) ? PLACES.slice(1, 3) : PLACES });
    }
    const m = /\/v1\/places\/([\w-]+)(\?|$)/.exec(url); const p = m && PLACES.concat(FURCA).find(x => x.id === m[1]);
    return p ? json(p) : json({ error: { message: 'Not found' } }, 404);
  }
  if (/\.test\//.test(url)) siteCalls.push(url);
  if (SITES[url]) { const r = new Response(SITES[url][1], { status: 200, headers: { 'content-type': SITES[url][0] } }); Object.defineProperty(r, 'url', { value: url }); return r; }
  if (/\.test\//.test(url)) return new Response('no', { status: 404 });
  return real(url, opts);
};
