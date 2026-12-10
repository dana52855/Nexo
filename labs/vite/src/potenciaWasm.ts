export type Estadisticas = { fuerza: number; inteligencia: number; velocidad: number };
export type Media = (fuerza: number, inteligencia: number, velocidad: number) => number;
export type MotorPotencia = { tipo: "wasm" | "js"; media: Media; motivo?: string };

export const mediaJS: Media = (fuerza, inteligencia, velocidad) =>
  (fuerza + inteligencia + velocidad) / 3;

export function puntuarConMedia(equipo: Estadisticas[], media: Media = mediaJS): number {
  return Math.round(equipo.reduce((total, heroe) =>
    total + media(heroe.fuerza, heroe.inteligencia, heroe.velocidad), 0));
}

export async function cargarMotorPotencia(url: string): Promise<MotorPotencia> {
  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
    const { instance } = await WebAssembly.instantiateStreaming(respuesta);
    const media = instance.exports.media;
    if (typeof media !== "function") throw new Error("El módulo no exporta media");
    return { tipo: "wasm", media: (f, i, v) => media(f, i, v) };
  } catch (error) {
    return { tipo: "js", media: mediaJS, motivo: error instanceof Error ? error.message : "WASM no disponible" };
  }
}

export async function medirPotencia(url: string, equipo: Estadisticas[], repeticiones = 10000) {
  const inicio = performance.now();
  const motor = await cargarMotorPotencia(url);
  const cargaMs = performance.now() - inicio;
  const medir = (media: Media) => {
    const antes = performance.now();
    let control = 0;
    for (let i = 0; i < repeticiones; i++) control += puntuarConMedia(equipo, media);
    return { ms: performance.now() - antes, control };
  };
  const js = medir(mediaJS);
  const alternativo = medir(motor.media);
  return { tipo: motor.tipo, motivo: motor.motivo, repeticiones, cargaMs, jsMs: js.ms,
    calculoMs: alternativo.ms, totalMs: cargaMs + alternativo.ms, paridad: js.control === alternativo.control };
}

// Integra el módulo WebAssembly para calcular la potencia del equipo con una alternativa en JavaScript.
