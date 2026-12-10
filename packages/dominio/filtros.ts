export function serializarFiltros(nombre: string, rol: string): string {
  const filtros = new URLSearchParams({ nombre, rol });
  return filtros.toString();
}

// Convierte los filtros de nombre y rol en parámetros de consulta para la URL.
