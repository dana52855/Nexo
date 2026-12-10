export type HeroeMision = { id: number; nombre: string; rol: string };
export type MisionConsultada = {
  nombre: string;
  lugar: { nombre: string };
  heroes: HeroeMision[];
};
export type Asignacion = { id: number; equipoId: number; misionId: number };

function objeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}
function idPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isSafeInteger(valor) && valor > 0;
}
function esHeroe(valor: unknown): valor is HeroeMision {
  return objeto(valor) && idPositivo(valor.id) && typeof valor.nombre === "string" && typeof valor.rol === "string";
}
export function interpretarMision(valor: unknown): MisionConsultada {
  if (!objeto(valor) || typeof valor.nombre !== "string" ||
      !objeto(valor.lugar) || typeof valor.lugar.nombre !== "string" ||
      !Array.isArray(valor.heroes) || !Array.from(valor.heroes).every(esHeroe)) {
    throw new Error("Respuesta de misión inválida.");
  }
  return { nombre: valor.nombre, lugar: { nombre: valor.lugar.nombre }, heroes: valor.heroes };
}

export function interpretarAsignacion(valor: unknown): Asignacion {
  if (!objeto(valor) || !idPositivo(valor.id) || !idPositivo(valor.equipoId) || !idPositivo(valor.misionId)) {
    throw new Error("Respuesta de asignación inválida.");
  }
  return { id: valor.id, equipoId: valor.equipoId, misionId: valor.misionId };
}

export function interpretarAsignaciones(valor: unknown): Asignacion[] {
  if (!Array.isArray(valor)) throw new Error("Lista de asignaciones inválida.");
  return Array.from(valor, interpretarAsignacion);
}

// Valida e interpreta las respuestas de la API relacionadas con misiones y asignaciones.
