# Testing frontend

El contrato independiente prueba el reducer recibido con diez casos, copia y congela cada array para detectar mutaciones. No importa módulos ni reproduce el reducer. Node 22.16.0: 13/13 pruebas del contrato (reducer real y doce mutantes); TypeScript estricto del contrato comprobado. Las huellas Git de los archivos probados coinciden.

Ejecutar desde la raíz: `node --experimental-strip-types --test tests/equipoContrato.test.mjs`. La suite Vitest solicitada vive en tests/equipo.test.ts y su entrada en tests/vitest permite descubrirla con la configuración del PR #13. Las pruebas de carga y error de EstadoCatalogo existentes se mantienen. El PR #13 sigue abierto y su CI falló, por lo que npm test aún no está disponible en main. No se ha ejecutado Vitest real.

Se conserva el recorrido docente tests/e2e/recorrido.spec.ts (ingreso, creación, recarga, edición y eliminación) y se añade una prueba negativa sin sesión contra /equipos. Esta espera una redirección a /ingresar; implementar esta protección cuando se complete sesión. No equivale a verificar autorización del servidor (401/403). No ejecutar contra datos de terceros. La aplicación Next.js y autenticación aún no están implementadas en este paso; E2E no ejecutado. Usar cuenta propia de prueba mediante variables de entorno y nunca subir claves.

Referencia: https://vitest.dev/guide/
