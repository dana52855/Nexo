import { test } from "node:test";
import assert from "node:assert/strict";
import { cargarJSON } from "../packages/dominio/cargar.ts";

const url = "https://ejemplo.test/catalogo";

test("devuelve el JSON de una respuesta 200", async t => {
  const datos = { heroes: [{ id: 1, nombre: "Bruma" }] };
  t.mock.method(globalThis, "fetch", async () => Response.json(datos));
  assert.deepEqual(await cargarJSON(url), datos);
});

test("rechaza una respuesta 404 sin leer el JSON", async t => {
  const respuesta = new Response("No encontrado", { status: 404 });
  const json = t.mock.method(respuesta, "json");
  t.mock.method(globalThis, "fetch", async () => respuesta);
  await assert.rejects(cargarJSON(url), /404/);
  assert.equal(json.mock.callCount(), 0);
});

test("propaga la señal de cancelación a fetch", async t => {
  const { signal } = new AbortController();
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json({ ok: true }));
  await cargarJSON(url, signal);
  assert.deepEqual(fetchMock.mock.calls[0].arguments, [url, { signal }]);
  assert.strictEqual(fetchMock.mock.calls[0].arguments[1].signal, signal);
});

test("una petición pendiente se cancela con AbortController", async t => {
  const controller = new AbortController();
  const fetchMock = t.mock.method(globalThis, "fetch", (_url, { signal }) =>
    new Promise((_resolve, reject) => {
      if (signal.aborted) reject(signal.reason);
      else signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    })
  );
  const pendiente = cargarJSON(url, controller.signal);
  const rechazo = assert.rejects(pendiente, { name: "AbortError" });
  controller.abort();
  await rechazo;
  assert.equal(fetchMock.mock.callCount(), 1);
  assert.equal(controller.signal.aborted, true);
});

test("propaga un error de red", async t => {
  const error = new TypeError("Sin conexión");
  t.mock.method(globalThis, "fetch", async () => { throw error; });
  await assert.rejects(cargarJSON(url), recibido => recibido === error);
});

test("rechaza JSON mal formado", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response("no es JSON"));
  await assert.rejects(cargarJSON(url), SyntaxError);
});

// Comprueba la carga de datos JSON y el manejo de errores.
