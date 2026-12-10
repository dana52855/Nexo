"use client";

import { useRef, useState } from "react";
import { actualizarCatalogoCompleto } from "../app/catalogo/acciones";
import type { PaginaCatalogo } from "../lib/catalogoPublico";
import { CatalogoCliente } from "./CatalogoCliente";

export function CatalogoPagina({ inicial }: { inicial: PaginaCatalogo }) {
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
      const resultado = await actualizarCatalogoCompleto();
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
      <CatalogoCliente heroes={datos.results} />
      <button type="button" disabled={cargando} onClick={actualizar}>
        {cargando ? "Actualizando…" : error ? "Reintentar actualización" : "Actualizar"}
      </button>
      {mensaje && <p role="status">{mensaje}</p>}
      {error && <p role="alert">{error} Se conservan los datos anteriores.</p>}
    </>
  );
}

// Gestiona los datos del catálogo en el cliente y permite actualizarlos desde el servidor, conservando la información anterior si ocurre un error.
