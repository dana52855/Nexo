export async function cargarCatalogoServidor(api: string): Promise<unknown> {
  const url = `${api.replace(/\/+$/, "")}/catalogo`;
  const respuesta = await fetch(url, { cache: "no-store" });

  if (!respuesta.ok) {
    throw new Error(`Error HTTP ${respuesta.status}`);
  }

  return respuesta.json();
}
