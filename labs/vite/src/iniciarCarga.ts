import type { EstadoCarga } from "../../../packages/dominio/estado.ts";

export function iniciarCarga<T>(
  solicitar: (signal: AbortSignal) => Promise<EstadoCarga<T>>,
  publicar: (estado: EstadoCarga<T>) => void,
) {
  const controller = new AbortController();
  let pendiente = true;
  publicar({ estado: "cargando" });

  const terminada = (async () => {
    try {
      const resultado = await solicitar(controller.signal);
      if (!controller.signal.aborted) publicar(resultado);
    } catch (error: unknown) {
      if (!controller.signal.aborted) {
        controller.abort();
        publicar({
          estado: "error",
          mensaje: error instanceof Error ? error.message : "No pudimos cargar los héroes",
        });
      }
    } finally {
      pendiente = false;
    }
  })();

  function cancelar() {
    if (!pendiente || controller.signal.aborted) return;
    controller.abort();
    publicar({ estado: "error", mensaje: "Petición cancelada. Puedes reintentar la carga." });
  }

  function limpiar() {
    controller.abort();
  }

  return { cancelar, limpiar, terminada };
}

// Gestiona el inicio de la consulta del catálogo y sus estados de carga.
