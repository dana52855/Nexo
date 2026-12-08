# Primer proyecto React y Vite

El laboratorio de `labs/vite` usa el catálogo v1 de Nexo. Cada héroe se representa con `TarjetaHeroe`, recibe un objeto `Heroe` y notifica la selección mediante `onReclutar`. App conserva el héroe seleccionado con `useState` y muestra su nombre. Reclutar es una selección local, no una escritura en la API.

## Tipos compartidos

`packages/dominio/tipos.ts` es la fuente común del tipo `Heroe`: el laboratorio lo importa y la futura aplicación Next.js puede importar el mismo módulo sin duplicar el contrato. La app Next.js se construye en el paso 15; este paso no crea esa app.

## Desarrollo y verificación

Desde la raíz, con Node 22.12 o superior:

```sh
npm ci
npm run dev
```

Abre la URL de Vite, espera el catálogo, pulsa Reclutar en dos tarjetas distintas y comprueba que el nombre cambia. Para comprobar HMR/Fast Refresh, edita el texto del h1 en App.tsx, guarda y verifica el cambio sin recargar manualmente ni perder la selección; restaura el título después.

```sh
npm run typecheck
npm run build
npm run preview
```

El build del laboratorio ejecuta TypeScript sin emitir archivos y luego Vite genera `dist/` en la raíz. Preview sirve el resultado de producción. No se versiona dist, pues está en .gitignore.

## Diferencias de build

| Vite (laboratorio) | Next.js (app final) |
| --- | --- |
| `npm run build` (tsc y vite build) | `next build` (habitualmente mediante npm run build dentro de apps/web) |
| Genera dist con HTML y recursos estáticos para el cliente | Por defecto genera .next con artefactos de cliente y servidor según las rutas y la configuración |
| Puede alojarse en un servidor estático | El renderizado de servidor y las rutas dinámicas pueden requerir un runtime; la exportación estática es opcional |
| HMR/Fast Refresh en desarrollo con vite | Fast Refresh en desarrollo con next dev |

Los comandos de verificación anteriores son instrucciones reproducibles, no evidencia de haberlos ejecutado.
