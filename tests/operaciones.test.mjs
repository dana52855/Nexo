import { test } from "node:test";
import assert from "node:assert/strict";
import * as ops from "../apps/web/lib/operaciones.ts";
const api = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";
const token = "token-simulado";
const datos = { nombre: "Equipo de prueba", integrantes: [37, 73] };
const cambios = { nombre: "Nuevo nombre" };
const casos = [
  ["listarEquipos", "GET", "/equipos", [], undefined],
  ["obtenerEquipo", "GET", "/equipos/83", [83], undefined],
  ["crearEquipo", "POST", "/equipos", [datos], datos],
  ["reemplazarEquipo", "PUT", "/equipos/83", [83, datos], datos],
  ["actualizarEquipo", "PATCH", "/equipos/83", [83, cambios], cambios],
  ["eliminarEquipo", "DELETE", "/equipos/83", [83], undefined],
  ["listarAsignaciones", "GET", "/asignaciones", [], undefined],
  ["obtenerAsignacion", "GET", "/asignaciones/91", [91], undefined],
  ["crearAsignacion", "POST", "/asignaciones", [{ prueba: 17 }], { prueba: 17 }],
  ["reemplazarAsignacion", "PUT", "/asignaciones/91", [91, { prueba: 29 }], { prueba: 29 }],
  ["actualizarAsignacion", "PATCH", "/asignaciones/91", [91, { prueba: 51 }], { prueba: 51 }],
  ["eliminarAsignacion", "DELETE", "/asignaciones/91", [91], undefined],
];
for (const [nombre, method, ruta, args, cuerpo] of casos) {
  test(nombre, async t => {
    const esperado = nombre.startsWith("listar") ? [{ id: 123 }] : { id: 83, dato: "recibido" };
    const respuesta = method === "DELETE" ? new Response(null, { status: 204 }) : Response.json(esperado);
    const json = t.mock.method(respuesta, "json");
    const mock = t.mock.method(globalThis, "fetch", async () => respuesta);
    assert.deepEqual(await ops[nombre](token, ...args), method === "DELETE" ? undefined : esperado);
    const [url, opciones] = mock.mock.calls[0].arguments;
    assert.equal(url, api + ruta);
    assert.equal(opciones.method, method);
    const headers = new Headers(opciones.headers);
    assert.equal(headers.get("Authorization"), `Bearer ${token}`);
    if (cuerpo !== undefined) {
      assert.equal(headers.get("Content-Type"), "application/json");
      assert.deepEqual(JSON.parse(opciones.body), cuerpo);
    } else assert.equal(opciones.body, undefined);
    assert.equal(json.mock.callCount(), method === "DELETE" ? 0 : 1);
  });
}
for (const status of [400, 401, 403, 404, 409]) {
  test(`HTTP ${status} conserva status y mensaje anidado`, async t => {
    t.mock.method(globalThis, "fetch", async () => Response.json({ error: { mensaje: `Fallo ${status}` } }, { status }));
    for (const [nombre, , , args] of casos) {
      await assert.rejects(ops[nombre](token, ...args), e => e instanceof Error && e.status === status && e.message === `Fallo ${status}`);
    }
  });
}
test("propaga error de red original en los doce métodos", async t => {
  const error = new TypeError("Sin conexión");
  t.mock.method(globalThis, "fetch", async () => { throw error; });
  for (const [nombre, , , args] of casos) await assert.rejects(ops[nombre](token, ...args), e => e === error);
});
test("error HTTP sin JSON conserva status y mensaje alternativo", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response("no JSON", { status: 502 }));
  await assert.rejects(ops.listarEquipos(token), e => e.status === 502 && e.message.includes("502"));
});
test("204 en cualquier operación no lee JSON", async t => {
  const respuesta = new Response(null, { status: 204 });
  const json = t.mock.method(respuesta, "json");
  t.mock.method(globalThis, "fetch", async () => respuesta);
  assert.equal(await ops.actualizarEquipo(token, 83, cambios), undefined);
  assert.equal(json.mock.callCount(), 0);
});

// Comprueba las solicitudes de operaciones sobre equipos y asignaciones.
