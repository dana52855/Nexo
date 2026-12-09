# GraphQL (paso 22)

## Contrato y decisión
consultas.ts contiene las dos funciones autónomas. Ambas envían POST al endpoint público docente /api/nexo/v2/graphql con Content-Type application/json y cuerpo {query, variables}. Mision declara $id: Int! y selecciona nombre, lugar {nombre} y heroes {id nombre rol}. AsignarEquipo declara $input: AsignarInput!, pide id, equipoId y misionId, y utiliza Authorization: Bearer. No se interpolan valores de usuario en el documento GraphQL. Se devuelve el campo correspondiente de data, sin sustituirlo por datos fijos. Se rechazan errores GraphQL aun cuando HTTP sea 200 y haya data parcial; se conserva el primer mensaje. HTTP fallido conserva status y mensaje, y los errores de red se propagan. No se añaden resolvers, esquemas de servidor ni backend.

## Integración
/formacion/[id] incluye DetalleMision, componente cliente con carga, error y reintento; presenta nombre, lugar y héroes asociados con enlaces. respuestaMision.ts comprueba las estructuras de misión y asignación antes de mostrarlas. La consulta solo pide los campos de este checkpoint; no inventa presupuesto, objetivo o requisitos, que deben verificarse con el contrato completo antes de añadirlos al detalle. El planificador existente permanece disponible.

AsignadorEquipo muestra los equipos guardados de la sesión mediante listarEquiposTipados y las asignaciones mediante listarAsignaciones. Filtra las asignaciones por la misión actual, permite seleccionar un equipo y llama a asignarEquipo. Comprueba que el recurso confirmado corresponde a los IDs solicitados y actualiza ambas listas después de la mutación. Si falla la red o el formato, consulta de nuevo las listas antes de permitir reintentar; evita doble envío y bloquea una asignación ya visible o confirmada. Una respuesta HTTP 401 limpia la sesión conforme al Context anterior. No se crean tokens ficticios; la API sigue siendo responsable de autorizar y comprobar las reglas de misión. Al crear un equipo desde formación, el selector vuelve a consultar la lista. Las solicitudes son reales solo al ejecutar la app con una cuenta propia.

## Verificación
Node 22.16.0: 9 pruebas del transporte GraphQL con fetch simulado (POST, selección de campos mediante comparación de texto, variables, Bearer, HTTP 200 con errors y datos parciales, errors vacío, HTTP fallido, respuesta sin JSON y red, JSON mal formado), más 4 pruebas de validación de misión/asignación: 13/13 aprobadas. TypeScript 5.8.3 global en modo estricto de consultas.ts y respuestaMision.ts aprobado. Huellas Git de los cuatro archivos probados coinciden.

Se consultó https://graphql.org/learn/queries/. El esquema https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/graphql/schema no fue accesible desde la herramienta. Se utilizó exclusivamente la selección y tipos descritos en el enunciado para el contrato. No se ejecutó una consulta mediante un motor GraphQL ni se verificó el esquema real. No se realizaron peticiones de escritura reales.

Desde la raíz:
```sh
npm run test:graphql --prefix apps/web
```
Con instalación y .env.local configurados, ejecutar typecheck, build y dev de apps/web; navegar a /formacion/2, verificar la misión real y los héroes. Con cuenta propia de prueba, crear o seleccionar equipo, asignarlo, comprobar lista y simular error de conexión. El validador docente se ejecuta pegando consultas.ts completo en su editor.

## Bloqueos
El registro npm continúa sin resolverse en el entorno; no se ha instalado Next.js ni validado el lockfile, build o interfaz completa. La rama deriva de feature/apis-type-safe y acumula los PR #15–21. Mantener abierto hasta verificar instalación reproducible, esquema docente y aplicación real. No se añaden dependencias nuevas en este paso.
