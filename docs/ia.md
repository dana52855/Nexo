# Desarrollo asistido por IA (paso 26)

Registro de tres usos de ChatGPT en Nexo. Los prompts se reproducen como extractos del enunciado realmente utilizado. Se distingue la revisión aportada por la estudiante (capturas del validador) de las comprobaciones del asistente; no se declara una revisión humana que todavía no ha ocurrido. No se incluyen credenciales, tokens, correos ni datos personales. Los IDs y mensajes de las pruebas son ficticios.

## Uso 1: normalización de una selección importada

**Prompt (extracto):** «Implementa normalizarIds(valor): si no es array devuelve []; conserva solo números enteros positivos, elimina duplicados conservando el orden y no modifica la entrada. Analiza esta propuesta de IA: valor.map(Number).filter(Boolean).»

**Fragmento propuesto por IA en el enunciado (rechazado):**

```ts
valor.map(Number).filter(Boolean)
```

**Revisión del contrato:** no comprueba si valor es array, convierte strings y booleanos, conserva negativos, decimales e Infinity, y no elimina duplicados. Aunque map y filter no modifican el array original en este ejemplo, eso no basta para cumplir los demás requisitos. Por ejemplo, para [2,"2",0,-3,1.5,true,2,9], devuelve [2,2,-3,1.5,1,2,9], no [2,9]. Se rechaza la sugerencia por modificar el significado de los datos.

**Corrección generada:**

```ts
export function normalizarIds(valor: unknown): number[] {
  if (!Array.isArray(valor)) return [];
  const ids = valor.filter(
    (id): id is number =>
      typeof id === "number" && Number.isInteger(id) && id > 0
  );
  return [...new Set(ids)];
}
```

Se conserva el orden de inserción y se crea un array nuevo. El contrato no limita el tamaño del resultado a cuatro ni exige enteros seguros; el importador aplica por separado el máximo de cuatro y comprueba que los IDs existen en el catálogo. La vista de importación muestra los descartes y requiere confirmación para reemplazar el equipo local. No se utiliza normalizarIds para ocultar errores de los formularios ni se altera equipoSchema.

**Prueba:** tests/normalizarIds.test.mjs, 10/10 aprobadas con Node 22.16.0. Incluye el contraejemplo de la propuesta, no arrays, strings, booleanos, NaN, Infinity, decimales, negativos, orden, duplicados, entrada congelada e importación. TypeScript estricto de normalizarIds.ts e importarSeleccion.ts aprobado. **Revisión humana pendiente:** comprobar el código en la guía y explicar cada condición; revisar también la vista previa antes de confirmar una importación.

## Uso 2: carga del catálogo (paso 16)

**Prompt (extracto):** «Implementa cargarCatalogoServidor(api): consulta GET {api}/catalogo con cache: "no-store" y devuelve el JSON recibido. Si falla HTTP lanza Error con status numérico; si falla la red propaga el error.»

**Fragmento recibido inicialmente:**

```ts
if (!respuesta.ok) {
  throw new Error(`Error HTTP ${respuesta.status}`);
}
```

**Revisión humana:** la estudiante remitió una captura del validador que mostró «Esperado: 400 · Recibido: undefined». La revisión posterior del asistente identificó que el número estaba en message, no en la propiedad status. Se rechazó esa parte de la primera propuesta.

**Corrección:**

```ts
throw Object.assign(new Error(`Error HTTP ${respuesta.status}`), {
  status: respuesta.status
});
```

**Prueba:** tests/catalogoServidor.test.mjs verifica status numérico 400, 404 y 503 y conserva el mensaje HTTP, además de URL, red y JSON. Según el registro del paso 16, 6/6 pruebas locales aprobadas tras corregir. No se afirma que el validador docente haya confirmado el nuevo intento. Referencia: PR #16.

## Uso 3: servicios REST (paso 17)

**Prompt (extracto):** «Implementa obtenerHeroes(pagina), obtenerHeroe(id) y crearEquipo(token, datos). HTTP fallido rechaza Error con status y mensaje; fallo de red rechaza Error.»

**Fragmento recibido inicialmente:**

```ts
const detalle = datos?.mensaje ?? datos?.message ?? datos?.error;
```

**Revisión humana:** la estudiante envió una captura con el caso «Conserva error.mensaje de la API». La propuesta no leía el mensaje dentro de error cuando este era un objeto. El asistente corrigió el acceso sin eliminar status.

**Corrección:**

```ts
const detalle =
  datos?.error?.mensaje ??
  datos?.mensaje ??
  datos?.message ??
  datos?.error;
```

**Prueba:** tests/servicios.test.mjs añade una prueba de error.mensaje anidado para los tres métodos, con status 403. Según el registro del paso 17, 8/8 pruebas locales aprobadas después de corregir. Se usó fetch simulado, no cuentas reales. La aprobación final del editor docente no está confirmada. Referencia: PR #17.

## Verificación de este paso

```sh
npm run test:ia
```

También se puede ejecutar directamente `node --experimental-strip-types --test tests/normalizarIds.test.mjs`. No necesita instalar dependencias. Se verificaron las huellas Git de los tres archivos probados. El typecheck de los dos módulos se realizó con tsc 5.8.3 global, no con el build completo. El navegador y el formulario de importación no se ejecutaron; los bloqueos anteriores de instalación de Next.js y lockfiles siguen pendientes. No se modifican dependencias ni se crea un backend.

## Referencias consultadas

- https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Number/isInteger
- https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray
- https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Set

La IA es una herramienta de apoyo: el código debe satisfacer el contrato, someterse a pruebas y ser revisado por la estudiante antes de entregar. Una prueba local no sustituye el comprobador docente ni la verificación de integración.
