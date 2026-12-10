import { test } from "node:test";
import assert from "node:assert/strict";
import { guardarEquipoTipado, listarEquiposTipados, obtenerEquipoTipado, reemplazarEquipoTipado, actualizarEquipoTipado, clasificarFalloEquipo } from "../apps/web/lib/clienteEquipos.ts";

const entrada = { nombre: "Norte", integrantes: [2, 9] };
const equipo = { id: 83, usuarioId: 37, ...entrada, coste: 100, potencia: 120, roles: ["Defensa"] };
const token = "simulado";

test("POST entrega datos validados, con los valores confirmados por el servidor", async t => {
  const confirmado = { ...equipo, nombre: "Norte confirmado" };
  const mock = t.mock.method(globalThis, "fetch", async () => Response.json(confirmado, { status: 201 }));
  assert.deepEqual(await guardarEquipoTipado(token, entrada), confirmado);
  const [url, opciones] = mock.mock.calls[0].arguments;
  assert.ok(url.endsWith("/equipos"));
  assert.equal(opciones.method, "POST");
  assert.equal(new Headers(opciones.headers).get("Authorization"), "Bearer simulado");
  assert.deepEqual(JSON.parse(opciones.body), entrada);
});
test("201 con id string se clasifica como formato", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ ...equipo, id: "83" }, { status: 201 }));
  await assert.rejects(guardarEquipoTipado(token, entrada), e => {
    assert.deepEqual(clasificarFalloEquipo(e), { tipo: "formato", mensaje: "Respuesta inválida" });
    return true;
  });
});
test("HTTP 400 conserva mensaje de entrada rechazada y detalles", async t => {
  const detalles = { nombre: "Nombre no permitido" };
  t.mock.method(globalThis, "fetch", async () => Response.json({ error: { mensaje: "Datos inválidos", detalles } }, { status: 400 }));
  await assert.rejects(guardarEquipoTipado(token, entrada), e => {
    assert.deepEqual(clasificarFalloEquipo(e), { tipo: "http", status: 400, mensaje: "Datos inválidos" });
    assert.deepEqual(e.detalles, detalles);
    return true;
  });
});
test("red conserva la excepción original", async t => {
  const error = new TypeError("Sin conexión");
  t.mock.method(globalThis, "fetch", async () => { throw error; });
  await assert.rejects(guardarEquipoTipado(token, entrada), e => {
    assert.strictEqual(e, error);
    assert.deepEqual(clasificarFalloEquipo(e), { tipo: "red", mensaje: "Sin conexión" });
    return true;
  });
});
test("JSON mal formado es error de formato", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response("no JSON", { status: 201 }));
  await assert.rejects(guardarEquipoTipado(token, entrada), e => clasificarFalloEquipo(e).tipo === "formato");
});
test("valida la lista completa y rechaza un integrante de la lista inválido", async t => {
  let datos = [equipo];
  t.mock.method(globalThis, "fetch", async () => Response.json(datos));
  assert.deepEqual(await listarEquiposTipados(token), [equipo]);
  datos = [equipo, { ...equipo, coste: "100" }];
  await assert.rejects(listarEquiposTipados(token), e => clasificarFalloEquipo(e).tipo === "formato");
  datos = { results: [equipo] };
  await assert.rejects(listarEquiposTipados(token), e => clasificarFalloEquipo(e).tipo === "formato");
});
test("consulta, reemplazo y actualización también validan respuestas", async t => {
  let datos = equipo;
  t.mock.method(globalThis, "fetch", async () => Response.json(datos));
  const llamadas = [() => obtenerEquipoTipado(token, 83), () => reemplazarEquipoTipado(token, 83, entrada), () => actualizarEquipoTipado(token, 83, { nombre: "Norte" })];
  for (const invocar of llamadas) assert.deepEqual(await invocar(), equipo);
  datos = { ...equipo, roles: [42] };
  for (const invocar of llamadas) await assert.rejects(invocar(), e => clasificarFalloEquipo(e).tipo === "formato");
});

// Comprueba las operaciones tipadas de equipos y la validación de sus respuestas.
