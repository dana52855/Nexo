import { test } from "node:test";
import assert from "node:assert/strict";
import { iniciarCarga } from "../labs/vite/src/iniciarCarga.ts";
import { cargarJSON } from "../packages/dominio/cargar.ts";

const url = "https://ejemplo.test/catalogo";
const solicitar = async signal => ({ estado: "listo", datos: await cargarJSON(url, signal) });
const listo = datos => ({ estado: "listo", datos });

function fetchPendiente(t) {
  const senales = [];
  t.mock.method(globalThis, "fetch", (_url, { signal }) => {
    senales.push(signal);
    return new Promise((_resolve, reject) => {
      if (signal.aborted) reject(signal.reason);
      else signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
  });
  return senales;
}

test("publica cargando y listo con fetch simulado", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json([1]));
  const estados = [];
  await iniciarCarga(solicitar, estado => estados.push(estado)).terminada;
  assert.deepEqual(estados, [{ estado: "cargando" }, listo([1])]);
});

test("limpieza aborta la petición pendiente sin publicar un error", async t => {
  const senales = fetchPendiente(t);
  const estados = [];
  const carga = iniciarCarga(solicitar, estado => estados.push(estado));
  carga.limpiar();
  await carga.terminada;
  assert.equal(senales[0].aborted, true);
  assert.deepEqual(estados, [{ estado: "cargando" }]);
});

test("cancelación manual informa el error y no publica dos veces", async t => {
  const senales = fetchPendiente(t);
  const estados = [];
  const carga = iniciarCarga(solicitar, estado => estados.push(estado));
  carga.cancelar();
  carga.cancelar();
  await carga.terminada;
  assert.equal(senales[0].aborted, true);
  assert.deepEqual(estados, [{ estado: "cargando" }, { estado: "error", mensaje: "Petición cancelada. Puedes reintentar la carga." }]);
});

test("reintento después de HTTP 404 crea otra señal y publica éxito", async t => {
  const senales = [];
  t.mock.method(globalThis, "fetch", async (_url, { signal }) => {
    senales.push(signal);
    return senales.length === 1 ? new Response(null, { status: 404 }) : Response.json([2]);
  });
  const estados = [];
  const publicar = estado => estados.push(estado);
  await iniciarCarga(solicitar, publicar).terminada;
  await iniciarCarga(solicitar, publicar).terminada;
  assert.notStrictEqual(senales[0], senales[1]);
  assert.deepEqual(estados, [{ estado: "cargando" }, { estado: "error", mensaje: "Error HTTP 404" }, { estado: "cargando" }, listo([2])]);
});

test("descarta una respuesta tardía aunque la operación ignore la señal", async () => {
  let resolver;
  const estados = [];
  const carga = iniciarCarga(() => new Promise(resolve => { resolver = resolve; }), estado => estados.push(estado));
  carga.limpiar();
  resolver(listo([9]));
  await carga.terminada;
  assert.deepEqual(estados, [{ estado: "cargando" }]);
});

// Comprueba el inicio de la carga del catálogo y el manejo de las respuestas.
