import { test } from "node:test";
import assert from "node:assert/strict";
import { equipoReducer, estadoEquipoInicial } from "../packages/dominio/equipoReducer.ts";

const crear = id => ({ id, nombre: `Héroe ${id}`, rol: "Defensa", coste: 20, fuerza: 70, inteligencia: 60, velocidad: 80 });
const reclutar = (estado, heroe) => equipoReducer(estado, { tipo: "reclutar", heroe });
const retirar = (estado, id) => equipoReducer(estado, { tipo: "retirar", id });

test("reclutar es inmutable y actualiza último ID", () => {
  const inicial = Object.freeze({ equipo: Object.freeze([]), ultimoId: null });
  const heroe = Object.freeze(crear(1));
  const resultado = reclutar(inicial, heroe);
  assert.deepEqual(resultado, { equipo: [heroe], ultimoId: 1 });
  assert.notStrictEqual(resultado.equipo, inicial.equipo);
  assert.deepEqual(inicial, estadoEquipoInicial);
});

test("duplicado conserva estado y selección", () => {
  const estado = reclutar(reclutar(estadoEquipoInicial, crear(1)), crear(2));
  assert.strictEqual(reclutar(estado, crear(1)), estado);
  assert.equal(estado.ultimoId, 2);
});

test("máximo cuatro; el quinto no cambia el estado", () => {
  const estado = [1, 2, 3, 4].reduce((actual, id) => reclutar(actual, crear(id)), estadoEquipoInicial);
  assert.equal(estado.equipo.length, 4);
  assert.strictEqual(reclutar(estado, crear(5)), estado);
});

test("retirar libera cupo y limpia último ID si corresponde", () => {
  const estado = [1, 2, 3, 4].reduce((actual, id) => reclutar(actual, crear(id)), estadoEquipoInicial);
  const siguiente = retirar(estado, 4);
  assert.equal(siguiente.ultimoId, null);
  assert.deepEqual(siguiente.equipo.map(h => h.id), [1, 2, 3]);
  assert.equal(estado.equipo.length, 4);
  assert.equal(reclutar(siguiente, crear(5)).ultimoId, 5);
});

test("retirar otro héroe mantiene selección; ID inexistente no cambia estado", () => {
  const estado = reclutar(reclutar(estadoEquipoInicial, crear(1)), crear(2));
  assert.equal(retirar(estado, 1).ultimoId, 2);
  assert.strictEqual(retirar(estado, 9), estado);
});
