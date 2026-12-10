import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const leer = async archivo => (await readFile(new URL("../packages/estilos/" + archivo, import.meta.url), "utf8")).replace(/\/\*[\s\S]*?\*\//g, "").trim();
const css = await leer("semanticos.css");
const primitivos = await leer("primitivos.css");
const reglas = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
const leerTokens = cuerpo => {
  const entradas = cuerpo.split(";").map(linea => linea.trim()).filter(Boolean).map(linea => {
    const [nombre, valor] = linea.split(":");
    return [nombre.trim(), valor?.trim()];
  });
  assert.equal(new Set(entradas.map(([nombre]) => nombre)).size, entradas.length);
  return Object.fromEntries(entradas);
};
const esperado = {
  "--color-fondo": "tinta-900",
  "--color-fondo-profundo": "tinta-950",
  "--color-superficie": "pino-800",
  "--color-superficie-elevada": "pino-700",
  "--color-superficie-activa": "pino-600",
  "--color-borde": "pino-500",
  "--color-borde-fuerte": "salvia-400",
  "--color-texto": "niebla-50",
  "--color-texto-suave": "niebla-200",
  "--color-texto-tenue": "niebla-300",
  "--color-acento": "lima-300",
  "--color-acento-hover": "lima-200",
  "--color-sobre-acento": "musgo-950",
  "--color-foco": "lima-100",
  "--color-peligro": "coral-400",
  "--color-texto-peligro": "coral-200",
  "--fuente-texto": "fuente-texto",
  "--fuente-titulo": "fuente-titulo",
};
test("solo dos reglas, root y tema-formacion", () => {
  assert.deepEqual(reglas.map(regla => regla[1].trim()), [":root", ".tema-formacion"]);
  assert.equal(reglas.map(regla => regla[0]).join(""), css);
});
test("18 referencias semánticas exactas", () => {
  assert.deepEqual(leerTokens(reglas[0][2]), Object.fromEntries(Object.entries(esperado).map(([nombre, valor]) => [nombre, "var(--nexo-" + valor + ")"])));
});
test("tema dorado cambia únicamente acento, hover y foco", () => {
  assert.deepEqual(leerTokens(reglas[1][2]), {
    "--color-acento": "var(--nexo-oro-300)",
    "--color-acento-hover": "var(--nexo-oro-200)",
    "--color-foco": "var(--nexo-oro-200)",
  });
});
test("todas las declaraciones usan var() de primitivos existentes", () => {
  const base = leerTokens(/:root\s*\{([^{}]*)\}/.exec(primitivos)[1]);
  for (const regla of reglas) {
    for (const valor of Object.values(leerTokens(regla[2]))) {
      const ref = /^var\((--nexo-[a-z0-9-]+)\)$/.exec(valor);
      assert.ok(ref, valor);
      assert.ok(Object.hasOwn(base, ref[1]), ref[1]);
    }
  }
});

// Comprueba la definición y el uso de los tokens semánticos de diseño.
