import { test } from "node:test";
import assert from "node:assert/strict";
import { filtrarHeroes } from "../packages/dominio/filtrar.ts";

const heroes = [
  { id: 1, nombre: "Bruma", rol: "Defensa", coste: 100, fuerza: 80, inteligencia: 60, velocidad: 70 },
  { id: 2, nombre: "Centinela", rol: "Ataque", coste: 200, fuerza: 90, inteligencia: 50, velocidad: 60 },
];

test("BRUMA encuentra Bruma sin distinguir mayúsculas", () => {
  assert.deepEqual(filtrarHeroes(heroes, "BRUMA"), [heroes[0]]);
});

test("una búsqueda vacía conserva todos los héroes", () => {
  assert.deepEqual(filtrarHeroes(heroes, ""), heroes);
});

test("un nombre inexistente devuelve una lista vacía", () => {
  assert.deepEqual(filtrarHeroes(heroes, "Inexistente"), []);
});

test("ignora espacios y permite coincidencias parciales", () => {
  assert.deepEqual(filtrarHeroes(heroes, "  RuM  "), [heroes[0]]);
  assert.deepEqual(filtrarHeroes(heroes, "   "), heroes);
});

test("no modifica la lista original y acepta un catálogo vacío", () => {
  const original = [...heroes];
  filtrarHeroes(heroes, "Bruma");
  assert.deepEqual(heroes, original);
  assert.deepEqual(filtrarHeroes([], "Bruma"), []);
});

// Comprueba el filtrado de héroes según los criterios de búsqueda.
