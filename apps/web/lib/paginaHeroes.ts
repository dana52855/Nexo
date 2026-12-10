import { interpretarHeroes } from "./heroesCatalogo";

export function interpretarPaginaHeroes(datos: unknown) {
  if (typeof datos !== "object" || datos === null) throw new Error("Página de héroes inválida");
  const pagina = datos as Record<string, unknown>;
  const { count, next, previous, results } = pagina;
  if (typeof count !== "number" || !Number.isSafeInteger(count) || count < 0 ||
      (next !== null && typeof next !== "string") ||
      (previous !== null && typeof previous !== "string") ||
      !Array.isArray(results)) {
    throw new Error("Página de héroes inválida");
  }
  return { count, next, previous, results: interpretarHeroes({ heroes: results }) };
}

// Define y valida la estructura de las páginas de héroes del catálogo.
