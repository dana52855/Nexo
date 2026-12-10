import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const fuente = readFileSync(new URL("../labs/vite/src/EstadoCatalogo.tsx", import.meta.url), "utf8");
const salida = ts.transpileModule(fuente, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const modulo = { exports: {} };
new Function("require", "module", "exports", salida)(require, modulo, modulo.exports);
const { EstadoCatalogo } = modulo.exports;
const { renderToStaticMarkup } = require("react-dom/server");
const base = { estado: "listo", heroes: [], onReintentar() {}, onSeleccionar() {} };
const recorrer = nodo => Array.isArray(nodo) ? nodo.flatMap(recorrer) : nodo && typeof nodo === "object" && nodo.props ? [nodo, ...recorrer(nodo.props.children)] : [];
const botones = nodo => recorrer(nodo).filter(elemento => elemento.type === "button");

test("carga accesible con role status", () => {
  const html = renderToStaticMarkup(EstadoCatalogo({ ...base, estado: "cargando" }));
  assert.match(html, /role="status"/);
  assert.match(html, /Cargando/);
});
test("error accesible muestra mensaje y reintenta solo al pulsar", () => {
  let llamadas = 0;
  const nodo = EstadoCatalogo({ ...base, estado: "error", error: "Sin conexión", onReintentar: () => llamadas++ });
  assert.match(renderToStaticMarkup(nodo), /role="alert">Sin conexión/);
  assert.equal(llamadas, 0);
  const [boton] = botones(nodo);
  assert.equal(boton.props.children, "Reintentar");
  boton.props.onClick();
  assert.equal(llamadas, 1);
});
test("listo vacío muestra Sin héroes sin botones", () => {
  const nodo = EstadoCatalogo(base);
  assert.match(renderToStaticMarkup(nodo), /Sin héroes/);
  assert.equal(botones(nodo).length, 0);
});
test("lista muestra nombres recibidos y selecciona IDs reales sin mutar props", () => {
  const recibidos = [];
  const heroes = Object.freeze([Object.freeze({ id: 37, nombre: "Raíz" }), Object.freeze({ id: 92, nombre: "Niña & guardián" })]);
  const nodo = EstadoCatalogo(Object.freeze({ ...base, heroes, onSeleccionar: id => recibidos.push(id) }));
  assert.match(renderToStaticMarkup(nodo), /Raíz/);
  assert.match(renderToStaticMarkup(nodo), /Niña &amp; guardián/);
  assert.deepEqual(recibidos, []);
  const lista = botones(nodo);
  assert.equal(lista.length, 2);
  lista.forEach(boton => boton.props.onClick());
  assert.deepEqual(recibidos, [37, 92]);
});

// Comprueba los estados de la consulta del catálogo y su representación.
