"use server";

import { renovarPaginaPublica } from "../../lib/catalogoPublico";

export async function actualizarCatalogo(pagina: number) {
  try {
    return { ok: true as const, datos: await renovarPaginaPublica(pagina) };
  } catch (error) {
    console.error("No se pudo actualizar el catálogo", error);
    return { ok: false as const, error: "No se pudo actualizar el catálogo. Intenta nuevamente." };
  }
}
