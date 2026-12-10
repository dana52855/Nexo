import { cargarCatalogoServidor } from "./catalogoServidor";
import { validarCatalogo } from "../../../packages/dominio/catalogo";

export function apiCatalogo(): string {
  const api = process.env.NEXT_PUBLIC_NEXO_API;
  if (!api) throw new Error("Falta configurar NEXT_PUBLIC_NEXO_API en .env.local");
  return api;
}

export function interpretarHeroes(datos: unknown) {
  const resultado = validarCatalogo(datos);
  if (resultado.estado !== "listo") throw new Error(
    resultado.estado === "error" ? resultado.mensaje : "Catálogo no disponible",
  );
  const ids = resultado.datos.map((heroe) => heroe.id);
  if (ids.some((id) => !Number.isSafeInteger(id) || id <= 0) || new Set(ids).size !== ids.length) {
    throw new Error("El catálogo contiene identificadores inválidos o repetidos");
  }
  return resultado.datos;
}

export async function obtenerCatalogoValidado() {
  return interpretarHeroes(await cargarCatalogoServidor(apiCatalogo()));
}

// Obtiene e interpreta los datos de los héroes del catálogo, validando su estructura.
