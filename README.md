# Curve Cycling Europe

Next.js (App Router), TypeScript, GSAP, Lenis y three.js.

```
npm install
npm run dev      # desarrollo
npm run build    # producción
```

## Publicar un evento o viaje

Añade un objeto a `content/rides.ts`. `kind` decide dónde sale:
`weekly` y `social` en Rides, `camp` en Rides y Expeditions, `expedition` en Expeditions.
Los eventos pasados desaparecen solos del calendario.

## Publicar una ruta

1. Copia el `.gpx` en `public/gpx/`.
2. Regístralo en `content/routes.ts`.
3. Para unirlo a un evento, pon su `slug` en el campo `route` del evento.

Mapa 3D, perfil, distancia, desnivel y descarga salen del archivo.
El relieve cubre 54 x 54 km alrededor de Málaga. Para rutas fuera de esa zona, cambia
`CENTER` y `SIZE_KM` en `scripts/build-terrain.mjs` y ejecuta `npm run terrain`.

## Tienda

`content/products.json` es una copia del catálogo de Shopify del 24/12/2026: precios y stock
no se actualizan solos. El carrito es propio y el pago abre el checkout de curvecycling.eu
con las variantes elegidas (`lib/cart.ts`). Las imágenes se sirven desde el CDN de Shopify.

Si cambias `products.json`, ejecuta `npm run backdrops`: calcula los colores de fondo que prolongan la foto
de cada producto en las tarjetas y en la portada de su ficha.

`npm run cards` crea copias ligeras (WebP) de las fotos editadas de `fotos-bicis-home/` (solo en local) para las tarjetas.
El nombre indica el producto: `N-<handle>-1-principal.png` y, si la hay, `N-<handle>-2-hover.png`.

`npm run specs` lee de la web original las especificaciones de las bicis (cuadro, grupos, ruedas, acabado) y las
guarda en `content/specs.json`; no vienen en el catálogo de la tienda.

Las URLs `/products/*` y `/collections/*` son las mismas que ahora; las `/pages/*` redirigen.
Si este sitio pasa a ocupar curvecycling.eu, Shopify necesita otro dominio (por ejemplo
shop.curvecycling.eu): cambia entonces todas las referencias a `https://curvecycling.eu`.

## Colores y vídeo

Todos los colores, también los del mapa 3D, están en `app/colors.css`.
El vídeo de portada está en `public/video/` (`hero.mp4`, `hero-mobile.mp4` y la imagen fija `hero.jpg`).
Es el de la página de expediciones de Curve, recortado para que el bucle no salte.

Las curvas de nivel de fondo salen de `node scripts/build-contours.mjs`. Su intensidad es `--contours` al final de `app/globals.css`.

## Fotos y vídeos de la portada

Guarda los archivos en `public/img/rrss/` y ejecuta `npm run social`: crea copias ligeras en
`public/img/rrss/web/`, que son las que usa la web. Los originales no se tocan. Salen por orden de nombre.

## Tipografías

Títulos en **MD Nichrome** (Dark y Bold) y texto en **Neue Montreal** (Regular y Medium).
Los archivos van en `public/fonts/` y se detectan por el nombre (`lib/fonts.ts`), por ejemplo
`MDNichromeTest-Dark.woff`, `MDNichromeTest-Bold.woff`, `NeueMontreal-Regular.otf`, `NeueMontreal-Medium.otf`.
Si falta uno se usa Jost (títulos) u Onest (texto).

- MD Nichrome, versión de prueba: https://mass-driver.com/trial-fonts. Solo vale en local; para publicar hace falta licencia web.
- Los tres archivos `PPNeueMontreal-*.woff2` salen de la fuente variable, con el peso fijado (400, 500 y 700): el iPhone
  no aplicaba el peso de la variable y mostraba el texto finísimo.
- Neue Montreal es de Pangram Pangram: https://pangrampangram.com. Para publicar hace falta su licencia comercial.

Los productos sin foto en la tienda usan la de `content/stand-ins.json`. En cuanto `content/products.json` traiga una propia, manda esa.
