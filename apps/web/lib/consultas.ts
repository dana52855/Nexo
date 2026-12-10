const API = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/graphql";

async function solicitarGraphQL(
  query: string,
  variables: Record<string, unknown>,
  token?: string
) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };

  if (token !== undefined) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(API, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
    cache: "no-store"
  });

  if (!respuesta.ok) {
    let mensaje = `Error HTTP ${respuesta.status}`;

    try {
      const json = await respuesta.json();
      mensaje = json?.errors?.[0]?.message ??
        json?.error?.mensaje ?? mensaje;
    } catch {
      // Conserva el mensaje HTTP si no hay JSON.
    }

    throw Object.assign(new Error(mensaje), {
      status: respuesta.status
    });
  }

  const json = await respuesta.json();

  if (Array.isArray(json.errors) && json.errors.length > 0) {
    const error = json.errors[0];
    throw Object.assign(new Error(error.message), { status: error.extensions?.status, code: error.extensions?.code });
  }

  return json.data;
}

export async function consultarMision(id: number, token?: string) {
  const query = `
    query Mision($id: Int!) {
      mision(id: $id) {
        nombre
        lugar {
          nombre
        }
        heroes {
          id
          nombre
          rol
        }
      }
    }
  `;

  const data = await solicitarGraphQL(query, { id }, token);

  return data.mision;
}

export async function asignarEquipo(
  token: string,
  input: { equipoId: number; misionId: number }
) {
  const query = `
    mutation AsignarEquipo($input: AsignarInput!) {
      asignarEquipo(input: $input) {
        id
        equipoId
        misionId
      }
    }
  `;

  const data = await solicitarGraphQL(query, { input }, token);

  return data.asignarEquipo;
}

// Centraliza las consultas y solicitudes a la API relacionadas con los recursos de Nexo.
