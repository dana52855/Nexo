export type Credenciales = { usuario: string; clave: string };
export type Usuario = { id: number; usuario: string; rol: "operador" | "coordinador" };
export type Sesion = { token: string; expiraEn: string; usuario: Usuario };

const API = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

async function solicitar(ruta: string, opciones: RequestInit) {
  const respuesta = await fetch(`${API}${ruta}`, opciones);
  if (!respuesta.ok) {
    let mensaje = `Error HTTP ${respuesta.status}`;
    let detalles: unknown;
    try {
      const datos = await respuesta.json();
      const detalle = datos?.error?.mensaje ?? datos?.mensaje ?? datos?.message ?? datos?.error;
      if (typeof detalle === "string") mensaje = detalle;
      detalles = datos?.error?.detalles ?? datos?.error?.campos ?? datos?.detalles ?? datos?.campos;
    } catch {
      // Conserva el mensaje HTTP si no hay JSON.
    }
    throw Object.assign(new Error(mensaje), { status: respuesta.status, detalles });
  }
  if (respuesta.status === 204) return undefined;
  return respuesta.json();
}

export async function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  return solicitar("/auth/registro", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
}

export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  return solicitar("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
}

export async function obtenerUsuarioActual(token: string): Promise<Usuario> {
  return solicitar("/auth/me", {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
}

export async function cerrarSesion(token: string): Promise<void> {
  await solicitar("/auth/logout", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
}

// Gestiona las solicitudes de autenticación y los datos de sesión del usuario mediante la API.
