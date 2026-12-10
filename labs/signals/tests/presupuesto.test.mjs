import { test } from "node:test";
import assert from "node:assert/strict";
import { crearPresupuesto } from "../src/presupuesto.ts";
import { potenciaDe, disponibleDe } from "../src/modelo.ts";

test("saldo inicial, añadir y retirar por posición", () => {
  const p = crearPresupuesto(100);
  assert.equal(p.disponible.value, 100);
  p.añadir(25); p.añadir(30);
  assert.equal(p.disponible.value, 45);
  p.retirar(0);
  assert.deepEqual(p.costes.value, [30]);
  assert.equal(p.disponible.value, 70);
});
test("añadir y retirar no mutan arrays anteriores", () => {
  const p = crearPresupuesto(100);
  const inicial = Object.freeze(p.costes.value);
  p.añadir(25);
  const anterior = Object.freeze(p.costes.value);
  p.añadir(25);
  const dos = Object.freeze(p.costes.value);
  p.retirar(0);
  assert.deepEqual(inicial, []);
  assert.deepEqual(anterior, [25]);
  assert.deepEqual(dos, [25, 25]);
  assert.deepEqual(p.costes.value, [25]);
  assert.notEqual(p.costes.value, dos);
});
test("subscribe recibe saldo inicial y cambios; cancelar detiene notificaciones", () => {
  const p = crearPresupuesto(100);
  const saldos = [];
  const cancelar = p.disponible.subscribe(saldo => saldos.push(saldo));
  p.añadir(25); p.añadir(30); p.retirar(0);
  cancelar();
  p.añadir(10);
  assert.deepEqual(saldos, [100, 75, 45, 70]);
});
test("cada presupuesto es independiente", () => {
  const a = crearPresupuesto(100), b = crearPresupuesto(50);
  a.añadir(25); b.añadir(10);
  assert.equal(a.disponible.value, 75);
  assert.equal(b.disponible.value, 40);
  assert.notEqual(a.costes, b.costes);
  assert.notEqual(a.disponible, b.disponible);
});
test("no limita el contrato: saldo negativo y posición inexistente", () => {
  const p = crearPresupuesto(10);
  p.añadir(25); p.retirar(9);
  assert.deepEqual(p.costes.value, [25]);
  assert.equal(p.disponible.value, -15);
});
test("potencia y presupuesto derivados usan la misma fórmula en ambos paneles", () => {
  assert.equal(potenciaDe([]), 0);
  assert.equal(potenciaDe([25, 30]), 50);
  assert.equal(disponibleDe([25, 30]), 45);
});

// Comprueba mediante pruebas automatizadas las reglas de presupuesto del laboratorio.
