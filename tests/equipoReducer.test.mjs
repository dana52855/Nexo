import { test } from "node:test";
import assert from "node:assert/strict";
import { equipoReducer } from "../packages/dominio/equipoReducer.ts";

const añadir = (estado, id) => equipoReducer(estado, { tipo: "añadir", id });

test("añade IDs sin mutar el array congelado", () => {
  const original = Object.freeze([1]);
  const siguiente = añadir(original, 2);
  assert.deepEqual(siguiente, [1, 2]);
  assert.notStrictEqual(siguiente, original);
  assert.deepEqual(original, [1]);
});

test("retira por ID sin mutar el original", () => {
  const original = Object.freeze([1, 2, 3]);
  assert.deepEqual(equipoReducer(original, { tipo: "retirar", id: 2 }), [1, 3]);
  assert.deepEqual(original, [1, 2, 3]);
  assert.deepEqual(equipoReducer(original, { tipo: "retirar", id: 9 }), original);
});

test("rechaza duplicados y conserva la referencia", () => {
  const original = [1, 2];
  assert.strictEqual(añadir(original, 2), original);
});

test("admite cuatro IDs pero rechaza un quinto", () => {
  const cuatro = [1, 2, 3, 4].reduce(añadir, []);
  assert.deepEqual(cuatro, [1, 2, 3, 4]);
  assert.strictEqual(añadir(cuatro, 5), cuatro);
  assert.deepEqual(añadir(equipoReducer(cuatro, { tipo: "retirar", id: 3 }), 5), [1, 2, 4, 5]);
});

test("vacía el equipo sin mutarlo", () => {
  const original = Object.freeze([1, 2]);
  assert.deepEqual(equipoReducer(original, { tipo: "vaciar" }), []);
  assert.deepEqual(original, [1, 2]);
});

// Comprueba las acciones que modifican el estado del equipo.
