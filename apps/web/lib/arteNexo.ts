import type { Heroe } from "../../../packages/dominio/tipos";

const BASE = "https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo";
export const imagenesNexo = {
  guardianes: BASE + "/guardianes.png",
  agentes: BASE + "/agentes.png",
  cuerpos: BASE + "/cuerpos-completos.png",
};

type Celda = { src: string; columna: number; fila: number; columnas: number; filas: number; formato: "retrato" | "cuerpo" };

// Coordenadas visuales extraídas de sala-de-mando.html; no son datos de juego.
// La referencia usa seis columnas y tres filas para los cuerpos completos.
const posiciones: Readonly<Record<string, readonly [number, number]>> = {
  Voltaria: [0, 0], "Órbita": [1, 0], Cobalto: [2, 0], Bruma: [3, 0], Prisma: [4, 0], "Raíz": [5, 0],
  Centella: [0, 1], Marea: [1, 1], Vector: [2, 1], Aurora: [3, 1], Obsidiana: [4, 1], Lumen: [5, 1],
  "Cóndor": [0, 2], "Nébula": [1, 2], Pulso: [2, 2], Faro: [3, 2], Eco: [4, 2], Umbral: [5, 2],
};

function retrato(heroe: Pick<Heroe, "nombre" | "arte">): Celda | null {
  const arte = heroe.arte;
  if (!arte) return null;
  const { columna, fila, columnas, filas } = arte;
  if (![columna, fila, columnas, filas].every(Number.isSafeInteger) || columnas < 1 || filas < 1 ||
      columna < 0 || fila < 0 || columna >= columnas || fila >= filas) return null;
  // Solo se usan las coordenadas si corresponden a la lámina de retratos docente.
  try {
    if (new URL(arte.retrato, BASE + "/").href !== imagenesNexo.agentes &&
        new URL(arte.retrato, "https://frontend-ucaldas-yanethm.fly.dev").href !== imagenesNexo.agentes) return null;
  } catch { return null; }
  return { src: imagenesNexo.agentes, columna, fila, columnas, filas, formato: "retrato" };
}

export function resolverArte(heroe: Pick<Heroe, "nombre" | "arte">, formato: "retrato" | "cuerpo" = "retrato"): Celda | null {
  const foto = retrato(heroe);
  const posicion = Object.hasOwn(posiciones, heroe.nombre) ? posiciones[heroe.nombre] : undefined;
  const cuerpo: Celda | null = posicion ? {
    src: imagenesNexo.cuerpos, columna: posicion[0], fila: posicion[1], columnas: 6, filas: 3, formato: "cuerpo",
  } : null;
  return formato === "cuerpo" ? cuerpo ?? foto : foto ?? cuerpo;
}
