import { equipoReducer } from "../../../packages/dominio/equipoReducer.ts";
import type { Heroe } from "../../../packages/dominio/tipos.ts";

export const CLAVE_EQUIPO = "nexo.equipo.ids.v1";

export function leerEquipoGuardado(storage: Pick<Storage, "getItem">): number[] {
  const texto = storage.getItem(CLAVE_EQUIPO);
  if (texto === null) return [];
  try {
    const datos: unknown = JSON.parse(texto);
    if (!Array.isArray(datos)) return [];
    return datos.reduce<number[]>((ids, id: unknown) =>
      typeof id === "number" && Number.isSafeInteger(id)
        ? equipoReducer(ids, { tipo: "añadir", id })
        : ids, []);
  } catch {
    return [];
  }
}

export function guardarEquipo(storage: Pick<Storage, "setItem">, ids: number[]) {
  storage.setItem(CLAVE_EQUIPO, JSON.stringify(ids));
}

export function resolverEquipo(ids: number[], heroes: Heroe[]) {
  const porId = new Map(heroes.map(heroe => [heroe.id, heroe]));
  const equipo: Heroe[] = [];
  const faltantes: number[] = [];
  for (const id of ids) {
    const heroe = porId.get(id);
    if (heroe) equipo.push(heroe);
    else faltantes.push(id);
  }
  return { equipo, faltantes };
}

// Contiene las utilidades para guardar y recuperar la selección del equipo.
