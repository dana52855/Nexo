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
    lugarId: z.number().int().positive().optional(),
    lugar: z.union([z.string(), z.object({ nombre: z.string() })]).optional(),
    imagen: z.string().optional(),
    minHeroes: z.number().optional(),
    maxHeroes: z.number().optional(),
    prioritaria: z.boolean().optional(),
  })),
  lugares: z.array(z.object({ id: z.number(), nombre: z.string() })).optional(),
}).transform(({ misiones, lugares }) => ({
  misiones: misiones.map(mision => ({
    ...mision,
    lugar: mision.lugar ?? lugares?.find(lugar => lugar.id === mision.lugarId)?.nombre,
  })),
}));


export type MisionCampana = z.infer<typeof esquemaMisiones>["misiones"][number];

// Define el esquema de validación de las misiones disponibles en el catálogo.
