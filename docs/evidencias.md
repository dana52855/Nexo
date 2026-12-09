# Evidencias de NEXO — pasos 1 a 29

## Alcance y versión comprobada

Base revisada: [ed56c2d](https://github.com/dana52855/Nexo/commit/ed56c2d8a321b00ec195ab4e4cdffa74ae80d249). [CI real de main 48406790908](https://github.com/dana52855/Nexo/actions/runs/48406790908) terminó correctamente: raíz, apps/web y labs/signals. El puente tests/vitest/legado.test.mjs ejecuta los archivos tests/*.test.mjs con Node; Signals tiene su propia suite. El paso 29 añade código y pruebas sobre esa base. Para identificar el commit exacto entregado ejecutar git rev-parse HEAD y conservar su ejecución CI. Los checks anteriores no certifican navegación real, API docente, publicación ni evaluación.

## Índice verificable

Una fila por paso. Las celdas vacías del paso 28 son intencionales: no se encontró el archivo ni una publicación confirmada en la revisión. No sustituir una evidencia real por un texto "pendiente" en los campos obligatorios.

| Paso | Tema | Ruta | Símbolo | Prueba real |
| --- | --- | --- | --- | --- |
| 1 | Gestores de paquetes | package.json | scripts, dependencies | npm ci — CI main 48406790908 |
| 2 | Primer proyecto React y Vite | labs/vite/src/TarjetaHeroe.tsx | TarjetaHeroe | npm run build — CI raíz 48406790908 |
| 3 | TypeScript profundizado | packages/dominio/catalogo.ts | validarCatalogo | tests/catalogo.test.mjs — CI raíz |
| 4 | Funciones flecha y anónimas | packages/dominio/filtrar.ts | filtrarHeroes | tests/filtrar.test.mjs — CI raíz |
| 5 | Recorrer arrays y objetos | packages/dominio/resumir.ts | resumirEquipo | tests/resumir.test.mjs — CI raíz |
| 6 | Spread y rest | packages/dominio/reclutar.ts | reclutar, sumarCreditos | tests/reclutar.test.mjs — CI raíz |
| 7 | JavaScript moderno | packages/dominio/etiqueta.ts | etiquetaMision | tests/etiqueta.test.mjs — CI raíz |
| 8 | Funciones síncronas y asíncronas | packages/dominio/cargar.ts | cargarJSON | tests/cargar.test.mjs — CI raíz |
| 9 | Hooks desde cero | labs/vite/src/useCatalogo.ts | useCatalogo | tests/iniciarCarga.test.mjs — CI raíz (lógica de carga) |
| 10 | Gestión de estado global | packages/dominio/equipoReducer.ts | equipoReducer | tests/equipoReducer.test.mjs y tests/estadoGlobal.test.mjs — CI raíz |
| 11 | Formatos de intercambio | packages/dominio/filtros.ts | serializarFiltros | tests/filtros.test.mjs y tests/formatos.test.mjs — CI raíz |
| 12 | Componentes UI modernos | labs/vite/src/EstadoCatalogo.tsx | EstadoCatalogo | tests/estadoCatalogo.test.mjs — CI raíz |
| 13 | Tooling y flujo de desarrollo | eslint.config.js | configuración ESLint | npm run lint y npm run typecheck — CI raíz |
| 14 | Testing frontend | tests/equipo.contrato.ts | probarReducer | tests/equipoContrato.test.mjs y Vitest — CI raíz |
| 15 | Meta-frameworks | apps/web/components/EnlaceHeroe.tsx | rutaHeroe | npm run typecheck y npm run build --prefix apps/web — CI web (compilación, no navegación) |
| 16 | Arquitecturas de rendering | apps/web/lib/catalogoServidor.ts | cargarCatalogoServidor | tests/catalogoServidor.test.mjs — CI raíz y web |
| 17 | Servicios web | apps/web/lib/servicios.ts | obtenerHeroes, obtenerHeroe, crearEquipo | tests/servicios.test.mjs — CI raíz y web |
| 18 | REST API | apps/web/lib/operaciones.ts | listarEquipos, crearEquipo, actualizarEquipo, eliminarEquipo | tests/operaciones.test.mjs — CI raíz y web |
| 19 | Autenticación y autorización | apps/web/lib/autenticacion.ts | iniciarSesion, obtenerUsuarioActual, cerrarSesion | tests/autenticacion.test.mjs — CI raíz y web; fetch simulado |
| 20 | Formularios complejos | apps/web/lib/formulario.ts | equipoSchema, leerFormulario | tests/formulario.test.mjs — CI raíz y web |
| 21 | APIs type-safe | apps/web/lib/respuestaEquipo.ts | esEquipo, interpretarEquipo | tests/respuestaEquipo.test.mjs y tests/clienteEquipos.test.mjs — CI raíz y web |
| 22 | GraphQL | apps/web/lib/consultas.ts | consultarMision, asignarEquipo | tests/consultas.test.mjs — CI raíz y web; fetch simulado |
| 23 | Reactividad y signals | labs/signals/src/presupuesto.ts | crearPresupuesto | labs/signals/tests/presupuesto.test.mjs — CI Signals |
| 24 | WebAssembly | wasm/potencia.wat | media | tests/potenciaWasm.test.mjs — CI raíz; binario real, WABT pendiente |
| 25 | Performance web | apps/web/lib/cacheCatalogo.ts | crearCacheCatalogo | tests/cacheCatalogo.test.mjs — CI raíz y web; mediciones HTTP en docs/performance-web.md |
| 26 | Desarrollo asistido por IA | packages/dominio/normalizarIds.ts | normalizarIds | tests/normalizarIds.test.mjs — CI raíz y web; docs/ia.md |
| 27 | CI/CD y DevOps | .github/workflows/ci.yml | verificar, verificar_web, verificar_signals | Roja 48406354252; verde 48406549446 y 48406790908 |
| 28 | Despliegue en producción |  |  |  |
| 29 | Profesionalización frontend | packages/dominio/revisarEntrega.ts | revisarEntrega | tests/revisarEntrega.test.mjs — 8/8 en Node 22.16.0; tsc estricto aprobado |

### Componentes UI modernos (pasos 30 y 31): paleta y tema

- `packages/estilos/primitivos.css` declara los 18 colores y dos familias de la referencia; `packages/estilos/semanticos.css` relaciona los usos con los primitivos mediante `var()`.
- Los componentes deben consumir `--color-acento`, `--color-foco` y otros nombres semánticos, no los nombres de colores de la paleta. La clase `.tema-formacion` redefine únicamente acento, hover y foco con los primitivos oro-300 y oro-200. Las propiedades personalizadas se heredan por cascada, por lo que el mismo CSS de un botón puede mostrar el tema lima o dorado según su contenedor, sin duplicar reglas ni cambiar el componente.
- Prueba reproducible: `node --test tests/primitivos.test.mjs tests/semanticos.test.mjs`. Comprueba nombres, valores, referencias existentes y las tres sustituciones exactas. La migración del CSS de los componentes y la aplicación del tema a la ruta quedan para la integración posterior; esta prueba no certifica el aspecto en navegador.
- Referencia: https://developer.mozilla.org/es/docs/Web/CSS/Using_CSS_custom_properties

### Componentes UI modernos (paso 33): base global

- Ruta: `packages/estilos/base.css`; símbolos: `:focus-visible`, `.kicker`, `.boton-primario`, `.superficie` y `@media (prefers-reduced-motion: reduce)`. Los cuatro CSS compartidos se importan en `labs/vite/src/main.tsx` en orden: primitivos, escalas, semánticos y base. App importa únicamente el CSS específico de disposición; el laboratorio usa las clases compartidas, con tema dorado en Misión actual. No se modifica Next.js en este paso.
- Prueba real: `node --test tests/base.test.mjs`, 4/4 aprobadas, huellas verificadas. Chromium con Playwright, documento HTML de prueba aislado cargando las cuatro hojas: a raíz 16px el cuerpo mide 16px y padding de superficie 24px; a 20px, cuerpo 20px y padding 30px. Botón lima rgb(201, 238, 133), botón dorado rgb(223, 196, 138), hover dorado rgb(243, 219, 159). Tab muestra foco de 2px y separación 4px/5px; con movimiento reducido, duración de transición 0s. La prueba aislada no sustituye ejecutar Vite con la API real.
- Las propiedades adicionales de las tres clases reutilizables son decisiones de implementación porque el enunciado no fija todas las declaraciones exactas. Se consultó MDN sobre focus-visible; el enlace en español de prefers-reduced-motion no fue accesible.

### Componentes UI modernos (paso 34): contraste de la paleta

- `packages/estilos/contraste.ts` exporta luminancia, contraste y cumpleAA; acepta solo #rrggbb, convierte sRGB a canales lineales y calcula luminancia relativa. contraste redondea a dos decimales para informar, cumpleAA compara la razón sin redondear (4.5:1 texto normal y 3:1 texto grande).
- `tests/contraste.test.ts` lee los primitivos y semánticos del CSS real, verifica siete pares de texto/acento en los temas lima y oro, entradas inválidas, simetría y umbrales. Ejecutar `npm test -- --run tests/contraste.test.ts`; la suite se incluye en CI. Aserciones independientes y TypeScript estricto del módulo comprobados localmente.
- Texto principal/suave/tenue sobre superficie: 14.03, 9.98 y 7.51:1. Acento lima/oro sobre fondo: 13.82 y 10.68:1. Texto sobre acento lima/oro: 12.43 y 9.61:1. Todos superan AA para texto normal.
- El borde decorativo #304243 sobre #0c181a da 1.71:1. Cuando el borde es necesario para reconocer un campo, WCAG 2.2 SC 1.4.11 exige al menos 3:1 contra colores adyacentes. Por eso los campos del laboratorio Vite usan --color-borde-fuerte (#6d897a): 4.74:1 sobre fondo, 4.21:1 sobre superficie y 3.78:1 sobre superficie elevada. Se conserva --color-borde para separadores y tarjetas decorativas. Los tests de pares no certifican conformidad de toda la interfaz.
- Referencias: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html ; https://www.w3.org/TR/WCAG22/#dfn-relative-luminance ; https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html

### Componentes UI modernos (paso 35): tokens en Next.js

- `apps/web/app/globals.css` importa primitivos, escalas, semanticos y base en ese orden; redefine exclusivamente las dos familias con las variables creadas por next/font y sus respaldos.
- `apps/web/app/layout.tsx` carga DM Sans y Space Grotesk con next/font/google, subconjunto latino y display swap, y aplica ambas variables a html. `next.config.ts` ya establece la raíz de Turbopack en el monorepo. No existe page.module.css en la aplicación.
- Los estilos específicos existentes se mantienen en componentes.css y esqueleto.css, sin duplicar los colores de la paleta. Los botones y campos consumen los tokens; la ruta de formación ya tiene tema-formacion. El paso no sustituye la portada pendiente ni modifica el comportamiento de la API.
- Prueba reproducible: `node --test tests/tokensNext.test.mjs`; el CI existente la ejecuta a través de Vitest y verifica `npm run build --prefix apps/web`. next/font/google necesita acceso a Google Fonts durante la compilación; los archivos se sirven desde la aplicación después de compilar. La comparación visual con la referencia docente queda pendiente.
- Referencias: https://nextjs.org/docs/app/getting-started/fonts y https://nextjs.org/docs/app/getting-started/css.

### Componentes UI modernos (paso 36): componentes con tokens

- `apps/web/components/TarjetaHeroe.module.css` usa los tokens de superficie, borde, radio, tipografía, espacio, sombra y duración. El desplazamiento de 3px y el borde de 1px son los valores explícitos del enunciado. `TarjetaHeroe.tsx` recibe el héroe real, su selección y el callback de reclutamiento; el botón usa boton-primario. Catálogo, retrato, cabecera, avisos Pendiente y gestión de recursos tienen módulos propios; los estilos de formularios compartidos y disposición de páginas permanecen reutilizables, sin colores duplicados.
- La selección mantiene el acento durante hover y el nombre enlazado hereda su color. El tema de formación cambia a oro sin redefinir la tarjeta. El bloque de movimiento reducido elimina su desplazamiento.
- Prueba: `node --test tests/tarjetaTokens.test.mjs`, integrada en CI. Chromium real, HTML aislado con CSS de Git verificado por huellas: nueve aserciones aprobadas (borde y botón lima rgb(201,238,133), oro rgb(223,196,138), hover borde fuerte rgb(109,137,122) y traslación -3px, selección conservada durante hover, movimiento reducido sin transformación ni transición). Se capturó el resultado aislado con datos ficticios; no se pudo contrastar con una captura de la referencia docente ni ejecutar el catálogo completo con la API. La captura comparativa de la app real junto a la referencia sigue pendiente.
- Referencia: https://nextjs.org/docs/app/getting-started/css#css-modules

## Decisiones técnicas y pendientes

- npm y tres lockfiles reproducibles; Vite para laboratorio, Next.js para frontend final, API docente v2 sin backend propio. Context para equipo y sesión; Zod y type guards validan entradas y respuestas por separado. GraphQL usa variables y Bearer únicamente cuando corresponde. Signals y WASM se mantienen aislados. Caché solo pública. Más detalle en los documentos de cada tema en docs/.
- PR revisado y fusionado: [#27](https://github.com/dana52855/Nexo/pull/27); [test negativo real](https://github.com/dana52855/Nexo/actions/runs/48406354252). Historial: [commits](https://github.com/dana52855/Nexo/commits/main/). No declarar revisión humana de este PR sin confirmación de un revisor.
- Pendiente 28: script, URL HTTPS verificable, GET /catalogo y /salud, login/CRUD con cuenta propia, rutas directas y ensayo de rollback. No publicar credenciales.
- También quedan pendientes las pruebas E2E reales, el comprobador docente, la medición de commits de Signals en navegador, WABT y Lighthouse. Las pruebas controladas y el build no sustituyen estas evidencias.
- Recursos: catálogo y arte original de la API docente NEXO, uso educativo según README; no se comprobó licencia de redistribución. No atribuirles una licencia libre ni redistribuirlos fuera del reto sin permiso. Dependencias de terceros: conservar sus licencias y consultar npm metadata/archivos LICENSE de las versiones instaladas. No se añade una licencia al código del proyecto sin autorización.

## Incidencias, revisión y mejora

| Incidencia | Evidencia y resolución |
| --- | --- |
| Error HTTP sin status | Revisión anterior del comprobador: esperado 400, recibido undefined. Corregido en catalogoServidor.ts y probado en tests/catalogoServidor.test.mjs. |
| Mensaje anidado perdido | Revisión anterior: conservar error.mensaje. Corregido en servicios.ts y pruebas de errores. |
| npm ci / edgesOut | PR #27: regeneración real de lockfiles con npm 11 y pipeline verde, sin ignorar errores. |
| README desactualizado | La revisión actual encontró instrucciones de instalación con npm install y texto de esqueleto previo, pese a que ya existen lockfiles y apps/web. Mejora realizada: README con instalación desde cero mediante npm ci, configuración de entorno y comandos separados para los tres proyectos. |

### Feedback de una persona — pendiente de recibir

Solicita a una compañera que clone el repositorio en una carpeta nueva, siga únicamente README.md, ejecute la aplicación y compruebe catálogo, selección y rutas directas. Pídele que registre sistema operativo, versión de Node, comandos, resultado, error encontrado y una mejora concreta. No compartir cuentas ni claves. Añadir aquí su feedback real y el commit de la mejora posterior. La mejora documental anterior deriva de una revisión técnica, no de un ensayo humano nuevo.

## Revisar el índice

Desde la raíz, Node 22.12 o superior:

```sh
npm run test:entrega
npm run revisar:entrega
```

El segundo comando lee esta tabla y devuelve lista:false, faltantes:[28] con el índice actual; termina con código 1 si hay huecos. Solo comprueba estructura, no existencia de archivos ni ejecución de las pruebas. No se integra como gate de CI mientras la publicación esté pendiente; sí se ejecutan las pruebas unitarias de revisarEntrega a través de Vitest.

## Ensayo de defensa (5 minutos)

- 0:00–0:45: explicar objetivo, Vite, Next.js, dominio y API externa.
- 0:45–1:45: demostrar catálogo, carga/error, filtro y reclutar; explicar estado derivado y límites.
- 1:45–2:45: demostrar login y CRUD solo con cuenta propia, validación Zod y respuestas type-safe; explicar token en memoria.
- 2:45–3:30: consultar misión GraphQL y explicar variables y errors incluso HTTP 200.
- 3:30–4:15: comparar Signals/Context, WASM/JS y caché con sus mediciones y límites.
- 4:15–5:00: mostrar rojo/verde, índice, incidencia corregida y estado real del despliegue. Si no está publicado, decirlo. Practicar con cronómetro y anotar feedback; este guion no acredita ensayo realizado.

Referencias: https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Map ; https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Array/filter ; https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Array/every .
