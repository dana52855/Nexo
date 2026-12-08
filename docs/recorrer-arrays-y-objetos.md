# Recorrer arrays y objetos

El módulo resumirEquipo conserva su firma y export. Usa reduce para sumar costes y estadísticas, Math.round una sola vez al final y map con Set para obtener roles únicos en orden de aparición.

## Integración del laboratorio

- map: muestra el catálogo filtrado, los integrantes del equipo y los roles disponibles.
- filter: mantiene la búsqueda del paso anterior y retira miembros por id.
- find: recupera el último héroe seleccionado en el equipo.
- some: evita reclutar duplicados y verifica si existe un miembro de cada rol.
- every: comprueba todos los roles requeridos seleccionados por el usuario.
- reduce: calcula coste y potencia total.
- Object.entries + map: recorre las estadísticas de cada ficha con un solo bloque de marcado.

Los roles requeridos se eligen entre los roles del catálogo real; no se inventa una misión ni se impone una regla de negocio del servidor. El equipo y los requisitos son locales y se reinician al recargar.

## Pruebas

Se ejecutó primero el esqueleto del ejercicio: fallaron tres pruebas (coste esperado 90, recibido 0; roles únicos; redondeo final). Tras completar la función, las cinco pruebas pasaron con Node 22.16.0 y el módulo pasó tsc --strict --noEmit con TypeScript 5.8.3 disponible localmente. El fixture sintético de tres héroes tiene costes 20, 30 y 40 y suma de estadísticas 633: potencia 211.

Desde la raíz, con Node 22.12 o superior:

```sh
npm ci
npm run test:resumir
npm run typecheck
npm run build
npm run dev
```

En el navegador, recluta varios héroes, comprueba que el coste, la potencia y los roles se actualicen; recluta el mismo dos veces y comprueba que no se duplica; retira un integrante. Selecciona uno o varios roles requeridos y verifica el mensaje de cumplimiento. Busca por nombre y comprueba que el equipo permanece. Las estadísticas se muestran en todas las fichas.

La instalación, el build completo y el navegador no se verificaron en el entorno local debido a la falta de acceso al registro npm.
