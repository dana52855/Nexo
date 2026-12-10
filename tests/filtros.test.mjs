import { test } from "node:test";
import assert from "node:assert/strict";
import { serializarFiltros } from "../packages/dominio/filtros.ts";

test("conserva ñ, espacios, & y + al decodificar", () => {
  const nombre = "Niña & guardián +";
  const rol = "Defensa & apoyo";
  const texto = serializarFiltros(nombre, rol);
  const params = new URLSearchParams(texto);
  assert.equal(params.get("nombre"), nombre);
  assert.equal(params.get("rol"), rol);
  assert.match(texto, /%26/);
});

test("incluye exactamente las claves nombre y rol", () => {
  assert.deepEqual([...new URLSearchParams(serializarFiltros("Bruma", "Defensa"))], [["nombre", "Bruma"], ["rol", "Defensa"]]);
});

test("admite filtros vacíos y conserva sus claves", () => {
  assert.equal(serializarFiltros("", ""), "nombre=&rol=");
  assert.equal(new URLSearchParams(serializarFiltros("", "Defensa")).get("nombre"), "");
});

// Comprueba la serialización de los filtros como parámetros de URL.
