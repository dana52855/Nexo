# Tooling y flujo de desarrollo

## Contrato de scripts

Se conservan las dependencias y scripts existentes. dev, typecheck, lint, format:check, test y build siguen el contrato de la guía; build ejecuta typecheck antes de Vite con &&, y vitest run termina sin watch. format:write permite aplicar el formato.

## Configuración

- eslint.config.js: flat config con ESLint, TypeScript ESLint y reglas de Hooks; Prettier desactiva reglas de formato incompatibles. Los artefactos y plantillas todavía no activadas quedan fuera de la comprobación.
- .prettierrc.json: dos espacios, comillas dobles, punto y coma, comas finales y LF; .prettierignore excluye lockfile generado, plantillas y artefactos.
- vitest.config.ts: entorno Node y suites en tests/vitest. El adaptador ejecuta las pruebas node:test existentes en procesos aislados, sin eliminar sus comandos; una prueba Vitest nativa verifica el alias.
- vite.config.ts y tsconfig.json: alias @ para labs/vite/src y @dominio para packages/dominio. App importa Catalogo y serializarFiltros mediante estos alias. Vitest comparte el mismo mapa.
- .env.example no contiene secretos. Copiarlo a .env.development.local o .env.production.local según corresponda; .env* está ignorado salvo el ejemplo. VITE_API_URL es pública, expuesta por import.meta.env. No poner credenciales en VITE_.
- .github/workflows/tooling.yml: CI con permisos de lectura, npm ci, comprobación de tipos, lint, formato, pruebas, build y arranque de Vite.

## Evidencia y bloqueo

El JSON inicial falló 3/3 pruebas de contrato. El JSON de esta rama pasó 3/3 con Node 22.16.0; las huellas Git de package.json y tests/tooling.test.mjs coincidieron con los archivos ejecutados localmente. En un fixture controlado con TypeScript 5.8.3 global, el alias de dominio y npm run typecheck funcionaron. Se introdujo un error TS2322 intencional: npm run build terminó con código 2 sin llegar a Vite. Se retiró el error del fixture.

Se intentaron los seis scripts en una copia parcial controlada. dev, lint, format:check y test devolvieron 127 porque faltan Vite, ESLint, Prettier y Vitest; build sin el error intencional también devolvió 127 al llegar a Vite. npm view devolvió EAI_AGAIN contra registry.npmjs.org; el intento de generar el lockfile offline devolvió ENOTCACHED. Por tanto, las dependencias nuevas no se instalaron, package-lock.json sigue siendo el anterior, el formato de todo el proyecto está pendiente y no se certifica el typecheck completo, build ni pruebas Vitest. No se debe fusionar con un lockfile desincronizado.

## Completar desde un equipo con acceso a npm

Desde la raíz de esta rama, con Node 22.12 o superior:

```sh
npm install
npm run format:write
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
npm run dev
```

Detener dev con Ctrl+C. Revisar y corregir cualquier error de lint, tipos o pruebas; revisar el diff de formato y confirmar que package-lock.json fue generado por npm y conserva las versiones originales. Ejecutar npm ci y repetir las verificaciones. No eliminar el lockfile ni agregar otro. Subir el lockfile actualizado y los cambios de formato al mismo PR. Fusionar únicamente si la instalación reproducible y las comprobaciones pasan.

Referencias:
- https://docs.npmjs.com/cli/using-npm/scripts/
- https://vite.dev/config/
- https://typescript-eslint.io/getting-started/
- https://prettier.io/docs/install
- https://vitest.dev/blog/vitest-4-1
