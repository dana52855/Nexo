import { test } from "node:test";
import assert from "node:assert/strict";
import { leerFiltros, escribirFiltros, leerFormularioFiltros } from "../labs/vite/src/filtrosURL.ts";

const base = "https://ejemplo.test/lab?fixture=catalogo-invalido#equipo";

test("comparte nombre y rol sin perder otros parámetros ni hash", () => {
  const filtros = { nombre: "Niña & guardián", rol: "Ataque & apoyo" };
  const url = escribirFiltros(base, filtros);
  assert.deepEqual(leerFiltros(url), filtros);
  assert.equal(new URL(url).searchParams.get("fixture"), "catalogo-invalido");
  assert.equal(new URL(url).hash, "#equipo");
  assert.equal(escribirFiltros(url, { nombre: "", rol: "" }), base);
});

test("recupera q anterior y migra a nombre sin duplicarlo", () => {
  const url = "https://ejemplo.test/?q=Bruma&rol=Defensa";
  const filtros = leerFiltros(url);
  assert.deepEqual(filtros, { nombre: "Bruma", rol: "Defensa" });
  const nuevo = new URL(escribirFiltros(url, filtros));
  assert.equal(nuevo.searchParams.has("q"), false);
  assert.equal(nuevo.searchParams.get("nombre"), "Bruma");
  assert.equal(leerFiltros("https://ejemplo.test/?q=Bruma&nombre=").nombre, "");
});

test("FormData recupera texto literal y filtros vacíos", () => {
  const datos = new FormData();
  datos.set("nombre", "Niña & guardián");
  datos.set("rol", "");
  assert.deepEqual(leerFormularioFiltros(datos), { nombre: "Niña & guardián", rol: "" });
});

test("FormData rechaza campos ausentes, repetidos o archivos", () => {
  const datos = new FormData();
  assert.throws(() => leerFormularioFiltros(datos), /texto/);
  datos.set("nombre", "Bruma");
  datos.set("rol", "Defensa");
  datos.append("rol", "Ataque");
  assert.throws(() => leerFormularioFiltros(datos), /texto/);
  datos.set("rol", new Blob(["Defensa"]), "rol.txt");
  assert.throws(() => leerFormularioFiltros(datos), /texto/);
});

// Comprueba el tratamiento y validación de los formatos de intercambio de datos.
