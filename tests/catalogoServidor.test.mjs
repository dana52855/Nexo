import { test } from "node:test";
import assert from "node:assert/strict";
import { cargarCatalogoServidor } from "../apps/web/lib/catalogoServidor.ts";

const api = "https://docente.test/api/nexo/v2";

test("usa la URL recibida, GET implícito y no-store", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json({ heroes: [] }));
  await cargarCatalogoServidor(api);
  assert.deepEqual(mock.mock.calls[0].arguments, [`${api}/catalogo`, { cache: "no-store" }]);
});

test("normaliza las barras finales y respeta otra API", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json({ heroes: [] }));
  await cargarCatalogoServidor("https://otra.test/v2///");
  assert.equal(mock.mock.calls[0].arguments[0], "https://otra.test/v2/catalogo");
});

test("devuelve el objeto recibido completo y sin datos fijos", async (t) => {
  const datos = [{ heroes: [{ id: 73, nombre: "Órbita" }], misiones: [{ id: 2 }] }, { heroes: [], extra: true }];
  t.mock.method(globalThis, "fetch", async () => Response.json(datos.shift()));
  assert.deepEqual(await cargarCatalogoServidor(api), { heroes: [{ id: 73, nombre: "Órbita" }], misiones: [{ id: 2 }] });
  assert.deepEqual(await cargarCatalogoServidor(api), { heroes: [], extra: true });
});

test("rechaza HTTP 400, 404 y 503 con status numérico sin leer el JSON", async (t) => {
  for (const status of [400, 404, 503]) {
    const respuesta = new Response(null, { status });
    const json = t.mock.method(respuesta, "json");
    const fetchMock = t.mock.method(globalThis, "fetch", async () => respuesta);
    await assert.rejects(cargarCatalogoServidor(api), (error) => error instanceof Error && error.status === status && error.message.includes(String(status)));
    assert.equal(json.mock.callCount(), 0);
    fetchMock.mock.restore();
  }
});

test("propaga el mismo error de red", async (t) => {
  const error = new TypeError("Sin conexión");
  t.mock.method(globalThis, "fetch", async () => { throw error; });
  await assert.rejects(cargarCatalogoServidor(api), (recibido) => recibido === error);
});

test("propaga JSON mal formado", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response("no es JSON"));
  await assert.rejects(cargarCatalogoServidor(api), SyntaxError);
});

// Comprueba la consulta del catálogo desde el servidor.
