import { test } from "node:test";
import assert from "node:assert/strict";
import { esEquipo, interpretarEquipo } from "../apps/web/lib/respuestaEquipo.ts";

const equipo = { id: 83, usuarioId: 37, nombre: "Norte", integrantes: [2, 9], coste: 100, potencia: 120, roles: ["Defensa"] };
test("acepta equipo válido y conserva la misma referencia", () => {
  assert.equal(esEquipo(equipo), true);
  const resultado = interpretarEquipo(equipo);
  assert.equal(resultado.ok, true);
  assert.strictEqual(resultado.equipo, equipo);
});
test("admite cero, decimales finitos en cifras y arrays vacíos", () => {
  assert.equal(esEquipo({ ...equipo, coste: 0, potencia: 1.5, integrantes: [], roles: [], nombre: "" }), true);
});
test("rechaza null, primitivos, arrays y objetos vacíos", () => {
  for (const valor of [null, undefined, 2, "equipo", [], {}]) assert.equal(esEquipo(valor), false);
});
test("rechaza cada campo ausente", () => {
  for (const clave of Object.keys(equipo)) {
    const copia = { ...equipo }; delete copia[clave];
    assert.equal(esEquipo(copia), false, clave);
  }
});
test("id y usuarioId son enteros positivos", () => {
  for (const clave of ["id", "usuarioId"]) for (const valor of ["83", 0, -1, 1.5, NaN, Infinity, null]) {
    assert.equal(esEquipo({ ...equipo, [clave]: valor }), false);
  }
});
test("nombre debe ser texto", () => {
  for (const nombre of [2, null, [], {}]) assert.equal(esEquipo({ ...equipo, nombre }), false);
});
test("integrantes contiene solo enteros positivos", () => {
  for (const integrantes of [null, "2", ["2"], [0], [-1], [1.5], [Infinity], new Array(2)]) assert.equal(esEquipo({ ...equipo, integrantes }), false);
});
test("coste y potencia son finitos no negativos", () => {
  for (const clave of ["coste", "potencia"]) for (const valor of [-1, NaN, Infinity, -Infinity, "0", null]) assert.equal(esEquipo({ ...equipo, [clave]: valor }), false);
});
test("roles contiene solo strings", () => {
  for (const roles of [null, "Defensa", [1], [null], new Array(1)]) assert.equal(esEquipo({ ...equipo, roles }), false);
});
test("resultado inválido exacto sin coerción", () => {
  assert.deepEqual(interpretarEquipo({ ...equipo, id: "83" }), { ok: false, error: "Respuesta inválida" });
});

// Comprueba la interpretación y validación de las respuestas de equipos.
