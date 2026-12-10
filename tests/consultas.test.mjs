import { test } from "node:test";
import assert from "node:assert/strict";
import { consultarMision, asignarEquipo } from "../apps/web/lib/consultas.ts";

const endpoint = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/graphql";
const mision = { nombre: "Norte", lugar: { nombre: "Base" }, heroes: [{ id: 37, nombre: "Raíz", rol: "Defensa" }] };
const input = { equipoId: 83, misionId: 2 };
const asignacion = { id: 91, ...input };
const invocar = [() => consultarMision(2), () => asignarEquipo("simulado", input)];

test("consulta usa POST, variable Int!, selección solicitada y sin token", async t => {
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json({ data: { mision } }));
  assert.deepEqual(await consultarMision(2), mision);
  const [url, opciones] = mock.mock.calls[0].arguments;
  assert.equal(url, endpoint);
  assert.equal(opciones.method, "POST");
  assert.equal(new Headers(opciones.headers).get("Content-Type"), "application/json");
  assert.equal(new Headers(opciones.headers).get("Authorization"), null);
  const { query, variables } = JSON.parse(opciones.body);
  assert.deepEqual(variables, { id: 2 });
  assert.match(query.replace(/\s+/g, " "), /query Mision\(\$id: Int!\) \{ mision\(id: \$id\) \{ nombre lugar \{ nombre \} heroes \{ id nombre rol \} \} \}/);
  await consultarMision(73);
  assert.deepEqual(JSON.parse(mock.mock.calls[1].arguments[1].body).variables, { id: 73 });
});

test("mutación usa AsignarInput!, Bearer, campos y datos recibidos", async t => {
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json({ data: { asignarEquipo: asignacion } }));
  assert.deepEqual(await asignarEquipo("simulado", input), asignacion);
  const [url, opciones] = mock.mock.calls[0].arguments;
  assert.equal(url, endpoint);
  assert.equal(opciones.method, "POST");
  assert.equal(new Headers(opciones.headers).get("Authorization"), "Bearer simulado");
  assert.equal(new Headers(opciones.headers).get("Content-Type"), "application/json");
  const { query, variables } = JSON.parse(opciones.body);
  assert.deepEqual(variables, { input });
  assert.match(query.replace(/\s+/g, " "), /mutation AsignarEquipo\(\$input: AsignarInput!\) \{ asignarEquipo\(input: \$input\) \{ id equipoId misionId \} \}/);
});

test("HTTP 200 con errors rechaza ambas operaciones", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ errors: [{ message: "Sin permiso" }] }));
  for (const llamar of invocar) await assert.rejects(llamar(), { message: "Sin permiso" });
});

test("rechaza errores incluso cuando hay datos parciales", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ data: { mision, asignarEquipo: asignacion }, errors: [{ message: "Datos parciales" }] }));
  for (const llamar of invocar) await assert.rejects(llamar(), { message: "Datos parciales" });
});

test("errors vacío no impide devolver data", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ errors: [], data: { mision, asignarEquipo: asignacion } }));
  assert.deepEqual(await consultarMision(2), mision);
  assert.deepEqual(await asignarEquipo("simulado", input), asignacion);
});

test("HTTP fallido conserva status y mensaje GraphQL o REST", async t => {
  for (const [status, body] of [[401, { errors: [{ message: "Sin sesión" }] }], [403, { error: { mensaje: "Denegado" } }], [503, {}]]) {
    const mock = t.mock.method(globalThis, "fetch", async () => Response.json(body, { status }));
    const mensaje = body.errors?.[0]?.message ?? body.error?.mensaje ?? `Error HTTP ${status}`;
    for (const llamar of invocar) await assert.rejects(llamar(), error => error instanceof Error && error.status === status && error.message === mensaje);
    mock.mock.restore();
  }
});

test("HTTP sin JSON conserva status", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response("no JSON", { status: 502 }));
  for (const llamar of invocar) await assert.rejects(llamar(), error => error.status === 502 && error.message === "Error HTTP 502");
});

test("red propaga la excepción original", async t => {
  const error = new TypeError("Sin conexión");
  t.mock.method(globalThis, "fetch", async () => { throw error; });
  for (const llamar of invocar) await assert.rejects(llamar(), recibido => recibido === error);
});

test("JSON exitoso mal formado rechaza", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response("no JSON"));
  for (const llamar of invocar) await assert.rejects(llamar(), SyntaxError);
});

// Comprueba las consultas de misiones y las solicitudes de asignación de equipos.
