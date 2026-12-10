import { test } from "node:test";
import assert from "node:assert/strict";
import { crearCacheCatalogo } from "../apps/web/lib/cacheCatalogo.ts";

function diferida() {
  let resolver, rechazar;
  const promesa = new Promise((resolve, reject) => { resolver = resolve; rechazar = reject; });
  return { promesa, resolver, rechazar };
}

test("dos lecturas simultáneas comparten una sola carga y promesa", async () => {
  const d = diferida();
  let cargas = 0;
  const cache = crearCacheCatalogo(() => { cargas++; return d.promesa; });
  const a = cache.obtener(), b = cache.obtener();
  assert.equal(cargas, 1);
  assert.strictEqual(a, b);
  d.resolver([1, 2]);
  assert.strictEqual(await a, await b);
  assert.strictEqual(await cache.obtener(), await a);
  assert.equal(cargas, 1);
});
test("invalidar una respuesta exitosa obliga a consultar otra vez", async () => {
  let cargas = 0;
  const cache = crearCacheCatalogo(async () => ++cargas);
  assert.equal(await cache.obtener(), 1);
  cache.invalidar();
  assert.equal(cargas, 1);
  assert.equal(await cache.obtener(), 2);
  assert.equal(await cache.obtener(), 2);
});
test("fallo compartido no queda en caché y conserva el error", async () => {
  const error = new Error("red");
  let cargas = 0;
  const cache = crearCacheCatalogo(async () => { if (++cargas === 1) throw error; return "nuevo"; });
  await Promise.all([assert.rejects(cache.obtener(), e => e === error), assert.rejects(cache.obtener(), e => e === error)]);
  assert.equal(cargas, 1);
  assert.equal(await cache.obtener(), "nuevo");
  assert.equal(cargas, 2);
});
test("una resolución antigua no pisa el resultado nuevo", async () => {
  const vieja = diferida(), nueva = diferida();
  let cargas = 0;
  const cache = crearCacheCatalogo(() => (++cargas === 1 ? vieja : nueva).promesa);
  const a = cache.obtener();
  cache.invalidar();
  const b = cache.obtener();
  nueva.resolver("nuevo");
  assert.equal(await b, "nuevo");
  vieja.resolver("viejo");
  assert.equal(await a, "viejo");
  assert.equal(await cache.obtener(), "nuevo");
  assert.equal(cargas, 2);
});
test("un rechazo antiguo no elimina una petición nueva pendiente", async () => {
  const vieja = diferida(), nueva = diferida();
  let cargas = 0;
  const cache = crearCacheCatalogo(() => (++cargas === 1 ? vieja : nueva).promesa);
  const a = cache.obtener();
  cache.invalidar();
  const b = cache.obtener();
  vieja.rechazar(new Error("antiguo"));
  await assert.rejects(a, /antiguo/);
  assert.strictEqual(cache.obtener(), b);
  nueva.resolver(42);
  assert.equal(await b, 42);
  assert.equal(cargas, 2);
});
test("invalidar sin lectura posterior no repuebla caché", async () => {
  const vieja = diferida();
  let cargas = 0;
  const cache = crearCacheCatalogo(() => ++cargas === 1 ? vieja.promesa : Promise.resolve(2));
  const a = cache.obtener();
  cache.invalidar(); vieja.resolver(1); await a;
  assert.equal(await cache.obtener(), 2);
});
test("undefined es un resultado válido y dos cachés son independientes", async () => {
  let cargas = 0;
  const a = crearCacheCatalogo(async () => { cargas++; }), b = crearCacheCatalogo(async () => ++cargas);
  assert.equal(await a.obtener(), undefined);
  assert.equal(await a.obtener(), undefined);
  assert.equal(await b.obtener(), 2);
  assert.equal(cargas, 2);
});
test("excepción síncrona también rechaza y permite reintentar", async () => {
  let cargas = 0;
  const cache = crearCacheCatalogo(() => { if (++cargas === 1) throw new Error("fallo"); return Promise.resolve(3); });
  await assert.rejects(cache.obtener(), /fallo/);
  assert.equal(await cache.obtener(), 3);
});

// Comprueba la reutilización, actualización y comportamiento de la caché del catálogo.
