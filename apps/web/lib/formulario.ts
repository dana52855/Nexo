import { z } from "zod";

export const equipoSchema = z.object({
  nombre: z.string().trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(60, "El nombre debe tener máximo 60 caracteres"),
  integrantes: z.array(z.number().int().positive())
    .min(2, "Debes seleccionar al menos 2 integrantes")
    .max(4, "Puedes seleccionar máximo 4 integrantes")
    .refine(ids => new Set(ids).size === ids.length, "Los integrantes no pueden estar repetidos")
});

export function leerFormulario(form: FormData) {
  const datos = {
    nombre: form.get("nombre"),
    integrantes: form.getAll("integrantes").map(valor =>
      typeof valor === "string" ? Number(valor) : NaN
    )
  };
  return equipoSchema.safeParse(datos);
}

// Contiene reglas y utilidades para validar los datos de formularios.
