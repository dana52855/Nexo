# Arquitecturas de rendering (paso 16)

## Decisiones

- SSG: /informacion es force-static y no consulta la API ni la sesión. El contenido se genera en el build; el layout contiene cabecera y proveedores cliente.
- SSR y RSC: /catalogo es un componente de servidor async y force-dynamic. Consulta GET /catalogo con cache: "no-store", valida la respuesta mediante el esquema Zod compartido y comprueba IDs positivos, seguros y únicos. No crea un backend.
- Composición RSC y cliente: CatalogoCliente recibe héroes serializables. Los nombres y controles pueden llegar en el HTML prerenderizado, incluso por streaming; la hidratación conecta los eventos. El código de carga y validación no es parte del módulo cliente. useSearchParams y replaceState mantienen filtros compartibles sin pedir el catálogo por tecla.
- CSR: /formacion/[id] obtiene el catálogo en el servidor. PlanificadorCSR usa next/dynamic con ssr:false desde un componente cliente: la lista interactiva se renderiza en el navegador, no en el HTML inicial del planificador. El Context y el reducer comparten IDs; el resumen se calcula localmente. Guardar y asignar misiones siguen pendientes.
- Loading y error: límites de segmento para el catálogo, además de los globales; error permite refresh y reset.

## Verificación

Se ejecutaron seis pruebas Node con fetch simulado: URL y no-store, normalización, datos sin constantes, HTTP 404/503, error de red original y JSON inválido. Esqueleto 0/6, implementación 6/6; TypeScript estricto del archivo principal aprobado. No se ejecutó Next.js completo.

Esta rama depende de feature/meta-frameworks (PR #15), que no tiene lockfile de apps/web ni instalación verificada. El entorno no resuelve registry.npmjs.org. El PR de tooling #13 también sigue pendiente. No fusionar hasta comprobar instalación, build y navegación de Next.js.

## Comprobar localmente

Desde la raíz:
```sh
npm ci
node --experimental-strip-types --test tests/catalogoServidor.test.mjs
cd apps/web
npm install
```
Copiar .env.example a .env.local (PowerShell: Copy-Item .env.example .env.local). Ejecutar npm run typecheck, npm run build y npm run start desde apps/web. Conservar el lockfile generado. Comprobar que el informe de build marca /informacion como estática y /catalogo como dinámica. En el navegador inspeccionar el código fuente de /catalogo y las respuestas de streaming; comprobar los nombres reales sin JS y los filtros con JS. En /formacion/1 comprobar el fallback y la aparición del planificador al cargar JS. Verificar loading con una respuesta lenta y error/reintento con una respuesta fallida en un ambiente de prueba. No declarar estas pruebas aprobadas hasta ejecutarlas.

Referencias: https://nextjs.org/docs/app/api-reference/functions/fetch y https://nextjs.org/docs/app/guides/lazy-loading.
