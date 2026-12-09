# CI/CD y DevOps (paso 27)

El workflow Calidad (.github/workflows/ci.yml) se dispara con push y pull_request. El job verificar usa ubuntu-latest y Node 22; ejecuta npm ci, lint, typecheck, npm test -- --run y build, en ese orden, con pasos separados y sin ignorar errores. verificar_web instala raíz y apps/web y ejecuta lint, typecheck, pruebas HTTP/controladas y build. verificar_signals instala su propio lockfile, ejecuta typecheck, pruebas y build; el lint raíz incluye el laboratorio Signals. Se conserva la suite Vitest de equipo y el puente de pruebas node:test. Las pruebas E2E contra la API real son opt-in y no se ejecutan con cuentas reales en CI.

## Evidencias reales

- [Ejecución roja de Calidad](https://github.com/dana52855/Nexo/actions/runs/48405637569): instalación raíz falla con edgesOut, Signals falla por lockfile ausente; lint, tests, build y despliegue omitidos.
- [Primer intento de generar lockfiles](https://github.com/dana52855/Nexo/actions/runs/48405683152): npm 10 vuelve a fallar con edgesOut.
- [Generación de los tres lockfiles](https://github.com/dana52855/Nexo/actions/runs/48405949896): npm 11.21.2, job generar y job guardar exitosos. Los tres archivos se generaron con npm --package-lock-only --ignore-scripts y se guardaron en el commit 0bbe8786d401cfa6f84e15139fef65cf62d9c014. Las dependencias directas coinciden con los tres manifiestos. No se inventaron lockfiles. El workflow auxiliar de escritura limitada a esta rama se retira tras completar la generación.
- La ejecución verde de **Calidad** no es lo mismo que la generación de lockfiles. Consultar los checks del PR #27. Falta confirmar un fallo específicamente de tests que omita build, una ejecución verde completa y publicación.

Referencia del fallo de npm 10: https://github.com/npm/cli/issues/9787. No se utilizaron --force, --legacy-peer-deps ni bypass de tests.

## Protección y despliegue

En Settings > Rules > Rulesets (o Branches > Branch protection), proteger main, exigir PR y los checks verificar, verificar_web y verificar_signals, y no permitir que administradores omitan las reglas si el plan lo permite. La integración devolvió HTTP 403 al consultar branch protection; no se cambiaron reglas del repositorio. Los checks de una rama no garantizan la fusión con main hasta verificar el resultado de la integración.

El job desplegar necesita los tres jobs verdes, un push a main y NEXO_DEPLOY_ENABLED=true. Configurar en GitHub el environment production con revisores y restricción a main; variables VERCEL_ORG_ID, VERCEL_PROJECT_ID, VERCEL_CLI_VERSION (versión exacta revisada), secreto VERCEL_TOKEN. Configurar el proyecto Vercel para apps/web y variables de entorno. Si ya hay despliegues automáticos de Vercel por Git, exigir Deployment Checks o desactivarlos para evitar un camino sin checks. El workflow construye y sube una versión de producción con --skip-domain; revisar y promover explícitamente después de validar la URL. No se han configurado credenciales, activado deploy ni publicado. No guardar tokens en el repositorio.

Para demostrar el fallo de tests sin afectar main, tras conseguir baseline verde, crear una rama de prueba desde ella, añadir una aserción que falle en tests/vitest, guardar el enlace de la ejecución roja (tests failure, build skipped), retirar el test intencional y verificar de nuevo. No fusionar una rama con fallo deliberado.

## Verificación local

La estructura YAML se validó con PyYAML BaseLoader (eventos, job, runner, orden, actions versionadas y dependencias de despliegue); se comprobó la huella Git del workflow. El entorno local no resuelve npm (EAI_AGAIN), por lo que el build completo se debe verificar en GitHub. Referencia: https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax .
