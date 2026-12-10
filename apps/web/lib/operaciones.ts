const API = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

async function solicitar(
  token: string,
  ruta: string,
  method: string,
  datos?: Record<string, unknown>
) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`
  };
  const opciones: RequestInit = { method, headers, cache: "no-store" };

  if (datos !== undefined) {
    headers["Content-Type"] = "application/json";
    opciones.body = JSON.stringify(datos);
  }

  const respuesta = await fetch(`${API}${ruta}`, opciones);

  if (!respuesta.ok) {
    let mensaje = `Error HTTP ${respuesta.status}`;
    let detalles: unknown;
    try {
      const json = await respuesta.json();
      const detalle = json?.error?.mensaje ?? json?.mensaje ?? json?.message ?? json?.error;
      if (typeof detalle === "string") mensaje = detalle;
      detalles = json?.error?.detalles ?? json?.error?.campos ?? json?.detalles ?? json?.campos;
    } catch {
      // Conserva el mensaje HTTP si no hay JSON.
    }
    throw Object.assign(new Error(mensaje), { status: respuesta.status, detalles });
  }

  if (respuesta.status === 204 || method === "DELETE") return undefined;
  return respuesta.json();
}

export async function listarEquipos(token: string) {
  return solicitar(token, "/equipos", "GET");
}

export async function obtenerEquipo(token: string, id: number) {
  return solicitar(token, `/equipos/${id}`, "GET");
}

export async function crearEquipo(token: string, datos: Record<string, unknown>) {
  return solicitar(token, "/equipos", "POST", datos);
}

export async function reemplazarEquipo(token: string, id: number, datos: Record<string, unknown>) {
  return solicitar(token, `/equipos/${id}`, "PUT", datos);
}

export async function actualizarEquipo(token: string, id: number, cambios: Record<string, unknown>) {
  return solicitar(token, `/equipos/${id}`, "PATCH", cambios);
}

export async function eliminarEquipo(token: string, id: number) {
  return solicitar(token, `/equipos/${id}`, "DELETE");
}

export async function listarAsignaciones(token: string) {
  return solicitar(token, "/asignaciones", "GET");
}

export async function obtenerAsignacion(token: string, id: number) {
  return solicitar(token, `/asignaciones/${id}`, "GET");
}

export async function crearAsignacion(token: string, datos: Record<string, unknown>) {
  return solicitar(token, "/asignaciones", "POST", datos);
}

export async function reemplazarAsignacion(token: string, id: number, datos: Record<string, unknown>) {
  return solicitar(token, `/asignaciones/${id}`, "PUT", datos);
}

export async function actualizarAsignacion(token: string, id: number, cambios: Record<string, unknown>) {
  return solicitar(token, `/asignaciones/${id}`, "PATCH", cambios);
}

export async function eliminarAsignacion(token: string, id: number) {
  return solicitar(token, `/asignaciones/${id}`, "DELETE");
}

// Centraliza las solicitudes de operaciones privadas de equipos y misiones mediante la API.
