import { test } from "node:test";
import assert from "node:assert/strict";
import { probarReducer } from "./equipo.contrato.ts";
import { equipoReducer } from "../packages/dominio/equipoReducer.ts";

test("acepta el reducer real del paso de estado global", () => {
  assert.equal(probarReducer(equipoReducer), true);
});

const defectos = [
  ["devuelve siempre el estado", (estado) => estado],
  ["admite duplicados", (estado, accion) => accion.tipo === "añadir" && estado.length < 4 ? [...estado, accion.id] : equipoReducer(estado, accion)],
  ["admite el quinto", (estado, accion) => accion.tipo === "añadir" && !estado.includes(accion.id) ? [...estado, accion.id] : equipoReducer(estado, accion)],
  ["rechaza el cuarto", (estado, accion) => accion.tipo === "añadir" && estado.length === 3 ? estado : equipoReducer(estado, accion)],
  ["muta al añadir", (estado, accion) => { if (accion.tipo === "añadir" && estado.length < 4 && !estado.includes(accion.id)) { estado.push(accion.id); return estado; } return equipoReducer(estado, accion); }],
  ["muta al retirar", (estado, accion) => { if (accion.tipo === "retirar" && estado.includes(accion.id)) { estado.splice(estado.indexOf(accion.id), 1); return estado; } return equipoReducer(estado, accion); }],
  ["no retira", (estado, accion) => accion.tipo === "retirar" ? estado : equipoReducer(estado, accion)],
  ["retira el primer elemento en vez del ID", (estado, accion) => accion.tipo === "retirar" ? estado.slice(1) : equipoReducer(estado, accion)],
  ["no vacía", (estado, accion) => accion.tipo === "vaciar" ? estado : equipoReducer(estado, accion)],
  ["muta al vaciar", (estado, accion) => { if (accion.tipo === "vaciar") { estado.length = 0; return estado; } return equipoReducer(estado, accion); }],
  ["lanza una excepción", () => { throw new Error("fallo"); }],
  ["devuelve un valor no válido", () => null],
];
for (const [nombre, reducer] of defectos) {
  test(`detecta: ${nombre}`, () => {
    assert.equal(probarReducer(reducer), false);
  });
}

// Ejecuta pruebas del contrato de comportamiento del equipo.
