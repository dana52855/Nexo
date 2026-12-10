// Admite mensajes por campo cuando la API los suministra como objeto.
// Un formato no reconocido se conserva como error general, sin inventar campos.
export function erroresPorCampo(error: unknown): Record<string, string> {
  if (!(error instanceof Error) || !("detalles" in error)) return {};
  const detalles = error.detalles;
  if (typeof detalles !== "object" || detalles === null || Array.isArray(detalles)) return {};
  const campos: Record<string, string> = Object.create(null);
  for (const [campo, valor] of Object.entries(detalles)) {
    if (typeof valor === "string") campos[campo] = valor;
    else if (Array.isArray(valor) && valor.every(item => typeof item === "string")) {
      campos[campo] = valor.join("; ");
    } else if (valor && typeof valor === "object" && "mensaje" in valor && typeof valor.mensaje === "string") {
      campos[campo] = valor.mensaje;
    }
  }
  return campos;
}

// Adapta los errores recibidos a mensajes que pueden mostrarse en los campos de los formularios.
