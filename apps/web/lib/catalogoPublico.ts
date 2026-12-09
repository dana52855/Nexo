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
