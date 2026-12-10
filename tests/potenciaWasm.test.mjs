import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { cargarMotorPotencia, mediaJS, puntuarConMedia, medirPotencia } from "../labs/vite/src/potenciaWasm.ts";
const bytes = await readFile(new URL("../labs/vite/public/potencia.wasm", import.meta.url));
const respuesta = () => new Response(bytes, { headers: { "Content-Type": "application/wasm" } });
const equipo = [{ fuerza: 60, inteligencia: 61, velocidad: 61 }, { fuerza: 1, inteligencia: 1, velocidad: 0 }];
test("binario válido exporta media y no redondea", async () => {
  assert.equal(WebAssembly.validate(bytes), true);
  const { instance } = await WebAssembly.instantiate(bytes);
  for (const args of [[60,61,61],[0,0,0],[1.2,3.4,5.6],[-2,1,4]]) assert.equal(instance.exports.media(...args), mediaJS(...args));
});
test("streaming usa el binario y mantiene paridad en equipos", async t => {
  t.mock.method(globalThis, "fetch", async () => respuesta());
  const motor = await cargarMotorPotencia("/potencia.wasm");
  assert.equal(motor.tipo, "wasm");
  for (const datos of [[], equipo, [{ fuerza: 1, inteligencia: 0, velocidad: 0 }, { fuerza: 1, inteligencia: 0, velocidad: 0 }]]) {
    assert.equal(puntuarConMedia(datos,motor.media), puntuarConMedia(datos));
  }
  assert.equal(puntuarConMedia([{ fuerza: 1, inteligencia: 0, velocidad: 0 }, { fuerza: 1, inteligencia: 0, velocidad: 0 }], motor.media),1);
});
for (const [nombre,fetchMock] of [["HTTP 404",async()=>new Response(null,{status:404})],["red",async()=>{throw new TypeError("Sin conexión")}],["MIME incorrecto",async()=>new Response(bytes)],["binario corrupto",async()=>new Response("error",{headers:{"Content-Type":"application/wasm"}})],["sin exportación media",async()=>new Response(Uint8Array.from([0,97,115,109,1,0,0,0]),{headers:{"Content-Type":"application/wasm"}})]]) {
  test("fallback: "+nombre, async t => {
    t.mock.method(globalThis,"fetch",fetchMock);
    const motor = await cargarMotorPotencia("/potencia.wasm");
    assert.equal(motor.tipo,"js");
    assert.equal(puntuarConMedia(equipo,motor.media),puntuarConMedia(equipo));
    assert.ok(motor.motivo);
  });
}
test("medición incluye carga y comprueba paridad", async t => {
  t.mock.method(globalThis,"fetch",async()=>respuesta());
  const resultado = await medirPotencia("/potencia.wasm",equipo,100);
  assert.equal(resultado.tipo,"wasm");
  assert.equal(resultado.paridad,true);
  assert.ok(resultado.totalMs >= resultado.cargaMs);
});

// Comprueba el cálculo de potencia mediante WebAssembly y su alternativa en JavaScript.
