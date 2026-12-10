export async function cargarCatalogoServidor(api: string): Promise<unknown> {
  const url = `${api.replace(/\/+$/, "")}/catalogo`;
  const respuesta = await fetch(url, { cache: "no-store" });

  if (!respuesta.ok) {
    throw Object.assign(
      new Error(`Error HTTP ${respuesta.status}`),
      { status: respuesta.status }
    );
  }

  return respuesta.json();
}

// Centraliza la carga del catálogo desde el servidor.
