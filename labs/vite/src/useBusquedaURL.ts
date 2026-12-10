import { useEffect, useState } from "react";
import { leerFiltros, escribirFiltros } from "./filtrosURL";
import type { Filtros } from "./filtrosURL";

export function useBusquedaURL() {
  const [filtros, setFiltros] = useState(() => leerFiltros(window.location.href));

  useEffect(() => {
    const sincronizar = () => setFiltros(leerFiltros(window.location.href));
    window.addEventListener("popstate", sincronizar);
    return () => window.removeEventListener("popstate", sincronizar);
  }, []);

  function cambiarFiltros(valor: Filtros) {
    const destino = escribirFiltros(window.location.href, valor);
    window.history.replaceState(window.history.state, "", destino);
    setFiltros(valor);
  }

  return { filtros, cambiarFiltros };
}

// Sincroniza la búsqueda del catálogo con la URL mediante un hook de React.
