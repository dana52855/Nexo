# NEXO · Taller guiado

Base ejecutable del laboratorio Vite. Durante el taller construyes el frontend Next.js y consumes la API docente. La docente proporciona el backend, la autenticación del servidor y la base de datos; no debes implementarlos. Consulta /guias/nexo-api-estudiante.md para usar la API v2.

## Inicio desde cero

Requisitos: Git y Node.js 22.12 o superior (CI usa Node 22), acceso a npm y a la API docente. No se necesita backend ni base de datos local.

```sh
git clone https://github.com/dana52855/Nexo.git
cd Nexo
npm ci
npm ci --prefix apps/web
npm ci --prefix labs/signals
```

Copia .env.example a .env y apps/web/.env.example a apps/web/.env.local. En PowerShell:

```powershell
Copy-Item .env.example .env
Copy-Item apps/web/.env.example apps/web/.env.local
```

En bash:

```sh
cp .env.example .env
cp apps/web/.env.example apps/web/.env.local
```

Ejecuta cada proyecto en una terminal distinta:

```sh
npm run dev
npm run dev --prefix apps/web
npm run dev --prefix labs/signals
```

Usa las URLs indicadas en cada terminal (Next.js normalmente localhost:3000). No regeneres apps/web ni labs/signals: ya existen.

Verificación desde raíz:

```sh
npm run lint
npm run typecheck
npm test -- --run
npm run build
npm run lint --prefix apps/web
npm run typecheck --prefix apps/web
npm test --prefix apps/web
npm run build --prefix apps/web
npm test --prefix labs/signals
npm run build --prefix labs/signals
npm run test:entrega
npm run revisar:entrega
```

La última orden informa huecos de evidencia y puede terminar con código 1; consulta [el índice](docs/evidencias.md). No equivale a una prueba fallida de la aplicación. Usa solo cuentas propias de prueba y no subas credenciales. El despliegue en producción debe verificarse por separado.

## Cada paso

1. Completa el archivo en la guía.
2. Ejecuta sus pruebas cuando estén disponibles.
3. Crea o reemplaza el archivo en la ruta indicada, sin borrar tu trabajo previo.
4. Importa el módulo donde se indica y comprueba el cambio visible.
5. Ejecuta npm run typecheck y npm run build.

Las pruebas del navegador cubren casos de funciones, no sustituyen TypeScript, integración, seguridad ni revisión docente. Los pasos locales requieren pruebas en tu proyecto.

## Estructura final

```text
nexo-taller/
  labs/vite/          Laboratorio inicial, ya ejecutable
  packages/dominio/  Tipos y funciones compartidas
  plantillas/web/    Esqueleto de apps/web: se copia en el paso 15
  apps/web/          Crear con Next.js en el paso 15
  labs/signals/      Crear en el paso 23
  wasm/              Crear en el paso 24
  packages/estilos/  Sistema de tokens, pasos 30 a 36
  tests/             Añadir durante el taller
  docs/              Evidencias y decisiones
```

Las carpetas apps/web y labs/signals ya están implementadas en este repositorio. No ejecutes generadores encima de ellas. Los ZIP de avance incluyen un archivo actual y ejercicios aprobados; no sustituyen el repositorio local ni respaldan modificaciones hechas en VS Code.

## API v1 y v2

El laboratorio Vite (pasos 1 a 14) usa el catálogo v1, de solo lectura, con VITE_API_URL en .env. La app Next.js (paso 15 en adelante) usa la v2, con sesión, equipos, asignaciones y GraphQL, configurada con NEXT_PUBLIC_NEXO_API en apps/web/.env.local. Los héroes son los mismos en las dos.

## Cuenta coordinadora

Registra dos cuentas propias. Escribe a la docente desde tu correo institucional con el asunto «NEXO · cuenta coordinadora» y solo el alias de la segunda; nunca la clave. Detalle en /guias/nexo-api-estudiante.md.

## Antes de entregar

- Publica apps/web en Vercel: /guias/nexo-publicar-estudiante.md
- Ejecuta la prueba de recorrido (playwright.config.ts y tests/e2e/recorrido.spec.ts): /guias/nexo-prueba-recorrido.md
- Revisa docs/evidencias-ejemplo.md antes de completar docs/evidencias.md.
- Practica con el simulacro de sustentación de la página del reto.

## Recursos

Catálogo y arte original: https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1/catalogo
Uso educativo en el reto NEXO.
Guía: https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo#taller
# nova-ecommerce-2
