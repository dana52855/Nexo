# Componentes UI modernos

EstadoCatalogo.tsx es independiente: usa JSX, no importa módulos del proyecto ni modifica las props. El contrato se dedujo del enunciado, porque la guía docente no fue accesible. La referencia oficial de React https://react.dev/learn/responding-to-events explica que se pasan funciones a los eventos, no se ejecutan durante render, y que los botones nativos ofrecen interacción por teclado.

App incluye una demostración aislada con cuatro estados y Raíz (ID 37) como dato de prueba. Catalogo usa EstadoCatalogo para carga, error, vacío y selección; al seleccionar un héroe real abre su detalle en Dialogo y permite reclutar mediante la tarjeta existente. FiltrosCatalogo extrae el formulario y conserva FormData, filtros URL y la validación anterior. ui.tsx contiene Aviso, Formulario y Dialogo reutilizables. Dialogo usa showModal, foco inicial en Cerrar y Escape; el navegador gestiona el foco de retorno y el fondo modal.

tokens.css centraliza colores, espacios, radios y tamaño mínimo de controles. Se mantiene la estética existente. El catálogo usa una columna a 360, dos a 768 y tres a 1440 px. Botones nativos, etiquetas de campos, foco visible, avisos con roles, prefers-reduced-motion y estados vacíos.

## Pruebas y límites

- Cuatro pruebas controladas del componente pasaron con TypeScript transpileModule y una implementación simulada de JSX y renderizado estático (no React real). Se comprobó role status, role alert, reintento, vacío, nombres escapados, callbacks con IDs 37 y 92 e inmutabilidad. Los archivos probados coinciden con los de GitHub.
- En Chromium, con una maqueta HTML y el CSS exacto del repositorio (sin React), se comprobó a 360/768/1440 px: 1/2/3 columnas, sin desbordamiento horizontal, apertura con Enter y clic, foco inicial, cierre con Escape y clic y retorno del foco.
- Contraste calculado: texto/fondo 16.28:1; texto/superficie 13.17:1; tinta/acento 13.82:1; error/superficie 8.98:1; borde/superficie 4.95:1. No es una auditoría integral de accesibilidad.
- No se pudo ejecutar el build completo ni el validador docente. React, Vite y Zod no están instalados en el entorno y el registro npm no resuelve. Las pruebas del repositorio usan React real cuando se instalan dependencias.

```sh
npm ci
npm run test:ui
npm run typecheck
npm run build
npm run dev
```

En el navegador, abre Demostración de estados UI; cambia las cuatro opciones. En error pulsa Reintentar; en lista pulsa Raíz con ratón, Enter y Espacio y comprueba ID 37. En el catálogo real abre un detalle, comprueba Tab/Shift+Tab, Escape, retorno de foco y reclutamiento. Repite con DevTools a 360, 768 y 1440 px. Ejecuta también la prueba de la guía con el archivo completo de EstadoCatalogo.
