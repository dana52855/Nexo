import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

test("declara los cinco scripts exactos de la guía", () => {
  const esperado = {
    dev: "vite --config labs/vite/vite.config.ts",
    typecheck: "tsc --noEmit",
    lint: "eslint .",
    "format:check": "prettier --check .",
    test: "vitest run",
  };
  for (const [nombre, comando] of Object.entries(esperado)) {
    assert.equal(pkg.scripts[nombre], comando);
  }
});

test("build verifica tipos antes de ejecutar Vite con &&", () => {
  assert.match(pkg.scripts.build, /^(npm run typecheck|tsc --noEmit) && vite build --config labs\/vite\/vite\.config\.ts$/);
});

test("conserva las dependencias iniciales y declara tooling", () => {
  for (const nombre of ["react", "react-dom", "zod"]) assert.ok(pkg.dependencies[nombre]);
  for (const nombre of ["typescript", "vite", "@vitejs/plugin-react", "eslint", "prettier", "vitest"]) {
    assert.ok(pkg.devDependencies[nombre]);
  }
});
