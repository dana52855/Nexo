import { z } from "zod";

export const esquemaMisiones = z.object({
  misiones: z.array(z.object({
    id: z.number().int().positive(),
    nombre: z.string(),
    presupuesto: z.number(),
    objetivo: z.number(),
    rolesRequeridos: z.array(z.string()),
    descripcion: z.string().optional(),
    riesgo: z.string().optional(),
    lugar: z.union([z.string(), z.object({ nombre: z.string() })]).optional(),
    imagen: z.string().optional(),
    minHeroes: z.number().optional(),
    maxHeroes: z.number().optional(),
    prioritaria: z.boolean().optional(),
  })),
});


export type MisionCampana = z.infer<typeof esquemaMisiones>["misiones"][number];
