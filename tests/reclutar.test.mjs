import { test } from "node:test";
import assert from "node:assert/strict";
import { reclutar, sumarCreditos } from "../packages/dominio/reclutar.ts";

const crearHeroe = id => ({
  id, nombre: `Héroe ${id}`, rol: "Defensa", coste: 20,
  fuerza: 70, inteligencia: 60, velocidad: 80,
});

const heroes = Array.from({ length: 5 }, (_, i) => crearHeroe(i + 1));

test("recluta sin mutar el array ni sus integrantes congelados", () => {
  const primero = Object.freeze({ ...heroes[0] });
  const equipo = Object.freeze([primero]);
  const nuevo = Object.freeze({ ...heroes[1] });
  const resultado = reclutar(equipo, nuevo);
  assert.notStrictEqual(resultado, equipo);
  assert.deepEqual(resultado, [primero, nuevo]);
  assert.deepEqual(equipo, [heroes[0]]);
  assert.strictEqual(resultado[0], primero);
});

test("no admite duplicados por id aunque sean objetos diferentes", () => {
  const equipo = [heroes[0]];
  assert.strictEqual(reclutar(equipo, { ...heroes[0], nombre: "Otro nombre" }), equipo);
  assert.equal(equipo.length, 1);
});

test("permite el cuarto integrante y conserva el equipo al intentar un quinto", () => {
  const equipo = heroes.slice(0, 3);
  const completo = reclutar(equipo, heroes[3]);
  assert.deepEqual(completo, heroes.slice(0, 4));
  assert.strictEqual(reclutar(completo, heroes[4]), completo);
  assert.equal(completo.length, 4);
  assert.equal(equipo.length, 3);
});

test("puede reclutar en un equipo vacío", () => {
  const equipo = [];
  assert.deepEqual(reclutar(equipo, heroes[0]), [heroes[0]]);
  assert.deepEqual(equipo, []);
});

test("rest suma 20 + 30 + 40 y admite un array expandido", () => {
  assert.equal(sumarCreditos(20, 30, 40), 90);
  assert.equal(sumarCreditos(...[20, 30, 40]), 90);
});

test("rest sin argumentos devuelve cero", () => {
  assert.equal(sumarCreditos(), 0);
});

// Comprueba las reglas para reclutar héroes y calcular créditos.
