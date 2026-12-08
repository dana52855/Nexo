import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@dominio": fileURLToPath(new URL("./packages/dominio", import.meta.url)),
      "@": fileURLToPath(new URL("./labs/vite/src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/vitest/**/*.test.{ts,mjs}"],
  },
});
