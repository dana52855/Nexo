export type EntradaEquipo = { nombre: string; integrantes: number[] };

const API = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

async function solicitar(ruta: string, opciones: RequestInit): Promise<unknown> {
  const respuesta = await fetch(`${API}${ruta}`, opciones);

  if (!respuesta.ok) {
    let mensaje = `Error HTTP ${respuesta.status}`;
    try {
      const datos = await respuesta.json();
      const detalle = datos?.error?.mensaje ?? datos?.mensaje ?? datos?.message ?? datos?.error;
      if (typeof detalle === "string") mensaje = detalle;
    } catch {
      // Si no hay JSON de error, se conserva el mensaje HTTP.
    }
    throw Object.assign(new Error(mensaje), { status: respuesta.status });
  }

  return respuesta.json();
}

export async function obtenerHeroes(pagina: number) {
  return solicitar(`/heroes?pagina=${pagina}`, { method: "GET", cache: "no-store" });
}

export async function obtenerHeroe(id: number) {
  return solicitar(`/heroes/${id}`, { method: "GET", cache: "no-store" });
}

export async function crearEquipo(token: string, datos: EntradaEquipo) {
  return solicitar("/equipos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });
}

// Centraliza el acceso a los servicios HTTP de Nexo y el manejo de sus respuestas.
