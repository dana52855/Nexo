"use client";

import { useRef, useState } from "react";
import { actualizarCatalogo } from "../app/catalogo/acciones";
import type { PaginaCatalogo } from "../lib/catalogoPublico";
import { CatalogoCliente } from "./CatalogoCliente";
import { PaginacionCatalogo } from "./PaginacionCatalogo";

export function CatalogoPagina({ pagina, inicial }: { pagina: number; inicial: PaginaCatalogo }) {
  const [renovada, setRenovada] = useState<PaginaCatalogo | null>(null);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const bloqueo = useRef(false);
  const datos = renovada ?? inicial;

  async function actualizar() {
    if (bloqueo.current) return;
    bloqueo.current = true;
    setCargando(true);
    setError("");
    setMensaje("");
    try {
      const resultado = await actualizarCatalogo(pagina);
      if (!resultado.ok) throw new Error(resultado.error);
      setRenovada(resultado.datos);
      setMensaje("Catálogo actualizado.");
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : "No se pudo actualizar.");
    } finally {
      bloqueo.current = false;
      setCargando(false);
    }
  }

  return (
    <>
      <button type="button" disabled={cargando} onClick={actualizar}>
        {cargando ? "Actualizando…" : error ? "Reintentar actualización" : "Actualizar"}
      </button>
      {mensaje && <p role="status">{mensaje}</p>}
      {error && <p role="alert">{error} Se conservan los datos anteriores.</p>}
      <p role="status">Página {pagina} · {datos.count} héroes en total</p>
      <p>Los filtros se aplican a los héroes de la página actual.</p>
      <CatalogoCliente heroes={datos.results} />
      <PaginacionCatalogo pagina={pagina} anterior={datos.previous !== null} siguiente={datos.next !== null} />
    </>
  );
}
