# Hooks desde cero

- useCatalogo(url) concentra la carga de datos en un hook propio. Expone heroes, error y cargando derivados de EstadoCarga<Heroe[]>, además de carga, reintentar y cancelarCarga. Usa useState, useEffect y useRef.
- La carga usa cargarJSON<unknown>, Promise.all y el validador Zod dinámico del paso anterior. Conserva el fixture inválido. El efecto depende de url e intento; reintentar incrementa intento, lo que vuelve a ejecutar el efecto con un nuevo AbortController.
- iniciarCarga contiene la lógica comprobable de cancelación y publicación de estados. La limpieza del efecto llama a limpiar (abort), no publica errores tras el desmontaje y descarta resultados tardíos. La cancelación manual sí muestra un mensaje y permite reintentar.
- Catalogo es un componente separado que invoca el hook. App monta y desmonta Catalogo condicionalmente con un botón real. No se limita a ocultarlo con CSS.
- EquipoProvider usa useReducer(equipoReducer, estadoEquipoInicial) y Context. Catalogo despacha acciones reclutar/retirar, y Laboratorio lee el último ID desde el mismo Context. El provider queda por encima del catálogo para conservar equipo y selección durante el desmontaje. El filtro, los requisitos y la misión local también permanecen en Laboratorio. Se conserva el límite de cuatro y la prohibición de duplicados.
- No se añade useMemo, useCallback ni React.memo. Los cálculos son sencillos y no hay mediciones del navegador que demuestren un cuello de botella. Para evaluar una futura memoización, registrar en React DevTools Profiler una misma búsqueda y reclutamiento antes y después del cambio, comparando duración de commits y renders en condiciones equivalentes.

## Pruebas

Con Node 22.16.0 se ejecutaron 10 pruebas nuevas (5 del reducer y 5 de iniciarCarga), y 17 de regresión (cargar, reclutar y resumir): 27/27 pasaron. Las pruebas de iniciarCarga simulan fetch y verifican la limpieza, cancelación manual, reintento con señal nueva y descarte de respuestas tardías. También pasó tsc --strict --noEmit para iniciarCarga y los módulos de dominio relacionados, con TypeScript 5.8.3 local. No son pruebas de renderizado de React ni certifican la integración completa.

Desde la raíz:

```sh
npm ci
npm run test:hooks
npm run test:cargar
npm run test:reclutar
npm run test:resumir
npm run typecheck
npm run build
npm run dev
```

## Demostrar el desmontaje

1. Abre DevTools > Network, desactiva caché y selecciona una conexión lenta.
2. Recluta un héroe y pulsa Recargar catálogo.
3. Mientras /catalogo siga pendiente, pulsa Desmontar catálogo. La solicitud debe figurar cancelada; no debe aparecer un error tardío de esa carga. En StrictMode de desarrollo puede verse además la cancelación de un efecto de comprobación inicial.
4. Pulsa Montar catálogo: se inicia una petición nueva. Verifica que el equipo, la búsqueda y los requisitos se mantienen.
5. Prueba también Cancelar carga y Reintentar sin desmontar.

La instalación, el build completo, el Profiler y Network en navegador real no se ejecutaron localmente: el entorno carece de las dependencias React/Zod y no resuelve GitHub ni el registro npm. La prueba de limpieza es simulada; los pasos anteriores permiten obtener evidencia de integración en el navegador.
