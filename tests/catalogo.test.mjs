import { test } from "node:test";
import assert from "node:assert/strict";
import { validarCatalogo } from "../packages/dominio/catalogo.ts";
import { esObjeto } from "../packages/dominio/estado.ts";
import { catalogoValido, catalogoInvalido } from "../labs/vite/src/fixtures/catalogo-invalido.ts";

test("acepta el catálogo válido", () => {
  assert.deepEqual(validarCatalogo(catalogoValido), {
    estado: "listo",
    datos: catalogoValido.heroes,
  });
});

test("rechaza el coste como texto e identifica el campo", () => {
  const resultado = validarCatalogo(catalogoInvalido);
  assert.equal(resultado.estado, "error");
  assert.match(resultado.mensaje, /heroes\.0\.coste/);
  assert.equal("datos" in resultado, false);
});

test("rechaza estadísticas incorrectas o ausentes", () => {
  for (const campo of ["fuerza", "inteligencia", "velocidad"]) {
    const heroe = { ...catalogoValido.heroes[0], [campo]: "80" };
    const resultado = validarCatalogo({ heroes: [heroe] });
    assert.equal(resultado.estado, "error");
    assert.ok(resultado.mensaje.includes(campo));
    delete heroe[campo];
    assert.equal(validarCatalogo({ heroes: [heroe] }).estado, "error");
  }
});

test("rechaza identificadores, nombres y roles de tipo incorrecto", () => {
  for (const [campo, valor] of [["id", "1"], ["nombre", 2], ["rol", null]]) {
    const resultado = validarCatalogo({
      heroes: [{ ...catalogoValido.heroes[0], [campo]: valor }],
    });
    assert.equal(resultado.estado, "error");
    assert.ok(resultado.mensaje.includes(campo));
  }
});

test("rechaza estructuras externas inválidas y acepta listas vacías", () => {
  for (const valor of [null, [], {}, "catálogo", { heroes: {} }]) {
    assert.equal(validarCatalogo(valor).estado, "error");
  }
  assert.deepEqual(validarCatalogo({ heroes: [] }), { estado: "listo", datos: [] });
});

test("valida el arte opcional antes de usarlo en la tarjeta", () => {
  const heroe = { ...catalogoValido.heroes[0], arte: { retrato: "foto", columnas: 0 } };
  assert.equal(validarCatalogo({ heroes: [heroe] }).estado, "error");
});

test("esObjeto descarta valores primitivos y null", () => {
  assert.equal(esObjeto(null), false);
  assert.equal(esObjeto("texto"), false);
  assert.equal(esObjeto({ heroes: [] }), true);
});

// Comprueba la validación de la estructura y los datos del catálogo.
