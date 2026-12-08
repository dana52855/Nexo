# TypeScript profundizado

`tsconfig.json` ya activa `strict: true`; se conserva. `EstadoCarga<T>` es una unión discriminada: solo el estado listo contiene datos y solo error contiene mensaje. `esObjeto` estrecha unknown a Record<string, unknown>; el validador también rechaza arrays como raíz.

`validarCatalogo` usa Zod para comprobar id, nombre, rol, coste, fuerza, inteligencia, velocidad y el arte opcional. La respuesta de fetch se trata como unknown y no se guarda en App hasta pasar safeParse. No se convierten automáticamente textos a números. El error incluye la ruta del campo inválido.

## Comprobación reproducible

Desde la raíz con Node 22.12 o superior:

```sh
npm ci
npm run typecheck
npm run test:catalogo
npm run build
npm run dev
```

1. Abre la dirección de Vite: debe mostrar el catálogo real y permitir reclutar.
2. Agrega `?fixture=catalogo-invalido` a esa dirección (por ejemplo, http://localhost:5173/?fixture=catalogo-invalido).
3. El fixture contiene un héroe con coste "100" en vez de 100. Debe aparecer una alerta con `Catálogo inválido: heroes.0.coste` y el detalle de Zod, sin tarjetas ni datos de ese fixture.
4. Quita el parámetro y recarga para volver al catálogo real.

El fixture está disponible únicamente en desarrollo. Las pruebas unitarias comprueban el validador con datos válidos e inválidos, incluyendo el coste textual. La comprobación de UI se realiza en el navegador con los pasos anteriores.

Zod 3.25.76 se fija en package.json y en el único package-lock.json; no se alteran las versiones anteriores.
