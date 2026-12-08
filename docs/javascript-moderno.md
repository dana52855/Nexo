# JavaScript moderno

`etiquetaMision` desestructura `mision ?? {}` y usa el operador nullish coalescing para aplicar "Sin misión" y 100 solo cuando el campo es null o undefined. Un nombre vacío y un presupuesto cero son datos explícitos, no valores ausentes.

## Módulos ES y carga bajo demanda

App.tsx importa la función de dominio y desestructura su resultado. El editor de misión vive en otro módulo, EditorMision.tsx, con exportación por defecto. Al pulsar Editar misión, el callback ejecuta `await import("./EditorMision")`; el import de tipo `typeof import(...).default` no descarga el módulo. App muestra carga, error con reintento o el componente cargado. El editor usa `mision?.nombre ?? ""` y `mision?.presupuesto ?? ""` y actualiza el objeto sin mutarlo. Cerrar el editor conserva los valores; restablecerlos elimina la misión local. No se crean ni modifican misiones del servidor ni se impone el presupuesto como una nueva regla de reclutamiento.

## Pruebas y comprobación

El esqueleto inicial falló 5/5 pruebas, incluyendo los valores esperados Sin misión y 100. La solución pasó 5/5 con Node 22.16.0 y la comprobación estricta del módulo pasó con TypeScript 5.8.3. Son pruebas puras con casos controlados y sin llamadas HTTP.

Desde la raíz:

```sh
npm ci
npm run test:etiqueta
npm run typecheck
npm run build
npm run dev
```

1. Sin editar, verifica el nombre Sin misión y presupuesto 100.
2. Abre DevTools > Network, recarga y comprueba que EditorMision no se solicita inicialmente. Pulsa Editar misión: debe solicitarse el módulo (o chunk al usar npm run preview tras el build).
3. Escribe un nombre y presupuesto 0; comprueba que se conserva 0. Borra el nombre después de escribirlo: el resumen indica explícitamente Nombre vacío (se conserva).
4. Pulsa Restablecer misión para recuperar los valores predeterminados.
5. Cierra y vuelve a abrir el editor; el módulo ya cargado puede reutilizarse desde la caché.

No se verificó el build completo ni el navegador en el entorno local debido a la falta de resolución DNS de github.com y registry.npmjs.org. Estas pruebas no certifican integración, publicación ni calificación.
