import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const leer = archivo => readFile(new URL("../" + archivo, import.meta.url), "utf8");
const css = (await leer("packages/estilos/base.css")).replace(/\/\*[\s\S]*?\*\//g, "");
const fuentes = await Promise.all(["primitivos", "escalas", "semanticos"].map(nombre => leer("packages/estilos/" + nombre + ".css")));
const tokens = new Set(fuentes.flatMap(fuente => [...fuente.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1])));
const reglas = new Map([...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => [m[1].trim(), Object.fromEntries(m[2].split(";").map(s => s.trim()).filter(Boolean).map(s => s.split(":").map(v => v.trim())))]));
const regla = selector => { assert.ok(reglas.has(selector), selector); return reglas.get(selector); };
test("body y títulos consumen los tokens requeridos", () => {
  assert.deepEqual(regla("body"), { margin: "0", background: "var(--color-fondo)", color: "var(--color-texto)", "font-family": "var(--fuente-texto)", "font-size": "var(--texto-base)", "line-height": "var(--altura-linea)" });
  assert.deepEqual(regla("h1,\nh2,\nh3"), { "font-family": "var(--fuente-titulo)", "font-weight": "500", "line-height": "var(--altura-linea-titulo)", "letter-spacing": "var(--interletra-titulo)" });
  assert.equal(regla("h1")["font-size"], "var(--texto-display)");
  assert.equal(regla("h2")["font-size"], "var(--texto-titulo)");
});
test("foco visible y botón respetan los tokens semánticos", () => {
  assert.deepEqual(regla(":focus-visible"), { outline: "2px solid var(--color-foco)", "outline-offset": "var(--espacio-1)" });
  assert.equal(regla(".boton-primario").background, "var(--color-acento)");
  assert.equal(regla(".boton-primario").color, "var(--color-sobre-acento)");
  assert.equal(regla(".boton-primario").padding, "var(--espacio-4) var(--espacio-5)");
  assert.equal(regla(".boton-primario")["font-weight"], "700");
  assert.equal(regla(".boton-primario:hover").background, "var(--color-acento-hover)");
});
test("kicker, superficie y movimiento reducido", () => {
  assert.equal(regla(".kicker").color, "var(--color-acento)");
  assert.equal(regla(".kicker")["letter-spacing"], "var(--interletra-etiqueta)");
  assert.equal(regla(".superficie").background, "var(--color-superficie)");
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*\*,\s*\*::before,\s*\*::after\s*\{\s*animation:\s*none !important;\s*transition:\s*none !important;/);
});
test("todas las referencias existen y no hay colores literales", () => {
  for (const [, nombre] of css.matchAll(/var\((--[\w-]+)\)/g)) assert.ok(tokens.has(nombre), nombre);
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|\brgba?\(/i);
});

test("reset universal con selectores independientes", () => {
  for (const selector of ["*", "*::before", "*::after"]) assert.equal(regla(selector)["box-sizing"], "border-box");
});

test("reset no se pierde si un comprobador plano sobrescribe selectores agrupados", () => {
  const plano = new Map();
  for (const [selector, propiedades] of reglas) {
    for (const nombre of selector.split(",").map(s => s.trim())) plano.set(nombre, propiedades);
  }
  for (const nombre of ["*", "*::before", "*::after"]) {
    assert.equal(plano.get(nombre)["box-sizing"], "border-box");
  }
});

// Comprueba que los estilos base utilizan los tokens de diseño, el foco visible y las preferencias de movimiento reducido.
