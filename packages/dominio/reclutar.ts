import type { Heroe } from "./tipos";

export const MAX_HEROES = 4;

export function reclutar(equipo: Heroe[], heroe: Heroe): Heroe[] {
  if (equipo.length >= MAX_HEROES || equipo.some(miembro => miembro.id === heroe.id)) {
    return equipo;
  }

  return [...equipo, heroe];
}

export function sumarCreditos(...costes: number[]): number {
  return costes.reduce((suma, coste) => suma + coste, 0);
}

// Aplica las reglas de reclutamiento al añadir héroes a un equipo.
