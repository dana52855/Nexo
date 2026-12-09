# WebAssembly (paso 24)

## Implementación
wasm/potencia.wat exporta media(f64, f64, f64) -> f64 con local.get, f64.add, f64.const 3 y f64.div. No redondea. El laboratorio Vite carga labs/vite/public/potencia.wasm mediante fetch e instantiateStreaming. Si falla red, HTTP, MIME, compilación o exportación, utiliza mediaJS. Suma las medias y redondea una única vez. Muestra motor activo y permite simular fallo de carga y reintentar. No cambia el dominio anterior ni Next.js. El orden de las operaciones de punto flotante puede diferir del cálculo antiguo para casos fraccionarios extremos; los dos motores nuevos usan exactamente el mismo orden.

## Compilación y pruebas
```sh
npm run wasm:build
npm run test:wasm
npm run wasm:medir
```
wasm:build requiere WABT (wat2wasm en PATH). Este entorno no tiene wat2wasm y npm no resuelve. Se codificó directamente el binario equivalente de 57 bytes, con la firma e instrucciones del WAT; se validó y ejecutó con WebAssembly real en Node 22.16.0. No se ejecutó wat2wasm. Git contiene el binario con SHA f87c3f9372d67f66d5d92e70eea2d297bc9e880e, coincidente con el local. Regenerar con WABT cuando esté disponible y repetir pruebas. El texto WAT se revisó, pero no se compiló con WABT.

8/8 pruebas ejecutadas: medias enteras, cero, decimales y negativos; paridad de equipos, redondeo al final, fallback 404, red, MIME, binario corrupto, exportación ausente y medición. TypeScript estricto de potenciaWasm.ts aprobado (tsc 5.8.3). Huellas del binario, módulo TS, pruebas y script de medición verificadas.

## Medición real local
Node 22.16.0, HTTP loopback con MIME application/wasm, Cache-Control no-store, binario de 57 bytes, cuatro héroes, 100000 puntuaciones por ronda, cinco rondas. Carga incluye fetch, transferencia e instanciación. JS ya está cargado; no incluye descarga inicial de la aplicación JS. No es una medición en navegador, Internet ni producción.

| Ronda | JS cálculo ms | WASM carga ms | WASM cálculo ms | WASM total ms |
|---|---:|---:|---:|---:|
| 1 | 11.93 | 28.01 | 9.90 | 37.91 |
| 2 | 5.31 | 4.41 | 8.32 | 12.72 |
| 3 | 4.94 | 3.17 | 8.05 | 11.22 |
| 4 | 4.99 | 2.49 | 8.70 | 11.19 |
| 5 | 4.78 | 2.76 | 7.92 | 10.69 |

Paridad en las cinco rondas. JS fue más rápido incluyendo carga en todas. El coste fijo de transferencia e instanciación y el cruce JS/WASM importan para operaciones tan pequeñas. La primera ronda también incluye calentamiento. No generalizar estos tiempos.

## Límites
Con dependencias raíz instaladas, ejecutar npm run dev, reclutar héroes, comprobar motor activo, simular fallo y verificar que la potencia no cambia. El navegador y build Vite no se ejecutaron por el bloqueo npm. La rama parte de feature/signals y acumula PR anteriores pendientes; no fusionar hasta verificar instalación reproducible y resolver conflictos. Sin dependencias nuevas.

Referencias: https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Understanding_the_text_format y https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/instantiateStreaming_static .
