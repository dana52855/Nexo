import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test, expect } from "vitest";

// Conserva las pruebas node:test y sus scripts originales. Cada archivo se
// ejecuta en un proceso independiente para aislar sus mocks de fetch.
const raiz = fileURLToPath(new URL("../../", import.meta.url));
const archivos = readdirSync(new URL("../", import.meta.url))
  .filter((nombre) => nombre.endsWith(".test.mjs"))
  .sort();

test.each(archivos)("node:test: %s", (archivo) => {
  const resultado = spawnSync(
    process.execPath,
    ["--experimental-strip-types", "--test", "tests/" + archivo],
    { cwd: raiz, encoding: "utf8", timeout: 20000 },
  );
  if (resultado.error) throw resultado.error;
  expect(resultado.status, resultado.stdout + "\n" + resultado.stderr).toBe(0);
}, 30000);
