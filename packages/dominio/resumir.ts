import type { Heroe } from "./tipos";

export function resumirEquipo(equipo: Heroe[]) {
  const coste = equipo.reduce((suma, heroe) => suma + heroe.coste, 0);
  const sumaEstadisticas = equipo.reduce(
    (suma, heroe) => suma + heroe.fuerza + heroe.inteligencia + heroe.velocidad,
    0
  );
  const potencia = Math.round(sumaEstadisticas / 3);
  const roles = [...new Set(equipo.map(heroe => heroe.rol))];

  return { coste, potencia, roles };
}
