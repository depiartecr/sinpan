# Sinpan

*A la mesa, Alexa.* App web instalable (PWA) que muestra restaurantes cercanos donde Alexa sí puede comer: con opciones sin gluten, sin cerdo ni mariscos, y con buena calificación en Google.

Sin llave de Google, la app funciona completa con **datos de prueba ficticios** (lo dice en un aviso verde). Con la llave, muestra restaurantes reales.

## Probarla en su computadora

Necesita Node.js 18 o superior. No hay nada que instalar.

```
node server.js
```

Abra http://localhost:3000. Para ver la vista de teléfono, use las herramientas de desarrollo del navegador.

## Llaves que debe crear

| Variable | Para qué | Obligatoria |
|---|---|---|
| `GOOGLE_MAPS_API_KEY` | Buscar lugares, reseñas, fotos y horarios. Vive solo en el servidor. | Sí, para datos reales |
| `GOOGLE_MAPS_BROWSER_KEY` | Dibujar el mapa de Google dentro de la app. | No. Sin ella, la lista y las fichas funcionan igual; solo falta la vista de mapa |

### Paso a paso en Google Cloud

1. Entre a https://console.cloud.google.com y cree un proyecto (por ejemplo, "Sinpan").
2. Active la facturación del proyecto. Google la exige aunque el uso sea bajo.
3. En "APIs y servicios > Biblioteca", habilite **Places API (New)**. Si quiere el mapa, habilite también **Maps JavaScript API**.
4. En "APIs y servicios > Credenciales", cree la primera llave. Restrínjala a "Places API (New)". Esa es `GOOGLE_MAPS_API_KEY`.
5. Si quiere el mapa, cree una segunda llave. Restrínjala a "Maps JavaScript API" y, en "Restricciones de aplicación", elija "Sitios web" y ponga el dominio de la app (por ejemplo `https://sinpan.vercel.app/*`). Esa es `GOOGLE_MAPS_BROWSER_KEY`.
6. Ponga un presupuesto con alerta en "Facturación > Presupuestos y alertas", y un límite diario de solicitudes en la página de cuotas de Places API. Cada búsqueda en la app hace 4 solicitudes de Text Search del nivel más caro (porque pide reseñas), más una solicitud por cada foto que se muestra. Revise la tabla de precios vigente de Google Maps Platform antes de compartir la app.

## Publicarla como SIAMO: GitHub Pages + Supabase

La app (carpeta `public/`) se sirve desde GitHub Pages y el servidor es una función de Supabase.

1. Generar la función: `node scripts/build-edge.js` (crea `supabase/functions/sinpan/`). Se despliega en el proyecto de Supabase con el nombre `sinpan`.
2. En Supabase, "Edge Functions > Secrets": `GOOGLE_MAPS_API_KEY`, `SINPAN_ORIGINS` (la dirección de GitHub Pages, por ejemplo `https://usuario.github.io`) y, si quiere el mapa, `GOOGLE_MAPS_BROWSER_KEY`.
3. Generar el sitio: `node scripts/build-pages.js https://<ref>.supabase.co/functions/v1/sinpan/ <llave publicable>` (crea `docs/`).
4. Subir los cambios al repositorio. GitHub Pages publica la carpeta `docs/` ("Settings > Pages > Deploy from a branch > main, /docs").

La función solo acepta pedidos del sitio indicado en `SINPAN_ORIGINS` y limita las búsquedas por dispositivo, para cuidar la cuota de Google.

## Alternativa: Vercel

1. Suba esta carpeta a un repositorio de GitHub (privado está bien).
2. En https://vercel.com, "Add New > Project" e importe el repositorio. No cambie nada en la configuración: `vercel.json` ya indica que `public/` es el sitio y `api/` son las funciones.
3. En "Settings > Environment Variables", agregue `GOOGLE_MAPS_API_KEY` (y `GOOGLE_MAPS_BROWSER_KEY` si quiere el mapa).
4. "Deploy". Vercel le da una dirección `https://...vercel.app`.
5. Vuelva al paso 5 de Google Cloud y ponga esa dirección en la restricción de la llave de navegador.

Alternativa sin Vercel: cualquier hosting que corra Node (Render, Railway, un VPS) con `node server.js` y las mismas variables de entorno. Debe servirse por HTTPS: sin HTTPS el teléfono no entrega la ubicación ni permite instalar la app.

## Instalarla en el teléfono de Alexa

- **iPhone:** abrir la dirección en Safari, tocar Compartir y luego "Agregar a inicio".
- **Android:** abrir en Chrome, menú de tres puntos, "Instalar app".

La primera vez, la app pide permiso de ubicación. Hay que aceptarlo para que busque cerca de donde ella está.

## Qué puede ajustar sin programar

Todo está en `public/js/config.js`: calificación y número de reseñas mínimos, radios, cadenas y palabras de comida chatarra, palabras que delatan marisquerías o lugares de cerdo, las búsquedas que se le hacen a Google y las zonas rápidas.

Las reglas que deciden cada etiqueta están en `public/js/classify.js`.

## Estructura

```
public/            la app (lo que ve Alexa)
  index.html, css/app.css
  js/config.js     configuración editable
  js/classify.js   reglas de las etiquetas (lo usan el servidor y el navegador)
  js/demo-data.js  datos de prueba ficticios
  js/app.js        interfaz
  sw.js, manifest.webmanifest, icons/
api/               funciones del servidor (la llave nunca sale de aquí)
  nearby.js        busca y clasifica restaurantes cercanos
  place.js         ficha de un lugar por su identificador
  photo.js         entrega fotos sin exponer la llave
  geocode.js       convierte "Barrio Escalante" en coordenadas
  config.js        indica si hay llave configurada
server.js          servidor local sin dependencias
test/              pruebas
```

## Pruebas

```
node test/classify.test.js   reglas de las etiquetas
node test/api.test.js        servidor, contra un Google simulado
node test/edge.test.mjs      la función de Supabase
node test/ui.test.js         la app en vista de iPhone (requiere Playwright y Chrome)
```
