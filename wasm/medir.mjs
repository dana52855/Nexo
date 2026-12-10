import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { medirPotencia } from "../labs/vite/src/potenciaWasm.ts";
const bytes = await readFile(new URL("../labs/vite/public/potencia.wasm", import.meta.url));
const server = createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/wasm", "Cache-Control": "no-store", "Content-Length": bytes.length });
  res.end(bytes);
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
try {
  const equipo = [{ fuerza: 60, inteligencia: 61, velocidad: 61 }, { fuerza: 20, inteligencia: 30, velocidad: 40 }, { fuerza: 17, inteligencia: 19, velocidad: 23 }, { fuerza: 31, inteligencia: 25, velocidad: 43 }];
  const url = `http://127.0.0.1:${server.address().port}/potencia.wasm`;
  console.log("Node", process.version, "bytes", bytes.length);
  for (let i = 0; i < 5; i++) console.log(JSON.stringify(await medirPotencia(url,equipo,100000)));
} finally { server.close(); }

// Compara las mediciones de rendimiento del cálculo de potencia.
