import { createServer } from "node:http";
import { crearCacheCatalogo } from "../apps/web/lib/cacheCatalogo.ts";

let peticiones = 0;
const servidor = createServer((_req, res) => {
  peticiones++;
  setTimeout(() => {
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end(JSON.stringify({ count: 1, next: null, previous: null, results: [{ id: 1 }] }));
  }, 60);
});
await new Promise(resolve => servidor.listen(0, "127.0.0.1", resolve));
const url = `http://127.0.0.1:${servidor.address().port}/heroes?pagina=1`;
async function cargar() {
  const respuesta = await fetch(url, { cache: "no-store" });
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
  return respuesta.json();
}
async function medir(conCache) {
  const cache = crearCacheCatalogo(cargar);
  const obtener = conCache ? cache.obtener : cargar;
  peticiones = 0;
  const inicio = performance.now();
  await Promise.all([obtener(), obtener()]);
  await obtener();
  return { peticiones, ms: Number((performance.now() - inicio).toFixed(2)) };
}
try {
  await cargar(); // calentamiento, excluido
  for (let ronda = 1; ronda <= 3; ronda++) {
    let antes, despues;
    if (ronda % 2) { antes = await medir(false); despues = await medir(true); }
    else { despues = await medir(true); antes = await medir(false); }
    console.log(JSON.stringify({ ronda, antes, despues }));
  }
} finally { await new Promise(resolve => servidor.close(resolve)); }

// Mide el comportamiento de la caché del catálogo.
