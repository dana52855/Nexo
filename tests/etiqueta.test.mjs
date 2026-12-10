import { test } from "node:test";
import assert from "node:assert/strict";
import { etiquetaMision } from "../packages/dominio/etiqueta.ts";

test("sin misión usa nombre y presupuesto predeterminados", () => {
  assert.deepEqual(etiquetaMision(), { nombre: "Sin misión", presupuesto: 100 });
});

test("conserva presupuesto cero", () => {
  assert.deepEqual(etiquetaMision({ nombre: "Rescate", presupuesto: 0 }), { nombre: "Rescate", presupuesto: 0 });
});

test("conserva el nombre vacío", () => {
  assert.deepEqual(etiquetaMision({ nombre: "", presupuesto: 50 }), { nombre: "", presupuesto: 50 });
});

test("campos nulos y ausentes toman sus valores predeterminados", () => {
  assert.deepEqual(etiquetaMision({ nombre: null, presupuesto: null }), { nombre: "Sin misión", presupuesto: 100 });
  assert.deepEqual(etiquetaMision({}), { nombre: "Sin misión", presupuesto: 100 });
  assert.deepEqual(etiquetaMision({ nombre: "Rescate" }), { nombre: "Rescate", presupuesto: 100 });
  assert.deepEqual(etiquetaMision({ presupuesto: 0 }), { nombre: "Sin misión", presupuesto: 0 });
});

test("conserva los dos campos explícitos sin modificar la entrada", () => {
  const mision = Object.freeze({ nombre: "Exploración", presupuesto: 120 });
  assert.deepEqual(etiquetaMision(mision), { nombre: "Exploración", presupuesto: 120 });
  assert.deepEqual(etiquetaMision(mision), mision);
});

// Comprueba los valores de la etiqueta de misión, incluidos sus valores predeterminados.
