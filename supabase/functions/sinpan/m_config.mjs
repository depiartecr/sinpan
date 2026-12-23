// GENERADO por scripts/build-edge.js a partir de public/js/config.js. No editar aquí.

const __deps = {};
const require = (p) => __deps[p];
const module = { exports: {} };
const process = { env: new Proxy({}, { get: (_, k) => Deno.env.get(String(k)) || '' }) };
/* Sinpan — configuración editable. Todo lo que se puede ajustar sin tocar el resto del código está aquí. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SINPAN_CONFIG = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    appName: 'Sinpan',

    // Dónde está el servidor. 'api/' = mismo sitio (node server.js o Vercel).
    // En GitHub Pages se reemplaza por la dirección de la función de Supabase y su llave pública (ver scripts/build-pages.js).
    apiBase: 'api/',
    apiKey: '',
    subtitle: 'A la mesa, Alexa',

    // Filtro de calidad (Google)
    minRating: 4.3,
    minReviews: 50,

    // Radios de búsqueda disponibles, en km
    radiiKm: [1, 3, 5, 10],
    defaultRadiusKm: 3,

    // Zona que se usa solo si no hay permiso de ubicación y no se eligió otra
    defaultCenter: { lat: 9.9281, lng: -84.0907, label: 'San José, Costa Rica' },

    // Zonas rápidas en "Elegir zona"
    presetZones: [
      { label: 'San José, Costa Rica', lat: 9.9281, lng: -84.0907 },
      { label: 'Ciudad de Panamá', lat: 8.9824, lng: -79.5199 },
      { label: 'Ciudad de México', lat: 19.4326, lng: -99.1332 },
      { label: 'Miami', lat: 25.7617, lng: -80.1918 },
      { label: 'Nueva York', lat: 40.7128, lng: -74.006 },
      { label: 'Madrid', lat: 40.4168, lng: -3.7038 },
      { label: 'Tel Aviv', lat: 32.0853, lng: 34.7818 }
    ],

    // Búsquedas que el servidor le hace a Google Places (una llamada facturada por cada una)
    // Cada búsqueda de esta lista es una solicitud a Google por consulta. Con cinco, la cuota gratis mensual
    // (1.000 solicitudes de este tipo) alcanza para unas 200 consultas. Puede agregar 'kosher restaurant'.
    // La última trae los restaurantes mejor valorados de la zona aunque Google no los asocie con "sin gluten":
    // a esos se les lee el sitio web y el menú para ver si ofrecen opciones.
    searchQueries: [
      'restaurante sin gluten',
      'gluten free restaurant',
      'cafetería sin gluten gluten free cafe',
      'gluten friendly',
      'mejores restaurantes'
    ],

    // Lugares que usted sabe que tienen opciones sin gluten aunque ni las reseñas ni su sitio lo digan.
    // Se comparan con el nombre del lugar (sin tildes ni mayúsculas). Aparecen como "Opciones sin gluten"
    // con la fuente "agregado a mano".
    manualGlutenOptions: ['Furca', 'Filippo'],
    // Fotos en la lista: cada foto es una solicitud facturada a Google. En false, las fotos se ven solo en la ficha.
    listPhotos: false,
    maxSiteLookups: 40, // a cuántos lugares se les lee el sitio web por búsqueda

    // COMIDA CHATARRA: tipos de Google que se excluyen
    junkTypes: ['fast_food_restaurant', 'donut_shop', 'ice_cream_shop', 'candy_store', 'convenience_store', 'gas_station'],
    // Cadenas que se excluyen (se compara sin tildes, mayúsculas ni apóstrofes)
    junkChains: [
      "McDonald's", 'Burger King', 'KFC', 'Kentucky Fried Chicken', 'Taco Bell', 'Subway', 'Pizza Hut', "Domino's",
      "Papa John's", 'Little Caesars', "Wendy's", 'Popeyes', "Carl's Jr", 'Five Guys', 'Dunkin', "Church's",
      'Quiznos', 'Dairy Queen', 'Smashburger', 'Shake Shack', 'Johnny Rockets', 'Chick-fil-A', 'Jack in the Box',
      "Arby's", 'Sbarro', 'Telepizza', 'Hooters', 'Wingstop', 'Pollo Campero', 'Pollo Tropical', "Hardee's",
      'Sonic Drive-In', 'In-N-Out', 'Whataburger', 'Panda Express', 'Chuck E. Cheese', 'Krispy Kreme', 'Cinnabon',
      "Auntie Anne's", 'Buffalo Wild Wings', 'Raising Cane', 'White Castle', 'Burger Fi', "Nathan's Famous"
    ],
    // Palabras en el nombre que delatan comida chatarra
    junkNameWords: ['fried chicken', 'pollo frito', 'hot dog', 'hotdog', 'wings', 'alitas', 'donas', 'donuts'],

    // Lugares centrados en mariscos o cerdo (se excluyen por nombre o tipo)
    seafoodTypes: ['seafood_restaurant'],
    seafoodNameWords: ['marisqueria', 'mariscos', 'seafood', 'oyster', 'ostreria', 'lobster', 'langosta', 'crab', 'cangrejo', 'camaron', 'shrimp'],
    porkNameWords: ['chicharron', 'lechon', 'porchetta', 'cerdo', 'pork', 'bacon', 'chancho', 'jamoneria', 'charcuteria'],
    // Tipos donde casi toda la carta es carne de cerdo: se marcan "Pocas opciones"
    fewOptionsTypes: ['barbecue_restaurant']
  };
});

export default module.exports;
