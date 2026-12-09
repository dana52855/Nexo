# Autenticación y autorización (paso 19)

## Contrato
autenticacion.ts conserva los cuatro métodos y Credenciales de la guía; no importa módulos externos. Registro y login envían JSON de usuario y clave a /auth/registro y /auth/login. /auth/me usa GET y Bearer; /auth/logout usa POST y Bearer, devuelve void y omite JSON en 204. Los errores HTTP conservan status numérico y error.mensaje; la red se propaga sin transformación. No se elige el rol desde el formulario.

## Integración
FormularioAcceso alterna registro/login con etiquetas, clave de tipo password, bloqueo de doble envío, estado de carga y error. Guarda la sesión validada en SesionProveedor y navega a campaña sin recargar. Context conserva el token exclusivamente en memoria, verifica /auth/me y permite reintentar esa verificación. Una respuesta 401 de una operación privada limpia solo la sesión a la que corresponde el token; una respuesta tardía no debe invalidar una sesión nueva. useCallback estabiliza las funciones usadas por los efectos, no se introduce para afirmar mejoras de rendimiento. La cabecera muestra el alias y el botón Salir: primero pide revocación al servidor; si tiene éxito o recibe 401 limpia la sesión; si falla la red conserva la sesión y permite reintentar. No se escriben tokens en localStorage ni cookies. Recargar obliga a ingresar de nuevo.

Mis equipos redirige a ingresar sin sesión; coordinación muestra acceso denegado si el rol no es coordinador. La protección visual no reemplaza la autorización de la API. El formulario de equipos y el gestor privado limpian sesión en 401. No se implementa un backend ni la publicación de misiones del paso siguiente.

## Evidencia
Node 22.16.0: 12/12 pruebas de tests/autenticacion.test.mjs ejecutadas con fetch simulado; TypeScript 5.8.3 estricto de autenticacion.ts y operaciones.ts aprobado. Huellas Git de los tres archivos coinciden. El test de revocación inicia sesión simulada, consulta equipos, cierra sesión (204) y comprueba que el token previo recibe 401. La API simulada no prueba el comportamiento de la API real. Se añade tests/e2e/revocacion.spec.ts opt-in con cuenta propia y variables NEXO_ALIAS y NEXO_CLAVE; no se ejecutó contra el servidor. Se adapta el recorrido existente a navegación mediante enlaces porque una recarga destruye el token.

Ejecutar desde raíz:
```sh
node --experimental-strip-types --test tests/autenticacion.test.mjs
```
Con dependencias E2E instaladas y variables de una cuenta propia de prueba, ejecutar npx playwright test tests/e2e/revocacion.spec.ts. No subir claves ni imprimir tokens. Verificar registro, login, alias, me, logout, fallo de red y reintento en navegador después de resolver la instalación Next.js. El formulario de registro/login valida presencia; las reglas completas de campos corresponden al paso 20.

La guía externa https://frontend-ucaldas-yanethm.fly.dev/guias/nexo-paso-19-estudiante.md no se pudo abrir; se siguió el enunciado transcrito y el tipo de sesión del esqueleto docente. No se comprobó validador docente, build completo, React ni E2E real. DNS de registry.npmjs.org sigue bloqueado. Esta rama parte de feature/rest-api, que acumula PR #15–18; no fusionar mientras no se verifique instalación y lockfile.
