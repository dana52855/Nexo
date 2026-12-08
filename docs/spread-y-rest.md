# Spread y rest

El módulo packages/dominio/reclutar.ts conserva las dos funciones del ejercicio y exporta MAX_HEROES para compartir el límite de cuatro con la UI.

- Spread: [...equipo, heroe] crea un array nuevo, conservando las referencias de sus integrantes. Si hay un ID repetido o el equipo está completo, reclutar devuelve el array original.
- Rest: sumarCreditos(...costes) recibe cualquier cantidad de argumentos numéricos y reduce los suma desde cero.
- El resumen del equipo usa sumarCreditos(...equipo.map(heroe => heroe.coste)), combinando spread en la llamada y rest en la declaración.
- App usa una actualización funcional de React que mantiene equipo y último ID en el mismo estado; una operación rechazada no modifica ninguno. La tarjeta indica Reclutado o Equipo completo y deshabilita el botón. Retirar libera un cupo.

## Pruebas

En un directorio local con los módulos y fixtures controlados, el esqueleto inicial pasó 1/6 pruebas y falló 5 (cuatro por el error de función incompleta y una porque 0 no es 90). La solución pasó 6/6; además, las cinco pruebas del resumen anterior pasaron (11/11 en total). La prueba de inmutabilidad congela el array y sus integrantes con Object.freeze y verifica que se crea una referencia nueva. La comprobación TypeScript estricta de ambos módulos pasó con TS 5.8.3 y Node 22.16.0. No hay llamadas HTTP en estas pruebas de funciones puras.

Desde la raíz del repositorio:

```sh
npm ci
npm run test:reclutar
npm run test:resumir
npm run typecheck
npm run build
npm run dev
```

Comprueba en el navegador: recluta cuatro héroes distintos, verifica que se muestran cuatro de cuatro y que no se permite un quinto; retira uno y recluta otro. Los créditos deben coincidir con la suma de los integrantes. La búsqueda y la validación Zod se conservan.

El build completo y la prueba de UI no se ejecutaron en el entorno local: no resuelve github.com ni registry.npmjs.org. Las pruebas locales no certifican integración, publicación ni calificación.
