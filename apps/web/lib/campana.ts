import type { Mision } from "../../../packages/dominio/tipos";

export type MisionCampana = Mision & { descripcion?: string; riesgo?: string };

export function interpretarMisiones(datos: unknown): MisionCampana[] {
  if (typeof datos !== "object" || datos === null || !("misiones" in datos) || !Array.isArray(datos.misiones)) {
    throw new Error("El catálogo no contiene una lista de misiones.");
  }
  const ids = new Set<number>();
  return datos.misiones.map((valor: unknown) => {
    if (typeof valor !== "object" || valor === null) throw new Error("Misión inválida.");
    const m = valor as Record<string, unknown>;
    if (typeof m.id !== "number" || !Number.isSafeInteger(m.id) || m.id <= 0 || ids.has(m.id) ||
        typeof m.nombre !== "string" || !m.nombre.trim() ||
        typeof m.presupuesto !== "number" || !Number.isFinite(m.presupuesto) || m.presupuesto <= 0 ||
        typeof m.objetivo !== "number" || !Number.isFinite(m.objetivo) || m.objetivo <= 0 ||
        !Array.isArray(m.rolesRequeridos) || !m.rolesRequeridos.every((rol: unknown) => typeof rol === "string")) {
      throw new Error("La API devolvió una misión inválida.");
    }
    ids.add(m.id);
    return { id: m.id, nombre: m.nombre, presupuesto: m.presupuesto, objetivo: m.objetivo,
      rolesRequeridos: m.rolesRequeridos.filter((rol): rol is string => typeof rol === "string"),
      descripcion: typeof m.descripcion === "string" ? m.descripcion : undefined,
      riesgo: typeof m.riesgo === "string" ? m.riesgo : undefined };
  });
}
