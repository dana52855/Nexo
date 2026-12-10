import type { Heroe } from "./tipos";
import { sumarCreditos } from "./reclutar.ts";

export function puntuarEquipo(equipo: Heroe[]): number {
  const sumaEstadisticas = equipo.reduce(
    (suma, heroe) => suma + heroe.fuerza + heroe.inteligencia + heroe.velocidad,
    0
  );

  return Math.round(sumaEstadisticas / 3);
}

export function resumirEquipo(equipo: Heroe[]) {
  const coste = sumarCreditos(...equipo.map(heroe => heroe.coste));
  const potencia = puntuarEquipo(equipo);
  const roles = [...new Set(equipo.map(heroe => heroe.rol))];

  return { coste, potencia, roles };
}

// Calcula un resumen de los atributos y el coste de los héroes seleccionados.
