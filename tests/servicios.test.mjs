import { test } from "node:test";
import assert from "node:assert/strict";
import { obtenerHeroes, obtenerHeroe, crearEquipo } from "../apps/web/lib/servicios.ts";

const api = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";
const entrada = { nombre: "Equipo de prueba", integrantes: [37, 73] };

test("GET conserva página completa y utiliza la página recibida", async (t) => {
  const datos = { count: 18, next: "?pagina=3", previous: "?pagina=1", results: [{ id: 73, nombre: "Órbita" }] };
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json(datos));
  assert.deepEqual(await obtenerHeroes(2), datos);
  assert.deepEqual(mock.mock.calls[0].arguments, [`${api}/heroes?pagina=2`, { method: "GET", cache: "no-store" }]);
});

test("GET detalle utiliza el ID recibido", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json({ id: 37, nombre: "Raíz" }));
  assert.deepEqual(await obtenerHeroe(37), { id: 37, nombre: "Raíz" });
  assert.equal(mock.mock.calls[0].arguments[0], `${api}/heroes/37`);
});

test("POST conserva datos, token y respuesta", async (t) => {
  const resultado = { id: 21, ...entrada };
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json(resultado, { status: 201 }));
  assert.deepEqual(await crearEquipo("token-prueba", entrada), resultado);
  assert.deepEqual(mock.mock.calls[0].arguments, [`${api}/equipos`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer token-prueba" }, body: JSON.stringify(entrada) }]);
});

test("HTTP 400, 401, 404 y 503 conservan status numérico y mensaje", async (t) => {
  for (const [status, invocar] of [[400, () => crearEquipo("t", entrada)], [401, () => crearEquipo("t", entrada)], [404, () => obtenerHeroe(1)], [503, () => obtenerHeroes(1)]]) {
    const mock = t.mock.method(globalThis, "fetch", async () => Response.json({ mensaje: `Fallo ${status}` }, { status }));
    await assert.rejects(invocar(), error => error instanceof Error && error.status === status && error.message === `Fallo ${status}`);
    mock.mock.restore();
  }
});

test("HTTP sin JSON conserva status y mensaje alternativo", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response("no JSON", { status: 502 }));
  await assert.rejects(obtenerHeroes(1), error => error instanceof Error && error.status === 502 && error.message.includes("502"));
});

test("los tres métodos propagan el error de red original", async (t) => {
  const error = new TypeError("Sin conexión");
  t.mock.method(globalThis, "fetch", async () => { throw error; });
  for (const invocar of [() => obtenerHeroes(1), () => obtenerHeroe(37), () => crearEquipo("t", entrada)]) {
    await assert.rejects(invocar(), recibido => recibido === error);
  }
});

test("JSON exitoso inválido rechaza", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response("no JSON"));
  await assert.rejects(obtenerHeroe(37), SyntaxError);
});

test("conserva error.mensaje anidado de la API en los tres métodos", async (t) => {
  const mensaje = "No tienes autorización";
  t.mock.method(globalThis, "fetch", async () => Response.json({ error: { codigo: "denegado", mensaje }, mensaje: "No usar este mensaje" }, { status: 403 }));
  for (const invocar of [() => obtenerHeroes(1), () => obtenerHeroe(37), () => crearEquipo("t", entrada)]) {
    await assert.rejects(invocar(), error => error instanceof Error && error.status === 403 && error.message === mensaje);
  }
});

// Comprueba las solicitudes a los servicios HTTP y el tratamiento de sus respuestas.
