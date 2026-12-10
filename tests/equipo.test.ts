import { describe, expect, test } from "vitest";
import { equipoReducer, type Accion } from "../packages/dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

describe("reglas del equipo", () => {
  const casos: { nombre: string; estado: number[]; accion: Accion; esperado: number[] }[] = [
    { nombre: "añade a un equipo vacío", estado: [], accion: { tipo: "añadir", id: 37 }, esperado: [37] },
    { nombre: "añade al final", estado: [37, 12], accion: { tipo: "añadir", id: 92 }, esperado: [37, 12, 92] },
    { nombre: "admite el cuarto", estado: [37, 12, 92], accion: { tipo: "añadir", id: 8 }, esperado: [37, 12, 92, 8] },
    { nombre: "rechaza duplicados", estado: [37, 12], accion: { tipo: "añadir", id: 37 }, esperado: [37, 12] },
    { nombre: "rechaza el quinto", estado: [37, 12, 92, 8], accion: { tipo: "añadir", id: 55 }, esperado: [37, 12, 92, 8] },
    { nombre: "retira por ID", estado: [37, 12, 92], accion: { tipo: "retirar", id: 12 }, esperado: [37, 92] },
    { nombre: "retira el último", estado: [37], accion: { tipo: "retirar", id: 37 }, esperado: [] },
    { nombre: "ignora un ID inexistente", estado: [37, 12], accion: { tipo: "retirar", id: 55 }, esperado: [37, 12] },
    { nombre: "vacía", estado: [37, 12, 92], accion: { tipo: "vaciar" }, esperado: [] },
    { nombre: "vacía un equipo vacío", estado: [], accion: { tipo: "vaciar" }, esperado: [] },
  ];

  test.each(casos)("$nombre sin mutación", ({ estado, accion, esperado }) => {
    const original = [...estado];
    Object.freeze(estado);
    expect(equipoReducer(estado, accion)).toEqual(esperado);
    expect(estado).toEqual(original);
  });

  test("supera el contrato independiente", () => {
    // probarReducer solo envía las tres acciones válidas, con ID en añadir y retirar.
    expect(probarReducer((estado, accion) => equipoReducer(estado, accion as Accion))).toBe(true);
  });
});

// Comprueba las reglas y operaciones de formación de equipos.
