import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizarIds } from "../packages/dominio/normalizarIds.ts";
import { prepararSeleccion } from "../apps/web/lib/importarSeleccion.ts";

test("ejemplo del contrato sin coerción", () => {
  assert.deepEqual(normalizarIds([2, "2", 0, -3, 1.5, true, 2, 9]), [2, 9]);
});
test("no array devuelve vacío", () => {
  for (const valor of [null, undefined, {}, 2, "2", true, new Set([2]), new Uint8Array([2])]) {
    assert.deepEqual(normalizarIds(valor), []);
  }
});
test("descarta valores no numéricos sin convertirlos", () => {
  assert.deepEqual(normalizarIds(["2", true, false, null, [], {}, 2n, new Number(2), Symbol("id"), 3]), [3]);
});
test("rechaza cero, negativos, decimales y números no finitos", () => {
  assert.deepEqual(normalizarIds([0, -0, -3, 1.5, NaN, Infinity, -Infinity, 8]), [8]);
});
test("conserva orden, elimina repetidos y no limita el contrato a cuatro", () => {
  assert.deepEqual(normalizarIds([9, 2, 9, 5, 1, 8, 2]), [9, 2, 5, 1, 8]);
});
test("no modifica entrada congelada y devuelve un array nuevo", () => {
  const entrada = Object.freeze([9, 2, 9, "2"]);
  const salida = normalizarIds(entrada);
  assert.deepEqual(salida, [9, 2]);
  assert.notStrictEqual(salida, entrada);
  salida.push(7);
  assert.deepEqual(entrada, [9, 2, 9, "2"]);
});
test("la propuesta de IA no cumple el contrato", () => {
  const entrada = [2, "2", 0, -3, 1.5, true, 2, 9];
  assert.deepEqual(entrada.map(Number).filter(Boolean), [2, 2, -3, 1.5, 1, 2, 9]);
  assert.notDeepEqual(entrada.map(Number).filter(Boolean), normalizarIds(entrada));
  assert.throws(() => null.map(Number).filter(Boolean), TypeError);
});
test("importación permite revisar IDs y número de descartes", () => {
  assert.deepEqual(prepararSeleccion('[2,"2",0,2,9]', [2, 9]), { ok: true, ids: [2, 9], descartados: 3 });
});
test("importación rechaza JSON inválido, no array o sin IDs válidos", () => {
  for (const texto of ["[", "null", "{}", "[]", '["2",0]']) assert.equal(prepararSeleccion(texto, [2, 9]).ok, false);
});
test("importación rechaza exceso de integrantes y héroes inexistentes", () => {
  assert.equal(prepararSeleccion("[1,2,3,4,5]", [1,2,3,4,5]).ok, false);
  assert.deepEqual(prepararSeleccion("[2,9]", [2]), { ok: false, error: "IDs no disponibles: 9." });
});

// Comprueba la normalización de los identificadores de héroes.
