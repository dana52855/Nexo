# Laboratorio 23: Signals

Laboratorio aislado de Vite/React: no sustituye el Context de la aplicación final ni cambia sus dependencias. Los cuatro héroes son datos de prueba con costes únicos; el array de costes basta para derivar saldo y potencia en este ejemplo. La potencia usa la fórmula del dominio (redondear la suma de fuerza, inteligencia y velocidad dividida por tres). En la aplicación real no se identifica un héroe por su coste.

## Ejecutar

Desde la raíz, con Node >=22.12:

```sh
npm install --prefix labs/signals
npm test --prefix labs/signals
npm run typecheck --prefix labs/signals
npm run dev --prefix labs/signals
npm run build --prefix labs/signals
```

Abrir http://localhost:5174. Conservar el package-lock.json generado por npm; aún no se ha generado porque npm no resuelve registry.npmjs.org en el entorno.

## Experimento

En desarrollo, React Profiler registra los commits de cada uno de los cuatro consumidores por enfoque, excluyendo el montaje. Reiniciar contadores, reclutar Raíz (25), reclutar Órbita (30), retirar Raíz y cambiar turno una vez, en ambos paneles. Saldo esperado 100 → 75 → 45 → 70; potencia 0 → 20 → 50 → 30. Guardar los contadores reales que aparecen al final de la página. No se emplea useEffect para duplicar estado. Los consumidores Signals leen con useSignals; Context calcula durante render a partir de costes y turno compartidos. Se eligió un único Context para mostrar la granularidad de sus consumidores; dividir Contexts o usar selectores puede reducir commits. Los contadores miden commits, no rendimiento temporal ni llamadas de render; React puede agrupar actualizaciones. No comparar tiempos de producción con esta instrumentación.

## Comparación

Signals conviene cuando valores derivados y consumidores independientes cambian con frecuencia; computed registra dependencias automáticamente. Context es adecuado para estado compartido como sesión o equipo y se integra sin otra librería. El proyecto final conserva su reducer/Context y deriva sus cifras de IDs y catálogo. No se justifica migrar sin datos reales de rendimiento.

## Evidencias y límites

Se prepararon seis pruebas para saldo, inmutabilidad, subscribe, independencia, límites y potencia. El entorno devolvió EAI_AGAIN al consultar npm; no se ejecutaron las pruebas que requieren Signals ni el navegador, no se midieron commits reales y no se generó un lockfile. Referencias: https://github.com/preactjs/signals/tree/main/packages/core y https://github.com/preactjs/signals/tree/main/packages/react .

Se verificaron realmente los cuatro estados del modelo puro (`modelo.ts`) con Node 22.16.0: saldo/potencia 100/0, 75/20, 45/50 y 70/30. TypeScript estricto del modelo puro aprobado con tsc 5.8.3; huellas Git verificadas. El módulo presupuesto.ts no se pudo importar (ERR_MODULE_NOT_FOUND de @preact/signals-core). No equivale a ejecutar las seis pruebas completas.
