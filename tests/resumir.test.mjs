import { test } from "node:test";
import assert from "node:assert/strict";
import { resumirEquipo } from "../packages/dominio/resumir.ts";

const equipo = [
  { id: 1, nombre: "Bruma", rol: "Defensa", coste: 20, fuerza: 70, inteligencia: 60, velocidad: 80 },
  { id: 2, nombre: "Centinela", rol: "Ataque", coste: 30, fuerza: 80, inteligencia: 90, velocidad: 40 },
  { id: 3, nombre: "Vigía", rol: "Defensa", coste: 40, fuerza: 75, inteligencia: 68, velocidad: 70 },
];

test("equipo vacío: coste y potencia cero, sin roles", () => {
  assert.deepEqual(resumirEquipo([]), { coste: 0, potencia: 0, roles: [] });
});

test("tres héroes: coste 90 y potencia 211", () => {
  const { coste, potencia } = resumirEquipo(equipo);
  assert.equal(coste, 90);
  assert.equal(potencia, 211);
});

test("roles únicos en orden de primera aparición", () => {
  assert.deepEqual(resumirEquipo(equipo).roles, ["Defensa", "Ataque"]);
});

test("redondea una sola vez al final", () => {
  const fracciones = equipo.map((heroe, i) => ({
    ...heroe, fuerza: i < 2 ? 1 : 0, inteligencia: 0, velocidad: 0,
  }));
  assert.equal(resumirEquipo(fracciones).potencia, 1);
});

test("no modifica el equipo original", () => {
  const copia = structuredClone(equipo);
  resumirEquipo(equipo);
  assert.deepEqual(equipo, copia);
});

// Comprueba los cálculos del resumen y la puntuación del equipo.
