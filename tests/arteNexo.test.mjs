import { test } from "node:test";
import assert from "node:assert/strict";
import { imagenesNexo, resolverArte } from "../apps/web/lib/arteNexo.ts";

test("usa exactamente la posición documentada de Aurora y Bruma en el HTML", () => {
  assert.deepEqual(resolverArte({ nombre: "Aurora" }, "cuerpo"), { src: imagenesNexo.cuerpos, columna: 3, fila: 1, columnas: 6, filas: 3, formato: "cuerpo" });
  assert.equal(resolverArte({ nombre: "Bruma" }, "cuerpo").fila, 0);
  assert.equal(resolverArte({ nombre: "Umbral" }, "cuerpo").columna, 5);
});
test("retratos usan las coordenadas válidas que llegan de la API", () => {
  const arte = { retrato: "/imagenes/nexo/agentes.png", columna: 2, fila: 1, columnas: 6, filas: 3 };
  assert.deepEqual(resolverArte({ nombre: "Otro", arte }), { src: imagenesNexo.agentes, columna: 2, fila: 1, columnas: 6, filas: 3, formato: "retrato" });
});
test("no muestra un agente incorrecto ni URL arbitraria", () => {
  assert.equal(resolverArte({ nombre: "Nuevo" }), null);
  assert.equal(resolverArte({ nombre: "__proto__" }, "cuerpo"), null);
  assert.equal(resolverArte({ nombre: "Nuevo", arte: { retrato: "https://otro.test/agentes.png", columna: 0, fila: 0, columnas: 1, filas: 1 } }), null);
  assert.equal(resolverArte({ nombre: "Nuevo", arte: { retrato: imagenesNexo.agentes, columna: 6, fila: 0, columnas: 6, filas: 3 } }), null);
});
