import { test } from "node:test";
import assert from "node:assert/strict";
import { interpretarMision, interpretarAsignacion, interpretarAsignaciones } from "../apps/web/lib/respuestaMision.ts";

const mision = { nombre: "Norte", lugar: { nombre: "Base" }, heroes: [{ id: 37, nombre: "Raíz", rol: "Defensa" }] };
const asignacion = { id: 91, equipoId: 83, misionId: 2 };

test("misión válida conserva nombre, lugar y héroes; admite lista vacía", () => {
  assert.deepEqual(interpretarMision(mision), mision);
  assert.deepEqual(interpretarMision({ ...mision, heroes: [] }), { ...mision, heroes: [] });
});
test("misión inválida rechaza ausencia, lugar incorrecto y héroes alterados", () => {
  for (const valor of [null, {}, { ...mision, nombre: 1 }, { ...mision, lugar: null }, { ...mision, lugar: { nombre: 1 } }, { ...mision, heroes: [{ id: "37", nombre: "Raíz", rol: "Defensa" }] }, { ...mision, heroes: [{ id: 37, nombre: "Raíz" }] }]) {
    assert.throws(() => interpretarMision(valor), /inválida/);
  }
});
test("asignación válida y lista conservan IDs y admiten vacío", () => {
  assert.deepEqual(interpretarAsignacion(asignacion), asignacion);
  assert.deepEqual(interpretarAsignaciones([asignacion]), [asignacion]);
  assert.deepEqual(interpretarAsignaciones([]), []);
});
test("rechaza IDs inválidos y una lista que contiene una asignación incorrecta", () => {
  for (const clave of ["id", "equipoId", "misionId"]) {
    for (const valor of [0, -1, 1.5, "2", null, Infinity]) {
      assert.throws(() => interpretarAsignacion({ ...asignacion, [clave]: valor }), /inválida/);
    }
  }
  assert.throws(() => interpretarAsignaciones([asignacion, null]), /inválida/);
  assert.throws(() => interpretarAsignaciones({ results: [asignacion] }), /inválida/);
});

// Comprueba la interpretación de misiones y asignaciones recibidas desde la API.
