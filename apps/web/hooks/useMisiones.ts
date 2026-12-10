"use client";

import { useEffect, useState } from "react";
import { useSesion } from "../context/sesion";
import { esquemaMisiones, type MisionCampana } from "../lib/misionesCatalogo";

type Consulta = { token: string; intento: number; misiones?: MisionCampana[]; error?: string };

export function useMisiones(publicas: MisionCampana[]) {
  const { sesion, gestionarErrorPrivado } = useSesion();
  const token = sesion?.token;
  const [consulta, setConsulta] = useState<Consulta | null>(null);
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    if (!token) return;
    const tokenConsultado = token;
    const controlador = new AbortController();
    async function cargar() {
      try {
        const api = process.env.NEXT_PUBLIC_NEXO_API;
        if (!api) throw new Error("Falta configurar NEXT_PUBLIC_NEXO_API.");
        const respuesta = await fetch(api.replace(new RegExp("/+$"), "") + "/catalogo", {
          headers: { Authorization: `Bearer ${tokenConsultado}` },
          cache: "no-store",
          signal: controlador.signal,
        });
        if (!respuesta.ok) throw Object.assign(new Error(respuesta.status === 403 ? "Acceso denegado" : `Error HTTP ${respuesta.status}`), { status: respuesta.status });
        const { misiones } = esquemaMisiones.parse(await respuesta.json());
        if (!controlador.signal.aborted) setConsulta({ token: tokenConsultado, intento, misiones });
      } catch (error) {
        if (controlador.signal.aborted) return;
        gestionarErrorPrivado(error, tokenConsultado);
        setConsulta({ token: tokenConsultado, intento, error: error instanceof Error ? error.message : "No se pudieron consultar las misiones." });
      }
    }
    void cargar();
    return () => controlador.abort();
  }, [token, intento, gestionarErrorPrivado]);
  const actual = token && consulta?.token === token && consulta.intento === intento ? consulta : null;
  return { misiones: actual?.misiones ?? publicas, cargando: Boolean(token && !actual), error: actual?.error, reintentar: () => setIntento(n => n + 1), autenticado: Boolean(token) };
}

// Consulta las misiones del usuario autenticado y utiliza las públicas cuando no hay datos privados, controlando la carga y los errores.
