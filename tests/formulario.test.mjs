import { test } from "node:test";
import assert from "node:assert/strict";
import { equipoSchema, leerFormulario } from "../apps/web/lib/formulario.ts";
import { misionSchema } from "../apps/web/lib/misionFormulario.ts";
import { erroresPorCampo } from "../apps/web/lib/erroresFormulario.ts";

const form = (nombre, ids) => {
  const datos = new FormData();
  if (nombre !== undefined) datos.append("nombre", nombre);
  ids.forEach(id => datos.append("integrantes", id));
  return datos;
};

test("recorta nombre y convierte todas las entradas a números", () => {
  assert.deepEqual(leerFormulario(form(" Equipo norte ", ["2", "9"])), {
    success: true, data: { nombre: "Equipo norte", integrantes: [2, 9] },
  });
});
test("acepta los límites 3/60 caracteres y 2/4 integrantes", () => {
  assert.equal(equipoSchema.safeParse({ nombre: "abc", integrantes: [1, 2] }).success, true);
  assert.equal(equipoSchema.safeParse({ nombre: "a".repeat(60), integrantes: [1, 2, 3, 4] }).success, true);
});
test("rechaza nombre ausente, corto, largo o solo espacios", () => {
  for (const nombre of [undefined, "ab", "a".repeat(61), "   "]) {
    const resultado = leerFormulario(form(nombre, ["2", "9"]));
    assert.equal(resultado.success, false);
    assert.ok(resultado.error.issues.some(issue => issue.path[0] === "nombre"));
  }
});
test("rechaza menos de dos o más de cuatro integrantes", () => {
  for (const ids of [[], ["1"], ["1", "2", "3", "4", "5"]]) {
    assert.equal(leerFormulario(form("Norte", ids)).success, false);
  }
});
test("rechaza cero, negativos, decimales, vacíos, texto y archivos", () => {
  for (const id of ["0", "-1", "1.5", "", " ", "abc", "Infinity", new Blob(["2"])]) {
    assert.equal(leerFormulario(form("Norte", [id, "9"])).success, false);
  }
});
test("rechaza IDs repetidos incluso con representaciones diferentes", () => {
  assert.equal(leerFormulario(form("Norte", ["2", "2"])).success, false);
  assert.equal(leerFormulario(form("Norte", ["02", "2"])).success, false);
});
test("el esquema directo exige number[] sin objetos ni cadenas", () => {
  for (const integrantes of [["2", "9"], [{ id: 2 }, { id: 9 }]]) {
    assert.equal(equipoSchema.safeParse({ nombre: "Norte", integrantes }).success, false);
  }
});
test("misión valida presupuesto, objetivo y roles únicos", () => {
  const base = { nombre: "Norte", lugar: "Base", presupuesto: 1000, objetivo: 400, rolesRequeridos: ["Defensa"] };
  assert.equal(misionSchema.safeParse(base).success, true);
  for (const cambios of [{ presupuesto: 0 }, { presupuesto: 1001 }, { objetivo: 0 }, { objetivo: 401 }, { rolesRequeridos: ["Defensa", "Defensa"] }]) {
    assert.equal(misionSchema.safeParse({ ...base, ...cambios }).success, false);
  }
});
test("conserva los mensajes de validación por campo reconocidos", () => {
  const error = Object.assign(new Error("Datos incorrectos"), { detalles: { nombre: ["Nombre ocupado"], integrantes: { mensaje: "ID no válido" }, otro: 42 } });
  assert.deepEqual({ ...erroresPorCampo(error) }, { nombre: "Nombre ocupado", integrantes: "ID no válido" });
});

// Comprueba las reglas de validación y lectura de los datos del formulario.
