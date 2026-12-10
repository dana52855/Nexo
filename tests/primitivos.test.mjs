import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const css = (await readFile(new URL("../packages/estilos/primitivos.css", import.meta.url), "utf8")).replace(/\/\*[\s\S]*?\*\//g, "").trim();
const regla = /^:root\s*\{([^{}]*)\}$/.exec(css);
const declaraciones = (regla?.[1] ?? "").split(";").map(linea => linea.trim()).filter(Boolean);
const tokens = new Map(declaraciones.map(linea => {
  const [nombre, valor] = linea.split(":");
  return [nombre.trim(), valor?.trim()];
}));
const colores = {
  "tinta-950": "#091416", "tinta-900": "#0c181a",
  "pino-800": "#142426", "pino-700": "#1a2d2c", "pino-600": "#203833", "pino-500": "#304243",
  "salvia-400": "#6d897a", "niebla-300": "#a4b5b3", "niebla-200": "#c0d0c6", "niebla-50": "#eef1e8",
  "lima-300": "#c9ee85", "lima-200": "#def4b7", "lima-100": "#d3efaa", "musgo-950": "#142320",
  "oro-300": "#dfc48a", "oro-200": "#f3db9f", "coral-400": "#f19383", "coral-200": "#ffb5a9",
};

test("única regla :root", () => assert.ok(regla));
test("20 tokens distintos y sin valores vacíos", () => {
  assert.equal(declaraciones.length, 20);
  assert.equal(tokens.size, 20);
  assert.ok([...tokens.values()].every(Boolean));
});
test("18 colores exactos de la referencia", () => {
  for (const [nombre, valor] of Object.entries(colores)) assert.equal(tokens.get("--nexo-" + nombre), valor);
});
test("dos familias tipográficas con respaldo", () => {
  assert.equal(tokens.get("--nexo-fuente-texto"), '"DM Sans", system-ui, sans-serif');
  assert.equal(tokens.get("--nexo-fuente-titulo"), '"Space Grotesk", system-ui, sans-serif');
});

// Comprueba los valores y la estructura de los tokens primitivos de diseño.
