import { test } from "node:test";
import assert from "node:assert/strict";
import { erroresPorCampo } from "../apps/web/lib/erroresFormulario.ts";
import { crearEquipo } from "../apps/web/lib/operaciones.ts";

test("mapea mensajes reconocidos y no inventa otros", () => {
  const error = Object.assign(new Error("Datos incorrectos"), { detalles: { nombre: ["Nombre ocupado"], integrantes: { mensaje: "ID no válido" }, otro: 42 } });
  assert.deepEqual({ ...erroresPorCampo(error) }, { nombre: "Nombre ocupado", integrantes: "ID no válido" });
  assert.deepEqual(erroresPorCampo(new Error("Sin detalles")), {});
});

test("el POST conserva mensaje general, status y detalles por campo", async t => {
  const detalles = { nombre: "Nombre ocupado", integrantes: ["ID inválido"] };
  t.mock.method(globalThis, "fetch", async () => Response.json({ error: { mensaje: "Revisa los datos", detalles } }, { status: 400 }));
  await assert.rejects(crearEquipo("token-simulado", { nombre: "Norte", integrantes: [2, 9] }), error => {
    assert.equal(error.status, 400);
    assert.equal(error.message, "Revisa los datos");
    assert.deepEqual({ ...erroresPorCampo(error) }, { nombre: "Nombre ocupado", integrantes: "ID inválido" });
    return true;
  });
});

test("un error HTTP no estructurado mantiene el mensaje general", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response("sin JSON", { status: 503 }));
  await assert.rejects(crearEquipo("token-simulado", { nombre: "Norte", integrantes: [2, 9] }), error => error.status === 503 && error.message.includes("503"));
});

// Comprueba la transformación de errores de la API en mensajes por campo.
