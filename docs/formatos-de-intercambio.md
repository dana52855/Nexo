# Formatos de intercambio

## JSON: recursos

El catálogo v1 se obtiene con cargarJSON<unknown> y se valida mediante el esquema Zod en catalogo.ts antes de usar los héroes. JSON se analiza con response.json(); si la sintaxis es inválida se rechaza la promesa. La sintaxis válida no garantiza tipos ni reglas de negocio: Zod comprueba el objeto heroes, ID, nombre, rol, coste, estadísticas y arte opcional. JSON también almacena los IDs locales del equipo: se analizan y normalizan al restaurarlos. No representa archivos binarios directamente, funciones, undefined ni referencias circulares; no guardar secretos en localStorage.

## URLSearchParams: filtros compartibles

serializarFiltros(nombre, rol) devuelve las dos claves, incluso vacías; URLSearchParams codifica ñ, espacios, & y +. No concatena valores manualmente. App muestra el resultado serializado y el hook useBusquedaURL actualiza la URL real con nombre y rol. La URL real omite filtros vacíos, conserva otros parámetros y el hash, y admite enlaces anteriores con q (migran a nombre al editar). replaceState evita una entrada de historial por tecla y popstate sincroniza al navegar. Los roles se obtienen del catálogo, no se inventan; un rol desconocido en un enlace se muestra como no disponible y no coincide con héroes. Los filtros se aplican localmente a la respuesta validada; no se envían consultas a rutas inexistentes.

URLSearchParams devuelve texto, no tipos numéricos; get devuelve null si falta la clave y el primer valor si está repetida. La aplicación interpreta ausencia como filtro vacío, valida el rol contra los roles disponibles y usa comparaciones de texto para nombre. No colocar contraseñas, tokens ni otros secretos en una URL; puede quedar en historial y registros. Los límites de longitud dependen del navegador y servidor.

## FormData: formulario de filtros

Catalogo.tsx contiene un formulario con controles name=nombre y name=rol. Se crea new FormData(formulario) al cambiar un control o enviar el formulario. leerFormularioFiltros comprueba que hay exactamente un valor de texto para cada campo; rechaza archivos, ausencias y duplicados. Los vacíos se permiten. El formulario actualiza filtros y URL sin recargar ni enviar datos a la API docente de solo lectura. FormData permite archivos y claves repetidas y representa números como cadenas; si se enviara al servidor con fetch, usar body: formData y dejar que el navegador genere el Content-Type multipart/form-data y boundary. Validar tipos, tamaños y reglas de negocio también en el servidor; FormData no valida por sí mismo.

## Evidencia y pruebas

Con Node 22.16.0, el esqueleto inicial devolvía cadena vacía y falló 3/3 pruebas: al decodificar nombre se recibía null en vez de texto. La implementación pasó las tres pruebas y cuatro adicionales de URL y FormData (7/7). TypeScript 5.8.3 verificó en modo estricto filtros.ts y filtrosURL.ts con DOM y DOM.Iterable. Las huellas de los cuatro archivos probados coinciden con GitHub. No se hicieron peticiones HTTP. El build completo y la interfaz real quedan pendientes de comprobación: el entorno no tiene dependencias instaladas ni resolución DNS hacia npm y GitHub.

```sh
npm ci
npm run test:formatos
npm run typecheck
npm run build
npm run dev
```

En el navegador:
1. Escribe un nombre y selecciona un rol real. Comprueba que ambos filtros se combinan y aparecen en la URL.
2. Introduce un texto con ñ, espacios y &; observa la consulta serializada y recarga. Los controles conservan sus valores.
3. Copia la URL en otra pestaña y verifica los filtros. Limpia el formulario; se eliminan nombre y rol de la URL sin borrar otros parámetros.
4. Recluta un héroe, filtra el catálogo y comprueba que el equipo guardado permanece independiente.
