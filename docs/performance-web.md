# Performance web (paso 25)

## Caché
cacheCatalogo.ts conserva la promesa pendiente o exitosa. Invalidar elimina la referencia, y el rechazo solo elimina la promesa si todavía es la vigente. Un resultado antiguo no modifica la nueva caché. El catálogo SSR utiliza una caché de páginas públicas por proceso, limitada a 32 entradas (expulsión de la menos recientemente consultada); se valida el JSON antes de almacenar el éxito. Actualizar usa una acción de servidor para invalidar y consultar la página actual y muestra la respuesta validada, o conserva datos anteriores si falla. Los registros del servidor muestran cada carga real y su duración. No se cachean equipos, asignaciones, usuario ni tokens. No es una caché distribuida: cada instancia puede tener datos diferentes; se reinicia al terminar el proceso. No se añade TTL al contrato, por lo que los datos pueden quedar desactualizados hasta actualizar, expulsar la entrada o reiniciar. No se cambia la API docente ni se añade un endpoint HTTP propio.

## Experimento reproducible realizado
Node 22.16.0, servidor HTTP local con 60 ms de espera artificial por petición, sin caché HTTP, una respuesta de prueba idéntica en ambos modos. Dos lecturas simultáneas y una lectura posterior. Calentamiento excluido; se alterna el orden en la segunda ronda. Ejecutar desde raíz npm run perf:cache --prefix apps/web.

| Ronda | Sin caché peticiones | Sin caché ms | Con caché peticiones | Con caché ms |
|---|---:|---:|---:|---:|
| 1 | 3 | 137.42 | 1 | 65.33 |
| 2 | 3 | 129.83 | 1 | 63.27 |
| 3 | 3 | 128.84 | 1 | 62.07 |

Reducción de peticiones: 66.7%. Mediana de tiempo 129.83 ms antes y 63.27 ms después. No son mediciones de producción, Lighthouse ni Core Web Vitals. Se mide el efecto de reutilizar una petición pendiente y el resultado en memoria. En Next, las solicitudes servidor→API se observan en logs del servidor, no directamente en Network del navegador; Network muestra las navegaciones y acciones cliente→Next. Para repetir en la app, comparar rama anterior y actual en producción local, visitar página 1, página 2, volver a 1 y pulsar Actualizar; registrar las peticiones y tiempos de GET upstream (controlar prefetch, caché del router y arranque). 

## Optimizaciones de interfaz y bundle
PanelEquipo carga el asignador solo al abrirlo (next/dynamic). RetratoHeroe usa next/image con lazy loading, tamaños y contenedor cuadrado reservado, recorte de la lámina según arte, y permite exclusivamente imágenes del origen docente. No se inventan imágenes; si faltan metadatos o el origen no coincide, se omite el retrato. No se ha verificado el origen real ni la optimización efectiva de estas imágenes. Si una imagen resulta ser el LCP, evaluar carga prioritaria en vez de lazy. El planificador ya tenía carga dinámica. El script perf:bundle inventaría JS estático total de .next/static, tamaños brutos y gzip, diez archivos mayores. No equivale a los bytes de una ruta; contrastar con Network (JS transferido) y el analizador Next para identificar módulos. No se dispone de build para obtener cifras reales.

## Protocolo Lighthouse (pendiente)
Comparar feature/webassembly (antes) y feature/performance-web (después), con mismas versiones instaladas, mismas condiciones y misma ruta /catalogo?pagina=1. Configurar .env.local, npm run build --prefix apps/web y npm run start --prefix apps/web. Usar Chrome en modo móvil, sin extensiones, misma configuración y versión Lighthouse, sin interacción, reiniciar proceso y limpiar cachés antes de cada ronda. Hacer tres auditorías por versión y guardar JSON, fecha y entorno. Por ejemplo, con Lighthouse instalado y servidor en localhost:3000:
```sh
lighthouse "http://localhost:3000/catalogo?pagina=1" --only-categories=performance --output=json --output-path=./lighthouse-antes-1.json --chrome-flags="--headless"
```
Repetir para antes-2, antes-3, despues-1, despues-2, despues-3. Comparar mediana de LCP, CLS, TBT, puntuación y JS transferido. Lighthouse navegación no mide INP de campo; TBT es una métrica de laboratorio distinta. Si existe publicación y datos CrUX, registrar LCP, INP y CLS de campo (p75 y ventana de 28 días) y distinguirlos de laboratorio. No hay URL publicada verificada ni datos de campo disponibles. No atribuir automáticamente cambios de CWV a la deduplicación. Ejecutar perf:bundle tras ambos builds, comparar resultados y usar Network/analizador para desglosar por ruta.

## Evidencias y bloqueos
8/8 pruebas reales de cacheCatalogo.ts en Node con promesas controladas; TypeScript 5.8.3 estricto del archivo aprobado. Huellas Git de archivo, pruebas y script verificadas. Tres rondas reales HTTP local. No se hicieron peticiones al servidor docente. npm view next@16.5.1 falla EAI_AGAIN; Next y Lighthouse no están instalados. No se ejecutó Lighthouse, build, navegador real, optimizador de imágenes ni análisis del bundle de Nexo. Los pasos anteriores siguen pendientes de instalación reproducible y lockfiles, y la rama deriva de feature/webassembly. No se fusiona sin verificar.

Referencias: https://developer.mozilla.org/es/docs/Web/JavaScript/Reference/Global_Objects/Promise ; https://nextjs.org/docs/app/guides/lazy-loading ; https://nextjs.org/docs/app/api-reference/components/image ; https://nextjs.org/docs/app/guides/package-bundling ; https://developer.chrome.com/docs/crux/guides/pagespeed-insights .
