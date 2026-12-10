import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/vitest/**/*.test.{ts,mjs}", "tests/contraste.test.ts"],
  },
});

// Configura el entorno y la selección de pruebas de Vitest.
