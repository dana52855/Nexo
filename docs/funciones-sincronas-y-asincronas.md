# Funciones síncronas y asíncronas

## Puntuación síncrona

`puntuarEquipo(equipo)` calcula la potencia con reduce y Math.round al final, sin promesas ni peticiones. `resumirEquipo` la utiliza y conserva la fórmula y la interfaz anteriores.

## Carga asíncrona

`cargarJSON<T>(url, signal)` espera fetch, comprueba response.ok, lanza un error con el estado HTTP si falla y devuelve response.json(). El genérico no valida datos externos. App usa cargarJSON<unknown> y valida el resultado con Zod antes de almacenarlo.

`Promise.all` inicia en paralelo la carga del catálogo y la importación dinámica del módulo de validación Zod. No se inventa un segundo endpoint: son dos operaciones asíncronas independientes, una petición HTTP y una carga de módulo. El fixture inválido del paso anterior se conserva.

App crea un AbortController por intento y guarda el controlador activo en una referencia. Cancelar carga aborta la petición pendiente y muestra un mensaje con opción Reintentar. La limpieza del efecto también cancela cargas obsoletas; sus resultados no pueden sobrescribir el estado actual. Una recarga crea una señal nueva. El import dinámico no se puede cancelar, pero se descarta su resultado si la señal ya está abortada.

## Pruebas y evidencia

Con Node 22.16.0 y fetch simulado, el esqueleto inicial falló 6/6 pruebas; la solución pasó las seis (HTTP 200, 404 sin leer el JSON, propagación de señal, cancelación de petición pendiente con AbortError, error de red y JSON inválido). Las once pruebas de reclutamiento y resumen anteriores también pasaron: 17/17 en total. La comprobación estricta de los módulos cargar, resumir, reclutar y tipos pasó con TypeScript 5.8.3 local. No hubo llamadas HTTP reales en las pruebas.

Desde la raíz del proyecto:

```sh
npm ci
npm run test:cargar
npm run test:resumir
npm run test:reclutar
npm run typecheck
npm run build
npm run dev
```

Para demostrar la cancelación en el navegador, abre DevTools > Network, desactiva la caché y selecciona una conexión lenta. En el laboratorio pulsa Recargar catálogo (o recarga la página), y mientras /catalogo esté pendiente pulsa Cancelar carga. Comprueba el mensaje Petición cancelada y el estado cancelado de la solicitud en Network. Pulsa Reintentar; debe comenzar una petición nueva. Recluta héroes y comprueba la potencia síncrona sin otra solicitud al servidor.

El build completo y el navegador no pudieron verificarse localmente porque el entorno no resuelve github.com ni registry.npmjs.org. La prueba de cancelación automatizada es simulada; el procedimiento anterior sirve para demostrar la cancelación real. No certifica integración, publicación ni calificación.
