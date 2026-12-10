export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

function enteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

function numeroNoNegativo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
}

export function esEquipo(valor: unknown): valor is Equipo {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    return false;
  }

  return (
    "id" in valor && enteroPositivo(valor.id) &&
    "usuarioId" in valor && enteroPositivo(valor.usuarioId) &&
    "nombre" in valor && typeof valor.nombre === "string" &&
    "integrantes" in valor && Array.isArray(valor.integrantes) &&
    Array.from(valor.integrantes).every(enteroPositivo) &&
    "coste" in valor && numeroNoNegativo(valor.coste) &&
    "potencia" in valor && numeroNoNegativo(valor.potencia) &&
    "roles" in valor && Array.isArray(valor.roles) &&
    Array.from(valor.roles).every(rol => typeof rol === "string")
  );
}

export function interpretarEquipo(valor: unknown):
  { ok: true; equipo: Equipo } | { ok: false; error: string } {
  if (esEquipo(valor)) {
    return { ok: true, equipo: valor };
  }
  return { ok: false, error: "Respuesta inválida" };
}

// Valida e interpreta las respuestas de la API relacionadas con los equipos.
