import { z } from "zod";
import { esObjeto } from "./estado.ts";
import type { EstadoCarga } from "./estado.ts";
import type { Heroe } from "./tipos.ts";

const arteSchema = z.object({
  retrato: z.string(),
  cuerpoCompleto: z.string().optional().catch(undefined),
  columna: z.number().int().nonnegative(),
  fila: z.number().int().nonnegative(),
  columnas: z.number().int().positive(),
  filas: z.number().int().positive(),
});

export const heroeSchema = z.object({
  id: z.number().int(),
  nombre: z.string(),
  rol: z.string(),
  poder: z.string().optional().catch(undefined),
  faccion: z.union([z.string(), z.object({ nombre: z.string() })]).optional().catch(undefined),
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

// Define los esquemas y tipos del catálogo de héroes para validar la información recibida.
