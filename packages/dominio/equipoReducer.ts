import { MAX_HEROES } from "./reclutar.ts";

export type Accion =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "vaciar" };

export function equipoReducer(estado: number[], accion: Accion): number[] {
  switch (accion.tipo) {
    case "añadir":
      if (estado.length >= MAX_HEROES || estado.includes(accion.id)) return estado;
      return [...estado, accion.id];
    case "retirar":
      return estado.filter(id => id !== accion.id);
    case "vaciar":
      return [];
    default:
      return estado;
  }
}
