import { test } from "node:test";
import assert from "node:assert/strict";
import { equipoReducer } from "../packages/dominio/equipoReducer.ts";
import { CLAVE_EQUIPO, guardarEquipo, leerEquipoGuardado, resolverEquipo } from "../labs/vite/src/equipoGuardado.ts";
import { leerBusqueda, escribirBusqueda } from "../labs/vite/src/busquedaURL.ts";

function memoria() {
  const datos = new Map();
  return { getItem: clave => datos.get(clave) ?? null, setItem: (clave, valor) => datos.set(clave, valor) };
}

test("guarda, recupera, retira y vacía sin restaurar IDs eliminados", () => {
  const storage = memoria();
  guardarEquipo(storage, [1, 2]);
  const restaurado = leerEquipoGuardado(storage);
  assert.deepEqual(restaurado, [1, 2]);
  guardarEquipo(storage, equipoReducer(restaurado, { tipo: "retirar", id: 1 }));
  assert.deepEqual(leerEquipoGuardado(storage), [2]);
  guardarEquipo(storage, equipoReducer([2], { tipo: "vaciar" }));
  assert.deepEqual(leerEquipoGuardado(storage), []);
});

test("sanea IDs guardados, duplicados y máximo cuatro", () => {
  const storage = memoria();
  storage.setItem(CLAVE_EQUIPO, '[1,1,"2",null,2,3,4,5,2.5]');
  assert.deepEqual(leerEquipoGuardado(storage), [1, 2, 3, 4]);
  storage.setItem(CLAVE_EQUIPO, 'mal formado');
  assert.deepEqual(leerEquipoGuardado(storage), []);
});

test("resuelve los IDs con catálogo nuevo sin duplicar datos ni borrar faltantes", () => {
  const ids = Object.freeze([2, 9, 1]);
  const heroes = [{ id: 1, nombre: "Bruma", coste: 20 }, { id: 2, nombre: "Vigía", coste: 70 }];
  const resultado = resolverEquipo(ids, heroes);
  assert.deepEqual(resultado.equipo, [heroes[1], heroes[0]]);
  assert.deepEqual(resultado.faltantes, [9]);
  assert.deepEqual(ids, [2, 9, 1]);
});

test("la búsqueda en URL se conserva y respeta otros parámetros y hash", () => {
  const url = "https://ejemplo.test/lab?fixture=catalogo-invalido#equipo";
  const destino = escribirBusqueda(url, "Bruma & vigía");
  assert.equal(leerBusqueda(destino), "Bruma & vigía");
  assert.equal(new URL(destino).searchParams.get("fixture"), "catalogo-invalido");
  assert.equal(new URL(destino).hash, "#equipo");
  assert.equal(escribirBusqueda(destino, ""), url);
  assert.equal(leerBusqueda(url), "");
});

// Comprueba el estado global del equipo y su disponibilidad a través de los componentes.
