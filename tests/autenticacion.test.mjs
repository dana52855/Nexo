import { test } from "node:test";
import assert from "node:assert/strict";
import { registrarUsuario, iniciarSesion, obtenerUsuarioActual, cerrarSesion } from "../apps/web/lib/autenticacion.ts";
import { listarEquipos } from "../apps/web/lib/operaciones.ts";

const api = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";
const credenciales = { usuario: "prueba", clave: "clave-simulada" };
const usuario = { id: 37, usuario: "prueba", rol: "operador" };
const sesion = { token: "token-simulado", expiraEn: "2030-01-01T00:00:00Z", usuario };
const casos = [
  ["registro", () => registrarUsuario(credenciales), "/auth/registro", "POST", true],
  ["login", () => iniciarSesion(credenciales), "/auth/login", "POST", true],
  ["me", () => obtenerUsuarioActual(sesion.token), "/auth/me", "GET", false],
  ["logout", () => cerrarSesion(sesion.token), "/auth/logout", "POST", false],
];
for (const [nombre, invocar, ruta, metodo, publico] of casos) {
  test(nombre + ": ruta, verbo, cabeceras, cuerpo y respuesta", async t => {
    const esperado = publico ? sesion : nombre === "me" ? usuario : undefined;
    const respuesta = nombre === "logout" ? new Response(null, { status: 204 }) : Response.json(esperado, { status: nombre === "registro" ? 201 : 200 });
    const json = t.mock.method(respuesta, "json");
    const mock = t.mock.method(globalThis, "fetch", async () => respuesta);
    assert.deepEqual(await invocar(), esperado);
    const [url, opciones] = mock.mock.calls[0].arguments;
    assert.equal(url, api + ruta);
    assert.equal(opciones.method, metodo);
    const headers = new Headers(opciones.headers);
    assert.equal(headers.get("Authorization"), publico ? null : `Bearer ${sesion.token}`);
    if (publico) {
      assert.equal(headers.get("Content-Type"), "application/json");
      assert.deepEqual(JSON.parse(opciones.body), credenciales);
    } else assert.equal(opciones.body, undefined);
    assert.equal(json.mock.callCount(), nombre === "logout" ? 0 : 1);
  });
}
for (const status of [400, 401, 403, 409, 503]) {
  test("HTTP " + status + " conserva error.mensaje y status", async t => {
    t.mock.method(globalThis, "fetch", async () => Response.json({ error: { mensaje: "Fallo " + status } }, { status }));
    for (const [, invocar] of casos) await assert.rejects(invocar(), e => e instanceof Error && e.status === status && e.message === "Fallo " + status);
  });
}
test("red: conserva error original en los cuatro métodos", async t => {
  const error = new TypeError("Sin conexión");
  t.mock.method(globalThis, "fetch", async () => { throw error; });
  for (const [, invocar] of casos) await assert.rejects(invocar(), e => e === error);
});
test("HTTP sin JSON conserva status", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response("sin JSON", { status: 502 }));
  await assert.rejects(cerrarSesion(sesion.token), e => e.status === 502 && e.message.includes("502"));
});
test("revocación simulada: token permite equipos antes y recibe 401 después", async t => {
  let activo = false;
  t.mock.method(globalThis, "fetch", async (url, opciones) => {
    if (url === api + "/auth/login") { activo = true; return Response.json(sesion); }
    const autorizado = activo && new Headers(opciones.headers).get("Authorization") === `Bearer ${sesion.token}`;
    if (!autorizado) return Response.json({ error: { mensaje: "Token inválido" } }, { status: 401 });
    if (url === api + "/auth/logout") { activo = false; return new Response(null, { status: 204 }); }
    if (url === api + "/equipos") return Response.json([{ id: 83 }]);
    throw new Error("Ruta inesperada");
  });
  const actual = await iniciarSesion(credenciales);
  assert.deepEqual(await listarEquipos(actual.token), [{ id: 83 }]);
  await cerrarSesion(actual.token);
  await assert.rejects(listarEquipos(actual.token), e => e.status === 401 && e.message === "Token inválido");
});

// Comprueba el funcionamiento de las operaciones de autenticación y sesión.
