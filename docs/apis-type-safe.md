# APIs type-safe (paso 21)

## Contrato

respuestaEquipo.ts exporta el tipo Equipo completo, esEquipo como type guard e interpretarEquipo como unión discriminada. La respuesta se recibe como unknown, se comprueba cada campo y se conserva el mismo objeto si es válido. No se convierten datos con as ni se corrigen cadenas numéricas. id y usuarioId e integrantes son enteros positivos; coste y potencia son finitos no negativos; nombre y roles tienen el tipo indicado. No se imponen mínimos/máximos de integrantes ni unicidad en la respuesta porque el contrato del paso 21 no los pide; el esquema de entrada del paso 20 conserva sus propias reglas.

clienteEquipos.ts modela EntradaEquipo, las respuestas Equipo/Equipo[] y FalloEquipo (formato, HTTP, red o desconocido). Reutiliza los métodos REST del paso 18. guardarEquipoTipado ejecuta crearEquipo e interpretarEquipo, mediante exigirEquipo, antes de devolver datos a React. También se validan lista, detalle, reemplazo y actualización. No se altera el status ni el mensaje del error HTTP ni sus detalles, ni se sustituye la excepción original de red. SyntaxError al interpretar JSON exitoso se clasifica como formato; TypeError se clasifica como error de conexión en el contexto de fetch. Los fallos no reconocidos se muestran como desconocidos.

## Integración

FormularioEquipo solo muestra el nombre, ID, coste, potencia, integrantes y roles confirmados por la API tras validar el recurso. El planificador se sincroniza con los IDs confirmados cuando caben en sus reglas (máximo cuatro distintos); si no, se avisa. Después se vuelve a consultar la lista validada. Si el guardado produjo una respuesta inválida, no se muestra éxito ni se modifica el planificador; el usuario debe consultar Mis equipos antes de repetir porque el servidor podría haber realizado la escritura. Un fallo de recarga después de un guardado validado no oculta la confirmación del guardado.

EditorEquipo distingue fallo de formato, HTTP y conexión, y conserva los errores por campo y la gestión de 401. Mis equipos utiliza el cliente tipado también para listar, consultar, crear, actualizar y reemplazar; DELETE y las asignaciones mantienen el comportamiento de los pasos previos. No se añade backend, Server Action ni tRPC.

## Evidencia

Node 22.16.0: 10/10 pruebas de respuestaEquipo y 7/7 pruebas de clienteEquipos (17/17). Los casos incluyen id string, campos ausentes, null, IDs no positivos/no enteros, NaN e Infinity, roles alterados, listas inválidas y JSON mal formado. Una entrada con forma válida recibe HTTP 400 simulado con error.mensaje y detalles por campo: se comprueba el rechazo HTTP sin confundirlo con la validación de respuesta. También se comprueba que un 201 inválido no produce Equipo y que un TypeError de fetch conserva su identidad. TypeScript 5.8.3 global: tsc --strict --noEmit --target ES2020 --module ESNext --moduleResolution bundler --allowImportingTsExtensions en respuestaEquipo.ts, clienteEquipos.ts y operaciones.ts, aprobado. Huellas Git de los cinco archivos probados verificadas. No se enviaron escrituras reales.

Desde raíz:
```sh
npm run test:type-safe --prefix apps/web
```
O bien:
```sh
node --experimental-strip-types --test tests/respuestaEquipo.test.mjs tests/clienteEquipos.test.mjs
```

La verificación del proyecto completo necesita instalar Next.js y las dependencias heredadas del paso 20. npm view next@16.5.1 vuelve a fallar con EAI_AGAIN en registry.npmjs.org; no se ha ejecutado el build ni la interfaz real ni el validador docente. No hay lockfile de Next.js validado. No fusionar antes de resolver instalación reproducible y verificar la aplicación. Esta rama parte de feature/formularios-complejos y conserva los pasos anteriores.

Referencia: https://www.typescriptlang.org/docs/handbook/2/narrowing.html
