# Servicios web (paso 17)

## Contrato

Los tres métodos viven juntos en apps/web/lib/servicios.ts, sin imports externos. La base pública es https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2, explícita para el editor docente independiente. No depende de process.env en este checkpoint. La carga del catálogo completo del paso 16 conserva su configuración por ambiente. No se añaden rutas al backend.

- obtenerHeroes(pagina): GET /heroes?pagina={pagina}, cache no-store. Devuelve la página completa con count, next, previous y results, sin transformar la respuesta.
- obtenerHeroe(id): GET /heroes/{id}, cache no-store. Devuelve el JSON recibido.
- crearEquipo(token, datos): POST /equipos con Authorization: Bearer y Content-Type application/json. El cuerpo es JSON.stringify(datos). Devuelve el JSON recibido.
- El error HTTP es una instancia de Error con status numérico y el mensaje de la API si llega como texto en mensaje, message o error. Si no hay un mensaje interpretable, usa Error HTTP {status}. Los fallos de red se propagan sin modificar. No se reintenta POST automáticamente.

## Integración

/catalogo sigue siendo SSR. Usa obtenerHeroes y valida la página y los resultados con el esquema del dominio. Los filtros operan sobre la página actual; los enlaces anterior/siguiente preservan los parámetros vigentes. El detalle /heroes/[id] llama a obtenerHeroe, acepta el nombre e ID recibidos y muestra estadísticas disponibles. HTTP 404 se dirige a not-found. Hay loading, error y reintento en ambos segmentos.

FormularioEquipo usa el Context de equipo y el Context de sesión existente. Solo permite enviar con una sesión real, nombre no vacío y entre uno y cuatro IDs distintos. Muestra guardado, éxito o error, y conserva el borrador al fallar. No se guardan ni se inventan tokens. El login sigue pendiente del paso 19; asignaciones y validación completa de respuestas siguen pendientes de los pasos posteriores. La prueba de POST es simulada, no crea equipos reales.

## Evidencias

Node 22.16.0: 7/7 pruebas controladas de tests/servicios.test.mjs, incluyendo HTTP 400, 401, 404 y 503 con status numérico, error sin JSON, error de red, método, ruta, cuerpo y cabeceras. TypeScript 5.8.3 estricto del archivo servicios.ts aprobado. Las huellas Git de ambos archivos coinciden con los probados.

Desde la raíz: `node --experimental-strip-types --test tests/servicios.test.mjs`.

Para comprobar la integración, instalar dependencias raíz y apps/web, configurar .env.local desde el ejemplo, ejecutar typecheck, build y dev. Abrir /catalogo, cambiar página, filtrar y abrir un héroe real. Probar 404, carga lenta y reintento. Tras implementar la sesión, guardar con una cuenta propia de prueba y comprobar el resultado en la API. No guardar claves en el repo.

La referencia MDN de Fetch fue accesible: https://developer.mozilla.org/es/docs/Web/API/Fetch_API/Using_Fetch. La guía https://frontend-ucaldas-yanethm.fly.dev/guias/nexo-servicios-estudiante.md no fue accesible desde la herramienta; se utilizó el contrato transcrito en el enunciado. El validador docente, Next.js real, instalación y build completo no fueron ejecutados. La rama depende del PR #16 y del esqueleto Next.js del PR #15, pendientes de instalación reproducible; no fusionar hasta resolverlos.
