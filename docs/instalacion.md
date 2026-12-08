# Instalación de NEXO

Gestor elegido: npm
Motivo: Viene incluido con Node.js, lo que evita instalar y configurar herramientas adicionales como Yarn o pnpm.

Además, presenta las siguientes ventajas:
- Facilidad de uso: sus comandos son sencillos y ampliamente conocidos.
- Compatibilidad: funciona correctamente con React, Vite y TypeScript.
- Instalación reproducible: mediante package-lock.json y el comando npm ci, permite que todos los integrantes del proyecto instalen las mismas versiones de las dependencias.
- Documentación: cuenta con una comunidad amplia y abundantes recursos para solucionar errores.
- Trabajo colaborativo: facilita la configuración del entorno de desarrollo entre los integrantes.
Aunque pnpm destaca por optimizar el espacio de almacenamiento y Yarn ofrece funcionalidades avanzadas para gestionar dependencias, estas ventajas no son indispensables para las necesidades actuales del proyecto.

Instalación reproducible con npm: npm ci
Equivalente en pnpm: pnpm install --frozen-lockfile
Equivalente en Yarn moderno: yarn install --immutable

Versión de Node utilizada: v24.21.0
