# REST API (paso 18)

## Contrato
Se implementan los doce métodos de operaciones.ts de forma autónoma, con la base pública v2 del enunciado. Todas las rutas privadas envían Authorization: Bearer. POST, PUT y PATCH envían Content-Type: application/json y el cuerpo recibido sin sustituir campos. GET devuelve el JSON de la API. DELETE devuelve undefined; nunca se lee JSON en HTTP 204. Los errores HTTP conservan status numérico y error.mensaje anidado, con alternativas si el cuerpo no contiene ese campo. Los errores de red se propagan sin transformar. No se añade un backend.

## Interfaz
Mis equipos monta Gestión de recursos solo si existe una sesión. Cada colección usa GET; consultar obtiene el recurso por ID. Los formularios llaman POST, PUT o PATCH y la eliminación pide confirmación antes de DELETE. Después de cada escritura exitosa se vuelve a solicitar la colección, sin sustituir el resultado por datos optimistas. Carga, vacío, error, reintento de consulta, confirmación y mensajes para 400/401/403/404/409. La formación utiliza crearEquipo y vuelve a listar después de crear. No se reintentan automáticamente las escrituras; ante un fallo de red ambiguo se debe consultar antes de repetir. La sesión sigue en memoria y su implementación de acceso corresponde al paso 19.

El contrato del usuario especifica nombre e integrantes para equipos. La referencia https://frontend-ucaldas-yanethm.fly.dev/guias/nexo-servicios-estudiante.md no se pudo abrir; no se han podido verificar los campos exactos de asignación. Por ello la interfaz de asignaciones ofrece un editor de objeto JSON con validación sintáctica y conserva los campos recibidos por las funciones, sin inventar su esquema. Es un formulario técnico provisional, no la interfaz final del paso 20/21. El detalle permite consultar el JSON del recurso para examinar la respuesta. La validación completa de recursos corresponde al paso 21.

## Evidencia
Node 22.16.0: 20/20 pruebas de tests/operaciones.test.mjs con fetch simulado. Las 12 rutas y métodos, token, cuerpos y datos de retorno se verificaron, al igual que los 5 estados HTTP (en los doce métodos), la propagación de error de red original, el error sin JSON y el 204 sin leer cuerpo. TypeScript 5.8.3 estricto del módulo aprobado. Huellas Git de los dos archivos probados verificadas. No se han creado, editado ni borrado recursos reales.

Desde la raíz:
```sh
node --experimental-strip-types --test tests/operaciones.test.mjs
```

Para comprobar el recorrido real, resolver primero la instalación de Next.js (PR #15-17), generar el lockfile y ejecutar build, iniciar sesión con cuenta propia al completar paso 19. Crear un equipo de prueba, consultar por ID, editar y reemplazar sus datos, confirmar la lista actualizada, y eliminarlo. Para asignaciones, consultar primero el contrato docente para completar el formulario JSON con los campos permitidos; eliminar asignaciones antes de borrar un equipo si el servidor responde 409. Comprobar 401/403 con una cuenta de prueba, sin acceder a recursos ajenos. No subir tokens. No se verificó el navegador, build completo ni validador docente; no fusionar mientras siga bloqueada la instalación.
