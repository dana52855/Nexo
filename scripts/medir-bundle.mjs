import { readdir, readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("../apps/web/.next/static", import.meta.url));
async function recorrer(dir) {
  const entradas = await readdir(dir, { withFileTypes: true });
  const archivos = [];
  for (const entrada of entradas) {
    const archivo = path.join(dir, entrada.name);
    if (entrada.isDirectory()) archivos.push(...await recorrer(archivo));
    else if (entrada.name.endsWith(".js")) {
      const bytes = await readFile(archivo);
      archivos.push({ archivo: path.relative(raiz, archivo), bytes: bytes.length, gzip: gzipSync(bytes).length });
    }
  }
  return archivos;
}
const archivos = await recorrer(raiz);
archivos.sort((a, b) => b.bytes - a.bytes);
console.log(JSON.stringify({
  cantidad: archivos.length,
  bytes: archivos.reduce((n, a) => n + a.bytes, 0),
  gzip: archivos.reduce((n, a) => n + a.gzip, 0),
  mayores: archivos.slice(0, 10)
}, null, 2));
// Inventario de todo el JS estático; no equivale a los bytes de una sola ruta.
