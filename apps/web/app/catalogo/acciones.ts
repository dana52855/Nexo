"use server";

import { renovarPaginaPublica, obtenerCatalogoCompleto } from "../../lib/catalogoPublico";

export async function actualizarCatalogo(pagina: number) {
  try {
    return { ok: true as const, datos: await renovarPaginaPublica(pagina) };
  } catch (error) {
    console.error("No se pudo actualizar el catálogo", error);
    return { ok: false as const, error: "No se pudo actualizar el catálogo. Intenta nuevamente." };
  }
}

export async function actualizarCatalogoCompleto() {
  try {
    return { ok: true as const, datos: await obtenerCatalogoCompleto(true) };
  } catch (error) {
    console.error("No se pudo actualizar el catálogo", error);
    return { ok: false as const, error: "No se pudo actualizar el catálogo. Intenta nuevamente." };
  }
}



//Permite actualizar el catálogo desde el servidor, ya sea por página o de forma completa, controlando los errores durante la actualización.
