import { normalizarIds } from "../../../packages/dominio/normalizarIds.ts";

export type SeleccionImportada =
  | { ok: true; ids: number[]; descartados: number }
  | { ok: false; error: string };

export function prepararSeleccion(texto: string, disponibles: readonly number[]): SeleccionImportada {
  let valor: unknown;
  try {
    valor = JSON.parse(texto);
  } catch {
    return { ok: false, error: "El JSON no es válido." };
  }
  if (!Array.isArray(valor)) return { ok: false, error: "Importa un array de IDs." };
  const ids = normalizarIds(valor);
  if (!ids.length) return { ok: false, error: "No hay IDs positivos válidos para importar." };
  if (ids.length > 4) return { ok: false, error: "La selección supera los cuatro integrantes." };
  const catalogo = new Set(disponibles);
  const faltantes = ids.filter(id => !catalogo.has(id));
  if (faltantes.length) return { ok: false, error: `IDs no disponibles: ${faltantes.join(", ")}.` };
  return { ok: true, ids, descartados: valor.length - ids.length };
}

// Valida los datos de una selección de héroes importada antes de incorporarla al equipo.
