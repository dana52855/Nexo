import { test } from "node:test";
import assert from "node:assert/strict";
import { interpretarMisiones } from "../apps/web/lib/campana.ts";

const mision = { id: 73, nombre: "Operación de prueba", presupuesto: 115, objetivo: 225, rolesRequeridos: ["Control"], descripcion: "Prueba", riesgo: "Alto" };
test("la campaña conserva datos de la API, sin misiones fijas", () => {
  assert.deepEqual(interpretarMisiones({ misiones: [mision] }), [mision]);
  assert.deepEqual(interpretarMisiones({ misiones: [] }), []);
});
test("rechaza catálogo incompleto, IDs duplicados y requisitos inválidos", () => {
  for (const datos of [null, {}, { misiones: [mision, mision] }, { misiones: [{ ...mision, presupuesto: -1 }] }, { misiones: [{ ...mision, rolesRequeridos: [7] }] }]) {
    assert.throws(() => interpretarMisiones(datos), Error);
  }
});
test("no inventa descripción ni riesgo", () => {
  const [recibida] = interpretarMisiones({ misiones: [{ id: 3, nombre: "Prueba", presupuesto: 90, objetivo: 100, rolesRequeridos: [] }] });
  assert.equal(recibida.descripcion, undefined);
  assert.equal(recibida.riesgo, undefined);
});
