/* Sinpan — DATOS DE PRUEBA. Todos estos restaurantes, reseñas y menús son ficticios.
   Sirven para ver la app funcionando antes de conectar la llave de Google Places.
   Pasan por el mismo clasificador que los datos reales. */
(function (root) {
  'use strict';
  var D = [
    { id: 'demo-espiga', name: 'Espiga Libre', kind: 'Panadería y café', types: ['bakery', 'cafe'], dx: 0.25, dy: 0.3, rating: 4.9, n: 412, sch: { o: 7, c: 18, closed: [0] },
      summary: 'Panadería artesanal y café de especialidad.',
      site: 'Espiga Libre. Cocina 100% libre de gluten desde 2019. Pan de masa madre, repostería y brunch. Menú: tostadas, ensaladas, sopa del día, sándwich de pollo, bowl de salmón, postres.',
      reviews: [
        ['Mariana', 5, 'hace 2 semanas', 'Por fin una panadería donde no tengo que preguntar nada: todo es sin gluten y el pan de masa madre sabe a pan de verdad. La tostada de aguacate es enorme.'],
        ['Daniel', 5, 'hace 1 mes', 'Vengo con mi hermana que es celíaca y come tranquila. Cocina 100% sin gluten, lo confirman en la entrada. El café también es muy bueno.'],
        ['Sofía', 4, 'hace 3 meses', 'Los fines de semana se llena. La torta de zanahoria vale la espera.'],
        ['Andrés', 5, 'hace 4 meses', 'El bowl de salmón y el sándwich de pollo son los favoritos de la casa. Atención cálida.']
      ],
      menu: [['Desayunos', [['Tostada de aguacate', 'Pan de masa madre, huevo pochado, semillas', 'sg v'], ['Granola de la casa', 'Yogur griego, fruta de temporada', 'sg v'], ['Omelette de hierbas', 'Queso de cabra, ensalada verde', 'sg v']]],
        ['Platos', [['Bowl de salmón', 'Arroz integral, pepino, aguacate, sésamo', 'sg p'], ['Sándwich de pollo', 'Pan de papa, pesto, tomate asado', 'sg'], ['Sopa del día', 'Con pan tostado', 'sg v']]],
        ['Repostería', [['Torta de zanahoria', '', 'sg v'], ['Brownie de almendra', '', 'sg v']]]] },

    { id: 'demo-tamar', name: 'Casa Tamar', kind: 'Cocina israelí y mediterránea', types: ['mediterranean_restaurant', 'restaurant'], dx: -0.6, dy: 0.5, rating: 4.8, n: 286, sch: { o: 12, c: 22, closed: [6] },
      summary: 'Cocina israelí de mercado.',
      site: 'Casa Tamar. Restaurante kosher certificado bajo supervisión rabínica de la Comunidad Hebrea Local (ejemplo). Carta sin gluten disponible. Hummus, falafel, pescado a la brasa, pollo al limón, cordero, ensaladas y postres.',
      reviews: [
        ['Rebeca', 5, 'hace 1 semana', 'Kosher certificado y con el certificado a la vista. El pescado a la brasa estaba perfecto. Tienen menú sin gluten aparte y lo conocen bien.'],
        ['Jonatán', 5, 'hace 3 semanas', 'Vamos casi todos los jueves. Es certificado kosher y el mashgiach suele estar presente. El hummus es de otro nivel.'],
        ['Paula', 4, 'hace 2 meses', 'Pedí la carta sin gluten y el falafel lo fríen en aceite separado. Cierran los sábados.'],
        ['Mauricio', 5, 'hace 5 meses', 'Servicio atento y porciones generosas. El cordero se deshace.']
      ],
      menu: [['Para compartir', [['Hummus de la casa', 'Garbanzo, tahini, aceite de oliva', 'sg v'], ['Falafel', 'Frito en aceite separado', 'sg v'], ['Ensalada israelí', 'Tomate, pepino, hierbas', 'sg v']]],
        ['Brasas', [['Pescado del día a la brasa', 'Limón, za’atar', 'sg p'], ['Pollo al limón', 'Con arroz de azafrán', 'sg'], ['Cordero lento', 'Puré de berenjena', 'sg']]],
        ['Postres', [['Malabi', 'Agua de rosas, pistacho', 'sg v']]]] },

    { id: 'demo-raiz', name: 'Raíz Cocina Natural', kind: 'Restaurante vegano', types: ['vegan_restaurant', 'restaurant'], dx: 1.1, dy: -0.7, rating: 4.7, n: 198, sch: { o: 11, c: 21, closed: [1] },
      summary: 'Cocina vegana de temporada.',
      site: 'Raíz. Cocina 100% vegana y totalmente libre de gluten. Bowls, tacos de hongos, ensaladas, sopas y postres sin azúcar refinada.',
      reviews: [
        ['Lucía', 5, 'hace 2 semanas', 'Todo el menú es sin gluten y vegano. Los tacos de hongos son lo mejor que he probado en mucho tiempo.'],
        ['Esteban', 4, 'hace 1 mes', 'No soy vegano y salí feliz. Es una cocina 100% sin gluten, así que mi novia pudo pedir lo que quiso.'],
        ['Camila', 5, 'hace 2 meses', 'El bowl de quinoa y el cheesecake de marañón son obligatorios.']
      ],
      menu: [['Platos', [['Tacos de hongos', 'Tortilla de maíz, salsa de chile ahumado', 'sg v'], ['Bowl de quinoa', 'Camote asado, kale, tahini', 'sg v'], ['Sopa de lentejas', '', 'sg v']]],
        ['Postres', [['Cheesecake de marañón', '', 'sg v']]]] },

    { id: 'demo-olivo', name: 'Verde Olivo', kind: 'Restaurante vegetariano', types: ['vegetarian_restaurant', 'restaurant'], dx: -1.6, dy: -1.2, rating: 4.6, n: 143, sch: { o: 11, c: 20, closed: [] },
      summary: 'Cocina vegetariana casera.',
      site: '',
      reviews: [
        ['Irene', 5, 'hace 3 semanas', 'Tienen varias opciones sin gluten marcadas en la carta, como el risotto y las ensaladas.'],
        ['Tomás', 4, 'hace 2 meses', 'Lugar tranquilo para almorzar. La lasaña de berenjena es muy rica.'],
        ['Valentina', 5, 'hace 4 meses', 'Pregunté por gluten free y me ofrecieron pasta de arroz sin costo extra.']
      ],
      menu: [['Platos', [['Risotto de hongos', '', 'sg v'], ['Lasaña de berenjena', 'Contiene gluten', 'v'], ['Ensalada tibia de garbanzos', '', 'sg v'], ['Pasta de arroz al pesto', '', 'sg v']]]] },

    { id: 'demo-luce', name: 'Trattoria Luce', kind: 'Restaurante italiano', types: ['italian_restaurant', 'restaurant'], dx: 0.9, dy: 1.4, rating: 4.6, n: 521, sch: { o: 12, c: 23, closed: [1] },
      summary: 'Pastas frescas y horno de leña.',
      site: 'Trattoria Luce. Menú sin gluten completo: pasta, pizza y postres. Antipasti, ensaladas, risotto de hongos, pasta al pomodoro, pescado al horno, pollo a la milanesa, pizza margherita, pizza de prosciutto, tiramisú.',
      reviews: [
        ['Carolina', 5, 'hace 1 semana', 'Tienen menú sin gluten con pasta y pizza hechas aparte. La pasta al pomodoro sin gluten no se distingue de la normal.'],
        ['Felipe', 4, 'hace 1 mes', 'Buen ambiente. El pescado al horno estaba en su punto.'],
        ['Ana', 5, 'hace 2 meses', 'Gluten free menu muy completo, hasta tiramisú. Reservar con tiempo.'],
        ['Roberto', 4, 'hace 3 meses', 'El risotto de hongos es cremoso y abundante.']
      ],
      menu: [['Pastas', [['Pasta al pomodoro', 'Disponible sin gluten', 'sg v'], ['Risotto de hongos', '', 'sg v']]],
        ['Principales', [['Pescado al horno', 'Papas, limón, alcaparras', 'sg p'], ['Pollo a la milanesa', 'Empanizado sin gluten a pedido', 'sg']]],
        ['Pizzas', [['Margherita', 'Masa sin gluten disponible', 'sg v'], ['Prosciutto', 'Contiene cerdo', 'c']]]] },

    { id: 'demo-hummus', name: 'Hummus & Co.', kind: 'Comida de Medio Oriente', types: ['middle_eastern_restaurant', 'restaurant'], dx: -0.3, dy: -1.9, rating: 4.5, n: 97, sch: { o: 11, c: 21, closed: [] },
      summary: 'Platos de Medio Oriente para compartir.',
      site: '',
      reviews: [
        ['Naomi', 5, 'hace 2 semanas', 'Es estilo kosher: no manejan cerdo ni mariscos. Le pregunté al dueño y me dijo que no tienen certificado, pero la cocina respeta esas reglas.'],
        ['Gabriel', 4, 'hace 1 mes', 'Buenas opciones sin gluten: los platos con arroz y las ensaladas. El pan pita sí tiene gluten.'],
        ['Elena', 5, 'hace 3 meses', 'El shawarma de pollo y el sabich son excelentes.']
      ],
      menu: [['Platos', [['Shawarma de pollo al plato', 'Con arroz y ensalada', 'sg'], ['Sabich', 'En pan pita, contiene gluten', 'v'], ['Mujaddara', 'Lentejas, arroz, cebolla frita', 'sg v']]]] },

    { id: 'demo-jacaranda', name: 'Café Jacaranda', kind: 'Brunch y café', types: ['cafe', 'brunch_restaurant'], dx: 2.3, dy: 0.4, rating: 4.5, n: 164, sch: { o: 7, c: 16, closed: [] },
      summary: 'Brunch todo el día en un jardín.',
      site: '',
      reviews: [
        ['Pilar', 5, 'hace 1 mes', 'Tienen pan sin gluten para las tostadas, hay que pedirlo. El jardín es precioso.'],
        ['Hugo', 4, 'hace 2 meses', 'Los huevos benedictinos vienen con jamón, pero los cambian por salmón sin problema.'],
        ['Laura', 4, 'hace 3 meses', 'Café correcto, repostería rica. Se llena los domingos.']
      ],
      menu: [['Brunch', [['Tostadas con huevo', 'Pan sin gluten a pedido', 'sg v'], ['Benedictinos de salmón', 'El pan contiene gluten', 'p'], ['Benedictinos clásicos', 'Contiene cerdo', 'c']]]] },

    { id: 'demo-kumo', name: 'Sushi Kumo', kind: 'Restaurante japonés', types: ['japanese_restaurant', 'sushi_restaurant', 'restaurant'], dx: 1.8, dy: 2.6, rating: 4.7, n: 340, sch: { o: 12, c: 22, closed: [1] },
      summary: 'Sushi y platos calientes.',
      site: '',
      reviews: [
        ['Ricardo', 5, 'hace 2 semanas', 'Tienen salsa tamari y varias opciones sin gluten bien señaladas. El nigiri de salmón es impecable.'],
        ['Mónica', 4, 'hace 1 mes', 'Rollos creativos. El de camarón tempura es el más pedido.'],
        ['Javier', 5, 'hace 2 meses', 'Pescado muy fresco: atún, salmón y hamachi. También hay rollos con cangrejo.'],
        ['Isabel', 4, 'hace 4 meses', 'Para celíacos: avisen al llegar y les preparan aparte.']
      ],
      menu: [['Sushi', [['Nigiri de salmón', 'Con tamari', 'sg p'], ['Sashimi de atún', '', 'sg p'], ['Rollo de camarón tempura', 'Contiene mariscos y gluten', 'm'], ['Rollo vegetal', 'Aguacate, pepino', 'sg v']]]] },

    { id: 'demo-noa', name: 'La Parrilla de Noa', kind: 'Parrilla', types: ['steak_house', 'restaurant'], dx: -2.4, dy: 1.1, rating: 4.4, n: 233, sch: { o: 12, c: 23, closed: [] },
      summary: 'Carnes a la leña.',
      site: '',
      reviews: [
        ['Sergio', 5, 'hace 3 semanas', 'Las costillas de cerdo son la especialidad. Enormes.'],
        ['Marta', 4, 'hace 1 mes', 'Casi todo viene con tocino o chorizo. Hay opciones sin gluten porque las carnes van solas a la parrilla.'],
        ['Pablo', 4, 'hace 2 meses', 'Pedimos chicharrón de entrada y luego el lomo. Buenos precios.'],
        ['Diana', 4, 'hace 3 meses', 'El pollo a la leña es lo único que no lleva cerdo. Me confirmaron que es sin gluten.']
      ],
      menu: [['Parrilla', [['Costillas de cerdo', 'Contiene cerdo', 'sg c'], ['Lomo de res', '', 'sg'], ['Pollo a la leña', '', 'sg'], ['Chorizo parrillero', 'Contiene cerdo', 'c']]]] },

    { id: 'demo-bahia', name: 'Poké Jardín', kind: 'Bowls', types: ['restaurant'], dx: 3.6, dy: -2.2, rating: 4.6, n: 121, sch: { o: 11, c: 21, closed: [] },
      summary: 'Bowls de pescado fresco.',
      site: 'Poké Jardín. Sección sin gluten en el menú: base de arroz, tamari, vegetales. Bowls de salmón, atún, pollo o tofu. Ensaladas y sopas miso. Aquí no usamos cerdo ni mariscos.',
      reviews: [
        ['Fernanda', 5, 'hace 1 mes', 'Rápido pero comida real. El bowl de salmón con tamari es sin gluten.'],
        ['Óscar', 4, 'hace 2 meses', 'Porciones buenas. Se puede armar el bowl al gusto.']
      ],
      menu: [['Bowls', [['Salmón clásico', 'Arroz, aguacate, pepino, tamari', 'sg p'], ['Atún picante', 'Con mayonesa de sriracha', 'sg p'], ['Tofu y sésamo', '', 'sg v'], ['Pollo teriyaki', 'La salsa contiene gluten', '']]]] },

    { id: 'demo-almendra', name: 'Bistró Almendra', kind: 'Bistró', types: ['restaurant'], dx: 0.7, dy: -0.4, rating: 4.7, n: 310, sch: { o: 12, c: 22, closed: [] },
      summary: 'Cocina de autor.', site: '',
      reviews: [['Julia', 5, 'hace 1 mes', 'Menú degustación muy creativo. El pato es espectacular.'], ['Martín', 4, 'hace 2 meses', 'Buena carta de vinos. Servicio lento pero amable.']], menu: [] },

    { id: 'demo-mar', name: 'Mar Abierto Marisquería', kind: 'Marisquería', types: ['seafood_restaurant', 'restaurant'], dx: -0.9, dy: 0.2, rating: 4.6, n: 402, sch: { o: 12, c: 22, closed: [] },
      summary: 'Mariscos frescos.', site: '',
      reviews: [['Nicolás', 5, 'hace 2 semanas', 'El arroz con mariscos y los camarones al ajillo son lo mejor. Tienen opciones sin gluten.']], menu: [] },

    { id: 'demo-rapido', name: 'Burger Relámpago', kind: 'Comida rápida', types: ['fast_food_restaurant', 'hamburger_restaurant'], dx: 0.4, dy: 0.8, rating: 4.4, n: 890, sch: { o: 10, c: 23, closed: [] },
      summary: 'Hamburguesas al paso.', site: '',
      reviews: [['Kevin', 5, 'hace 1 semana', 'Tienen pan sin gluten para la hamburguesa.']], menu: [] },

    { id: 'demo-luna', name: 'Pan de Luna', kind: 'Cafetería', types: ['cafe', 'bakery'], dx: -1.1, dy: 0.9, rating: 4.1, n: 76, sch: { o: 7, c: 17, closed: [] },
      summary: 'Cafetería de barrio.', site: '',
      reviews: [['Rosa', 4, 'hace 1 mes', 'A veces tienen galletas sin gluten.']], menu: [] }
  ];

  var DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function hh(h) { return (h < 10 ? '0' : '') + h + ':00'; }

  /* Ilustraciones de ejemplo (no son fotos reales de ningún lugar). */
  function art(seed, i) {
    var pal = [['#F6D6DC', '#EFC2CB', '#D99AA8'], ['#E6EEDF', '#BFCFB6', '#A9BBA0'], ['#F7EBDD', '#EBD3B4', '#D9B58A'], ['#F3E3E7', '#E3C3CF', '#C99BAE']];
    var p = pal[(seed + i) % 4], q = pal[(seed + i + 1) % 4], s = seed * 9301 + i * 49297 + 233280;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    var bits = '';
    for (var k = 0; k < 9; k++) {
      var a = rnd() * 6.283, r = 18 + rnd() * 52, x = 200 + Math.cos(a) * r, y = 150 + Math.sin(a) * r, c = [p[2], q[1], q[2], '#FBF6F2'][k % 4];
      bits += k % 3 === 0 ? '<ellipse cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" rx="' + (14 + rnd() * 16).toFixed(0) + '" ry="' + (8 + rnd() * 10).toFixed(0) + '" fill="' + c + '" transform="rotate(' + (rnd() * 180).toFixed(0) + ' ' + x.toFixed(0) + ' ' + y.toFixed(0) + ')"/>'
        : '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + (7 + rnd() * 13).toFixed(0) + '" fill="' + c + '"/>';
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="' + p[0] + '"/>'
      + '<circle cx="' + (60 + i * 30) + '" cy="250" r="70" fill="' + q[0] + '" opacity=".7"/><circle cx="350" cy="40" r="55" fill="' + p[1] + '" opacity=".6"/>'
      + '<circle cx="200" cy="150" r="112" fill="#fff"/><circle cx="200" cy="150" r="104" fill="none" stroke="' + p[1] + '" stroke-width="2"/><circle cx="200" cy="150" r="82" fill="#FBF6F2"/>' + bits + '</svg>';
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function build(center, now) {
    now = now || new Date();
    var day = now.getDay(), hour = now.getHours() + now.getMinutes() / 60, cos = Math.cos(center.lat * Math.PI / 180) || 1;
    return D.map(function (d, idx) {
      var closedToday = d.sch.closed.indexOf(day) >= 0;
      return {
        id: d.id, demo: true, name: d.name, kind: d.kind, types: d.types, summary: d.summary,
        address: 'Dirección de ejemplo ' + (idx + 1),
        lat: center.lat + d.dy / 110.574, lng: center.lng + d.dx / (111.32 * cos),
        rating: d.rating, reviewCount: d.n, businessStatus: 'OPERATIONAL',
        phone: null, website: null, menuUrl: null, mapsUrl: null,
        openNow: !closedToday && hour >= d.sch.o && hour < d.sch.c,
        hours: DAYS.map(function (name, i) { return name.charAt(0).toUpperCase() + name.slice(1) + ': ' + (d.sch.closed.indexOf(i) >= 0 ? 'Cerrado' : hh(d.sch.o) + ' a ' + hh(d.sch.c)); }),
        photos: [0, 1, 2].map(function (i) { return { url: art(idx + 3, i), credit: 'Ilustración de ejemplo' }; }),
        reviews: d.reviews.map(function (r) { return { author: r[0], rating: r[1], when: r[2], text: r[3] }; }),
        siteText: d.site,
        menu: (d.menu || []).map(function (s) { return { section: s[0], items: s[1].map(function (it) { return { name: it[0], desc: it[1], tags: it[2] ? it[2].split(' ') : [] }; }) }; })
      };
    });
  }

  root.SINPAN_DEMO = { build: build };
  if (typeof module === 'object' && module.exports) module.exports = root.SINPAN_DEMO;
})(typeof self !== 'undefined' ? self : globalThis);
