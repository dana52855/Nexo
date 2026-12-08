import type { Heroe } from "./tipos";
import { reclutar } from "./reclutar.ts";

export type EstadoEquipo = {
  equipo: Heroe[];
  ultimoId: number | null;
};

export type AccionEquipo =
  | { tipo: "reclutar"; heroe: Heroe }
  | { tipo: "retirar"; id: number };

export const estadoEquipoInicial: EstadoEquipo = { equipo: [], ultimoId: null };

export function equipoReducer(estado: EstadoEquipo, accion: AccionEquipo): EstadoEquipo {
  switch (accion.tipo) {
    case "reclutar": {
      const equipo = reclutar(estado.equipo, accion.heroe);
      return equipo === estado.equipo ? estado : { equipo, ultimoId: accion.heroe.id };
    }
    case "retirar": {
      if (!estado.equipo.some(heroe => heroe.id === accion.id)) return estado;
      return {
        equipo: estado.equipo.filter(heroe => heroe.id !== accion.id),
        ultimoId: estado.ultimoId === accion.id ? null : estado.ultimoId,
      };
    }
    default:
      return estado;
  }
}
