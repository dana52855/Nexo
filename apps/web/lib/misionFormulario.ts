import { z } from "zod";

export const misionSchema = z.object({
  nombre: z.string().trim().min(1, "Introduce el nombre."),
  lugar: z.string().trim().min(1, "Introduce el lugar."),
  presupuesto: z.number().int().min(1, "Mínimo 1 crédito.").max(1000, "Máximo 1000 créditos."),
  objetivo: z.number().int().min(1, "Mínimo 1.").max(400, "Máximo 400."),
  rolesRequeridos: z.array(z.string().trim().min(1)).refine(
    roles => new Set(roles).size === roles.length, "Los roles no pueden repetirse.",
  ),
});

export type DatosMision = z.infer<typeof misionSchema>;

export async function publicarMision(token: string, datos: DatosMision): Promise<unknown> {
  const validacion = misionSchema.safeParse(datos);
  if (!validacion.success) throw validacion.error;
  const respuesta = await fetch("https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/misiones", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(validacion.data),
  });
  if (!respuesta.ok) {
    let mensaje = `Error HTTP ${respuesta.status}`;
    let detalles: unknown;
    try {
      const json = await respuesta.json();
      const texto = json?.error?.mensaje ?? json?.mensaje;
      if (typeof texto === "string") mensaje = texto;
      detalles = json?.error?.detalles ?? json?.error?.campos ?? json?.detalles ?? json?.campos;
    } catch { /* conserva el estado HTTP */ }
    throw Object.assign(new Error(mensaje), { status: respuesta.status, detalles });
  }
  return respuesta.status === 204 ? undefined : respuesta.json();
}

// Define las reglas de validación y preparación de los datos del formulario de misiones.
