import { test } from "node:test";
import assert from "node:assert/strict";
import { proponerEquipo } from "../apps/web/lib/proponerEquipo.ts";
const heroe = (id, rol, coste) => ({id,nombre:String(id),rol,coste,fuerza:60,inteligencia:60,velocidad:60});
const heroes = [heroe(1,"Control",30),heroe(2,"Soporte",20),heroe(3,"Vanguardia",25),heroe(4,"Vanguardia",40)];
const mision = {id:1,nombre:"Prueba",presupuesto:60,objetivo:120,rolesRequeridos:["Control","Vanguardia"]};
test("conserva la selección cuando cumple y busca un equipo válido", () => {
  assert.deepEqual(proponerEquipo(heroes,[1,3],mision),[1,3]);
  assert.deepEqual(proponerEquipo(heroes,[1,4],mision),[1,3]);
});
test("no inventa una propuesta cuando no hay solución", () => {
  assert.equal(proponerEquipo(heroes,[],{...mision,presupuesto:10}),null);
});
test("respeta presupuesto, roles, potencia y no muta la entrada", () => {
  const ids = Object.freeze([1]);
  assert.deepEqual(proponerEquipo(Object.freeze(heroes.map(Object.freeze)),ids,mision),[1,3]);
  assert.deepEqual(ids,[1]);
});
