import { crearEquipo, listarEquipos, obtenerEquipo, reemplazarEquipo, actualizarEquipo } from "./operaciones.ts";
import { esEquipo, interpretarEquipo, type Equipo } from "./respuestaEquipo.ts";

export type EntradaEquipo = { nombre: string; integrantes: number[] };

export class ErrorFormatoEquipo extends Error {
  constructor(mensaje = "Respuesta inválida") {
    super(mensaje);
    this.name = "ErrorFormatoEquipo";
  }
}

export type FalloEquipo =
  | { tipo: "formato"; mensaje: string }
  | { tipo: "http"; status: number; mensaje: string }
  | { tipo: "red"; mensaje: string }
  | { tipo: "desconocido"; mensaje: string };

export function clasificarFalloEquipo(error: unknown): FalloEquipo {
  if (error instanceof ErrorFormatoEquipo || error instanceof SyntaxError) {
    return { tipo: "formato", mensaje: error.message };
  }
  if (error instanceof Error && "status" in error && typeof error.status === "number") {
    return { tipo: "http", status: error.status, mensaje: error.message };
  }
  if (error instanceof TypeError) return { tipo: "red", mensaje: error.message };
  return { tipo: "desconocido", mensaje: error instanceof Error ? error.message : "No se pudo completar la operación." };
}

function exigirEquipo(valor: unknown): Equipo {
  const resultado = interpretarEquipo(valor);
  if (!resultado.ok) throw new ErrorFormatoEquipo(resultado.error);
  return resultado.equipo;
}

export async function guardarEquipoTipado(token: string, datos: EntradaEquipo): Promise<Equipo> {
  const respuesta: unknown = await crearEquipo(token, datos);
  return exigirEquipo(respuesta);
}

export async function listarEquiposTipados(token: string): Promise<Equipo[]> {
  const respuesta: unknown = await listarEquipos(token);
  if (!Array.isArray(respuesta)) throw new ErrorFormatoEquipo();
  return Array.from(respuesta, exigirEquipo);
}

export async function obtenerEquipoTipado(token: string, id: number): Promise<Equipo> {
  return exigirEquipo(await obtenerEquipo(token, id));
}

export async function reemplazarEquipoTipado(token: string, id: number, datos: EntradaEquipo): Promise<Equipo> {
  return exigirEquipo(await reemplazarEquipo(token, id, datos));
}

export async function actualizarEquipoTipado(token: string, id: number, cambios: Partial<EntradaEquipo>): Promise<Equipo> {
  return exigirEquipo(await actualizarEquipo(token, id, cambios));
}

export { esEquipo };

// Gestiona las consultas y operaciones sobre los equipos guardados y valida las respuestas de la API.
