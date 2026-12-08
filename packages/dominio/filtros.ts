export function serializarFiltros(nombre: string, rol: string): string {
  const filtros = new URLSearchParams({ nombre, rol });
  return filtros.toString();
}
