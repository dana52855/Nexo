# Formularios complejos (paso 20)

## Contrato del checkpoint

formulario.ts solo importa z de Zod y exporta equipoSchema y leerFormulario. El nombre se recorta antes de validar 3 a 60 caracteres; integrantes contiene 2 a 4 enteros positivos distintos. FormData.getAll conserva todos los controles del mismo nombre y se convierte cada texto a número; archivos y valores no numéricos se rechazan. safeParse conserva la unión success/data/error. No se inventan IDs ni se reemplazan datos recibidos.

## Integración

EditorEquipo usa useForm, zodResolver(equipoSchema) y Controller sobre integrantes: los campos se añaden o retiran dinámicamente sin transformar el estado del formulario en un array de objetos. La API recibe directamente number[]. Los errores de nombre e ID se presentan junto al control, y los de cantidad y duplicados junto al grupo de integrantes. Se reutiliza el editor en formación y en las operaciones CRUD de Mis equipos. En PATCH se envía nombre e integrantes validados; PUT y POST usan la misma forma. En formación, los IDs iniciales vienen del Context y, tras una creación confirmada, se sincroniza el equipo con los IDs enviados y se vuelve a listar. No se reintenta una escritura automáticamente.

FormularioAcceso utiliza React Hook Form y Zod para comprobar presencia de alias y clave; no añade restricciones de longitud no verificadas ni altera la contraseña. La sesión sigue en memoria.

FormularioMision valida nombre y lugar presentes, presupuesto entero de 1 a 1000, objetivo entero de 1 a 400 y roles requeridos sin repetición (los límites de presupuesto y objetivo proceden del marcador docente anterior). Los roles se obtienen del catálogo. Se permite una lista de roles vacía porque el enunciado disponible no especifica mínimo. Solo un coordinador puede utilizar el formulario, y POST /misiones envía Bearer y JSON; la API debe autorizar de nuevo. La comparación del equipo con los requisitos de una misión específica queda pendiente de obtener esa misión en el paso 22. El formulario JSON de asignaciones sigue provisional.

Los servicios preservan el mensaje y status HTTP y los detalles de validación cuando se reciben en error.detalles/error.campos. Se presentan errores generales y, si el objeto de detalles contiene mensajes por campo reconocibles, setError los vincula al control. No se ha confirmado el formato exacto de detalles de la API real; no se inventan errores de campo si no se pueden interpretar.

## Verificación

En Node 22.16.0 se ejecutaron 3 pruebas nuevas de detalles HTTP y mapeo de errores y 12 pruebas de regresión de autenticación (15/15 aprobadas, todas con fetch simulado). TypeScript estricto de erroresFormulario.ts, operaciones.ts y autenticacion.ts aprobado con tsc global. Se verificaron las huellas Git de estos módulos, las pruebas ejecutadas y formulario.ts.

Se prepararon 9 casos en tests/formulario.test.mjs para nombre recortado, límites, campos inválidos, IDs repetidos, number[], misión y mensajes por campo. No se ejecutó esta suite: el intento de importar formulario.ts devuelve ERR_MODULE_NOT_FOUND: zod, npm view devuelve EAI_AGAIN y el registro no es accesible. No se ha comprobado el resolver, el formulario React, el build ni el validador docente. No se genera un lockfile ficticio.

Referencias consultadas: https://zod.dev/api, https://developer.mozilla.org/en-US/docs/Web/API/FormData/getAll, https://react-hook-form.com/docs/usefieldarray y https://github.com/react-hook-form/resolvers. Se utilizó el contrato transcrito en el ejercicio y el marcador de coordinación del repositorio; la guía docente de servicios sigue sin abrirse.

## Ejecutar

Desde la raíz, con Node 22.12 o superior y acceso a npm:
```sh
npm ci
npm install --prefix apps/web
npm run test:formularios --prefix apps/web
npm run typecheck --prefix apps/web
npm run build --prefix apps/web
npm run dev --prefix apps/web
```
Configurar apps/web/.env.local desde .env.example. Conservar los lockfiles reproducibles de cada proyecto. Probar agregar y retirar IDs, nombre corto, duplicados, dos y cuatro integrantes, errores HTTP, y guardado/recarga con cuenta propia. Verificar que coordinación rechaza al operador y que un coordinador puede publicar una misión de prueba. No subir credenciales ni tokens. No se hicieron peticiones reales.

La rama parte de feature/autenticacion-y-autorizacion y acumula los PR #15–19, con instalación de Next.js todavía pendiente. Se añade Zod 3.25.76, React Hook Form 7 y resolvers 5 a apps/web/package.json. No fusionar hasta generar el lockfile real y verificar instalación y build.
