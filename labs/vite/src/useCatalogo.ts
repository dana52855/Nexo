import { useEffect, useRef, useState } from "react";
import { cargarJSON } from "../../../packages/dominio/cargar";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import type { Heroe } from "../../../packages/dominio/tipos";
import { iniciarCarga } from "./iniciarCarga";

export function useCatalogo(url: string) {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const cancelarActual = useRef<(() => void) | null>(null);

  useEffect(() => {
    const operacion = iniciarCarga<Heroe[]>(async signal => {
      const usarFixture = import.meta.env.DEV &&
        new URLSearchParams(window.location.search).get("fixture") === "catalogo-invalido";
      const datosPendientes: Promise<unknown> = usarFixture
        ? import("./fixtures/catalogo-invalido").then(modulo => modulo.catalogoInvalido)
        : cargarJSON<unknown>(url, signal);

      const [datos, { validarCatalogo }] = await Promise.all([
        datosPendientes,
        import("../../../packages/dominio/catalogo"),
      ]);

      return validarCatalogo(datos);
    }, setCarga);

    cancelarActual.current = operacion.cancelar;

    return () => {
      operacion.limpiar();
      if (cancelarActual.current === operacion.cancelar) cancelarActual.current = null;
    };
  }, [url, intento]);

  const heroes = carga.estado === "listo" ? carga.datos : [];
  const error = carga.estado === "error" ? carga.mensaje : "";
  const cargando = carga.estado === "cargando";

  function reintentar() {
    setIntento(actual => actual + 1);
  }

  function cancelarCarga() {
    cancelarActual.current?.();
  }

  return { heroes, error, cargando, carga, reintentar, cancelarCarga };
}

// Gestiona la consulta y el estado del catálogo mediante un hook de React.
