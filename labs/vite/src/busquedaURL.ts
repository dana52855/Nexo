export function leerBusqueda(url: string): string {
  return new URL(url).searchParams.get("q") ?? "";
}

export function escribirBusqueda(url: string, texto: string): string {
  const destino = new URL(url);
  if (texto === "") destino.searchParams.delete("q");
  else destino.searchParams.set("q", texto);
  return destino.href;
}

// Gestiona la conversión de la búsqueda del catálogo a parámetros de la URL.
