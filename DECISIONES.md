# Decisiones tomadas

Lo que el pedido dejaba abierto y cómo se resolvió. Todo se puede cambiar.

## Las que más importan

1. **Cumplimiento de las políticas de Google Places.** Al verificar la documentación actual aparecieron tres reglas que cambiaron el diseño:
   - *No se puede guardar el contenido de Google, salvo el identificador del lugar.* Por eso el servidor no guarda resultados ni reseñas, y los favoritos y "Ya fui" guardan solo el identificador y la fecha; al abrir esas pestañas, la app vuelve a pedir cada lugar a Google. El pedido decía "guarde el resultado en caché para no reclasificar": lo que sí se guarda 24 horas es la lectura del sitio web de cada restaurante (no es contenido de Google y es la parte lenta). La etiqueta se recalcula en cada consulta, lo cual no cuesta dinero.
   - *Los resultados de Places solo pueden mostrarse sobre un mapa de Google.* Con datos reales, el mapa es Google Maps y necesita una segunda llave (de navegador). Con datos de prueba se usa OpenStreetMap.
   - *Hay que mostrar la atribución "Google Maps", los autores de reseñas y fotos, y tener condiciones y privacidad visibles.* Están en la lista, en la ficha y en "Acerca de".

2. **Google no tiene ningún campo de "sin gluten" ni de "kosher".** Las etiquetas salen de analizar el texto de las reseñas (Google entrega hasta cinco por lugar), la descripción, el nombre, el tipo de lugar y el sitio web del restaurante. Con tan poco texto, muchos lugares buenos pueden quedar sin evidencia y no mostrarse.

3. **Cuarta etiqueta kosher: "sin confirmar".** El pedido tenía tres. Como también pedía no inventar etiquetas, un lugar sin evidencia de cerdo o mariscos ni a favor ni en contra se marca "Kosher: sin confirmar" en vez de "Apto".

4. **Reglas conservadoras a propósito.**
   - "100% sin gluten" exige que lo diga el sitio, el nombre del lugar o al menos dos reseñas. Una sola reseña lo deja en "Menú sin gluten" con una nota.
   - "Kosher certificado" exige que lo diga el sitio o al menos dos reseñas. Si solo se menciona "kosher" sin certificación, queda en "Apto sin cerdo ni mariscos" con la aclaración.
   - Las negaciones cuentan ("no tienen opciones sin gluten", "no es kosher").
   - "Apto sin cerdo ni mariscos" se asigna a restaurantes vegetarianos o veganos, a los que declaran no usar cerdo ni mariscos, o cuando el menú del sitio no los incluye.
   - "Pocas opciones": parrillas tipo barbacoa, o cuando la mayoría de las reseñas habla de cerdo o mariscos.

5. **Supuestos sobre Alexa.** Se asume que no exige certificación kosher y que no es celíaca. Si alguna de las dos cambia, los filtros "Kosher certificado" y "100% sin gluten" ya existen; bastaría dejarlos activados por defecto.

## Producto

6. **Lugares ocultos visibles.** Al final de la lista hay un desplegable con los lugares descartados y el motivo, para poder confiar en el filtro.
7. **Comida chatarra.** Se excluyen el tipo "comida rápida" de Google, una lista de cadenas y palabras como "pollo frito" o "alitas". Una hamburguesería independiente que no sea de cadena no se excluye.
8. **Menú.** Google no entrega menús. La app busca el enlace al menú en el sitio del restaurante y lo abre; si no existe, abre el sitio. Solo los datos de prueba traen menú dentro de la app.
9. **Redes de sin gluten.** No se encontró una fuente con API pública. Cada ficha tiene un botón que busca el lugar en Find Me Gluten Free. No se hace scraping.
10. **Sitios de restaurantes.** Se respeta `robots.txt`: si un sitio prohíbe robots, no se lee.
11. **Ubicación.** Se usa el GPS al abrir, y se actualiza sola al volver a la app después de tres minutos. Si no hay permiso, se explica y se usa San José como zona de ejemplo, marcada como "no es su ubicación real".
12. **Orden "recomendado".** Combina calificación, cercanía y nivel de las etiquetas. "Pocas opciones" siempre va al final. También se puede ordenar por distancia o calificación.
13. **Radio.** 3 km por defecto; se recuerda el último elegido.
14. **Idioma de las reseñas.** Se piden en español; el análisis lee también el texto original en inglés.
15. **Sin teléfono ni sitios falsos en los datos de prueba.** Para que nadie llame o visite algo inexistente.

## Técnicas

16. **Sin framework ni compilación.** HTML, CSS y JavaScript directos: menos piezas que mantener.
17. **Servidor:** funciones serverless para Vercel y, además, `server.js` sin dependencias para uso local u otro hosting.
17b. **Publicación como SIAMO.** GitHub Pages para la app y una función de Supabase como servidor, en un repositorio y un proyecto separados de la clínica. La función se genera del mismo código de `api/`, así que hay una sola versión de la lógica. Las fotos se piden una por una cuando van a verse, porque cada foto es una solicitud facturada.
18. **Cuatro búsquedas a Google por consulta** ("restaurante sin gluten", "gluten free restaurant", "celiac friendly restaurant", "kosher restaurant"). Se piden las reseñas en la misma búsqueda para no pagar una solicitud por lugar.
19. **Fotos:** pasan por `/api/photo`, que redirige a la imagen sin exponer la llave.
20. **Favoritos y "Ya fui"** se guardan en el dispositivo (localStorage). Si se borra el navegador o se cambia de teléfono, se pierden.
21. **Service worker:** guarda la app para abrir rápido y sin conexión; nunca guarda datos de restaurantes.
22. **Ícono:** el tulipán aprobado, sin cambios. La versión "maskable" (Android) lo reduce un 20 % para que no se recorte.

## Pendiente

- Crear las llaves y publicar (README).
- **Probar con datos reales.** Sin llave no fue posible. El servidor se probó contra un Google simulado con la forma de respuesta de la documentación, y el mapa de Google contra un sustituto. Lo primero que hay que revisar con la llave real es que las búsquedas devuelvan resultados y que el mapa cargue.
- Afinar las reglas con casos reales: es probable que haya que ampliar la lista de cadenas o las palabras clave según la ciudad.
- Definir presupuesto y cuota en Google Cloud antes de compartir la dirección.
