export function etiquetaMision(mision?: { nombre?: string | null; presupuesto?: number | null }) {
  const { nombre, presupuesto } = mision ?? {};

  return {
    nombre: nombre ?? "Sin misión",
    presupuesto: presupuesto ?? 100,
  };
}

// Devuelve el nombre y presupuesto de una misión, utilizando valores predeterminados cuando no están disponibles.
