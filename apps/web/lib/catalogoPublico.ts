import { crearCacheCatalogo } from "./cacheCatalogo";
import { obtenerHeroes } from "./servicios";
import { interpretarPaginaHeroes } from "./paginaHeroes";

export type PaginaCatalogo = ReturnType<typeof interpretarPaginaHeroes>;
type CachePagina = ReturnType<typeof crearCacheCatalogo<PaginaCatalogo>>;

// Caché exclusiva del catálogo público, por página y por proceso del servidor.
const paginas = new Map<number, CachePagina>();
const MAX_PAGINAS = 32;

function cachePagina(pagina: number): CachePagina {
  if (!Number.isSafeInteger(pagina) || pagina < 1) throw new Error("Página inválida");
  let cache = paginas.get(pagina);
  if (!cache) {
    cache = crearCacheCatalogo(async () => {
      const inicio = performance.now();
      try {
        return interpretarPaginaHeroes(await obtenerHeroes(pagina));
      } finally {
        console.info("[catálogo público] GET página", pagina, (performance.now() - inicio).toFixed(2), "ms");
      }
    });
  }
  paginas.delete(pagina);
  paginas.set(pagina, cache);
  if (paginas.size > MAX_PAGINAS) {
    const primera = paginas.keys().next();
    if (!primera.done) paginas.delete(primera.value);
  }
  return cache;
}

export function obtenerPaginaPublica(pagina: number): Promise<PaginaCatalogo> {
  return cachePagina(pagina).obtener();
}

export function renovarPaginaPublica(pagina: number): Promise<PaginaCatalogo> {
  const cache = cachePagina(pagina);
  cache.invalidar();
  return cache.obtener();
}

export async function obtenerCatalogoCompleto(renovar = false) {
  const resultados: PaginaCatalogo["results"] = [];
  const consultar = renovar ? renovarPaginaPublica : obtenerPaginaPublica;
  let pagina = 1;
  let datos = await consultar(pagina);
  resultados.push(...datos.results);
  while (datos.next !== null) {
    if (pagina >= 100 || resultados.length >= datos.count) throw new Error("Paginación inconsistente.");
    datos = await consultar(++pagina);
    resultados.push(...datos.results);
  }
  return { count: datos.count, next: null, previous: null, results: resultados };
}

// Obtiene, pagina y actualiza los datos públicos del catálogo de héroes.
