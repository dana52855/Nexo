import { z } from "zod";
import { esObjeto } from "./estado.ts";
import type { EstadoCarga } from "./estado.ts";
import type { Heroe } from "./tipos.ts";

const arteSchema = z.object({
  retrato: z.string(),
  columna: z.number().int().nonnegative(),
  fila: z.number().int().nonnegative(),
  columnas: z.number().int().positive(),
  filas: z.number().int().positive(),
});

export const heroeSchema = z.object({
  id: z.number().int(),
  nombre: z.string(),
  rol: z.string(),
  coste: z.number().finite(),
  fuerza: z.number().finite(),
  inteligencia: z.number().finite(),
  velocidad: z.number().finite(),
  arte: arteSchema.optional(),
});

const catalogoSchema = z.object({
  heroes: z.array(heroeSchema),
});

export function validarCatalogo(valor: unknown): EstadoCarga<Heroe[]> {
  if (!esObjeto(valor) || Array.isArray(valor)) {
    return { estado: "error", mensaje: "Catálogo inválido: se esperaba un objeto." };
  }

  const resultado = catalogoSchema.safeParse(valor);

  if (!resultado.success) {
    const detalle = resultado.error.issues
      .map(issue => `${issue.path.join(".") || "catálogo"}: ${issue.message}`)
      .join("; ");

    return { estado: "error", mensaje: `Catálogo inválido: ${detalle}` };
  }

  return { estado: "listo", datos: resultado.data.heroes };
}
