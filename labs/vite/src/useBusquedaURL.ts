import { useEffect, useState } from "react";
import { leerBusqueda, escribirBusqueda } from "./busquedaURL";

export function useBusquedaURL() {
  const [texto, setTexto] = useState(() => leerBusqueda(window.location.href));

  useEffect(() => {
    const sincronizar = () => setTexto(leerBusqueda(window.location.href));
    window.addEventListener("popstate", sincronizar);
    return () => window.removeEventListener("popstate", sincronizar);
  }, []);

  function cambiarTexto(valor: string) {
    const destino = escribirBusqueda(window.location.href, valor);
    window.history.replaceState(window.history.state, "", destino);
    setTexto(valor);
  }

  return { texto, cambiarTexto };
}
