# Gestión de estado global

## Fuentes de estado

- Global: EquipoProvider usa Context y useReducer con un array de IDs. Las acciones añadir, retirar y vaciar conservan la firma de la guía y el máximo de cuatro IDs distintos, sin mutación.
- Remoto: useCatalogo obtiene y valida los héroes con Zod. El equipo se resuelve por ID a partir del catálogo actual, sin almacenar copias de las estadísticas en Context.
- Local: apertura del catálogo y editor de misión, configuración de misión y requisitos temporales del laboratorio.
- URL: búsqueda por nombre en q, con URLSearchParams y replaceState (no se agrega una entrada de historial por cada tecla); popstate sincroniza la búsqueda al navegar. Se preservan los demás parámetros, incluido el fixture, y el hash.

## Consistencia y persistencia

El equipo se restaura al montar EquipoProvider y se guarda automáticamente en localStorage bajo nexo.equipo.ids.v1 después de cada cambio. Retirar o vaciar persiste la nueva lista, y el mensaje de guardado solo corresponde al estado actual. Si el almacenamiento falla, se avisa y el equipo sigue disponible en memoria. No se envían escrituras a la API v1 de solo lectura. Este guardado es por navegador/origen; no sincroniza cuentas ni pestañas.

Recargar o desmontar el catálogo no elimina el equipo. Si un ID ya no aparece en una respuesta válida, se conserva como no disponible y puede retirarse; el coste y la potencia se marcan como parciales. La selección mostrada corresponde al último ID que permanece en el equipo. Vaciar está disponible incluso con el catálogo desmontado o con error.

## Pruebas y verificación

En archivos locales equivalentes a los subidos (huellas Git comprobadas), el esqueleto que devuelve estado pasó 1/5 pruebas y falló 4. El reducer implementado pasó las 5; las 4 pruebas adicionales de persistencia, normalización, resolución y URL también pasaron (9/9). Se utilizó Node 22.16.0. TypeScript 5.8.3 en modo estricto comprobó los módulos puros. El almacenamiento se simuló con un Map; las pruebas no realizan HTTP.

Desde la raíz:

```sh
npm ci
npm run test:estado
npm run test:hooks
npm run typecheck
npm run build
npm run dev
```

1. Recluta varios héroes; espera la confirmación de guardado automático y recarga la página. Comprueba que los IDs y el coste se restauran.
2. Retira un héroe, espera el guardado y recarga; no debe reaparecer. Vacía el equipo y repite.
3. Escribe Bruma: la URL debe incluir ?q=Bruma; recarga y comprueba que el filtro continúa. Al borrar el texto, q debe desaparecer.
4. Desmonta y monta el catálogo durante una carga: el equipo y el filtro se conservan.

El build completo y la comprobación del navegador no se ejecutaron en este entorno: faltan dependencias y no hay resolución DNS a GitHub/registro npm. Las pruebas locales no certifican la integración ni la calificación.
