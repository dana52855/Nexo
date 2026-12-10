"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { obtenerUsuarioActual, type Sesion, type Usuario } from "../lib/autenticacion";

export type { Sesion, Usuario } from "../lib/autenticacion";

type ValorSesion = {
  sesion: Sesion | null;
  guardarSesion: (sesion: Sesion) => void;
  limpiarSesion: (token?: string) => void;
  gestionarErrorPrivado: (error: unknown, token: string) => void;
  comprobando: boolean;
  errorSesion: string;
  reintentarSesion: () => void;
};

const SesionContext = createContext<ValorSesion | null>(null);

function esUsuario(valor: unknown): valor is Usuario {
  if (typeof valor !== "object" || valor === null) return false;
  const usuario = valor as Record<string, unknown>;
  return typeof usuario.id === "number" && Number.isSafeInteger(usuario.id) &&
    typeof usuario.usuario === "string" &&
    (usuario.rol === "operador" || usuario.rol === "coordinador");
}

function validarSesion(valor: Sesion) {
  if (!valor || typeof valor.token !== "string" || !valor.token ||
      typeof valor.expiraEn !== "string" || !esUsuario(valor.usuario)) {
    throw new Error("La API devolvió una sesión inválida.");
  }
}

export function SesionProveedor({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [intento, setIntento] = useState(0);
  const [verificacion, setVerificacion] = useState<{ token: string; intento: number; error: string } | null>(null);
  const token = sesion?.token;
  const comprobando = !!token && (verificacion?.token !== token || verificacion?.intento !== intento);
  const errorSesion = token && !comprobando ? verificacion?.error ?? "" : "";

  const limpiarSesion = useCallback((esperado?: string) => {
    setSesion(actual => esperado === undefined || actual?.token === esperado ? null : actual);
  }, []);

  const gestionarErrorPrivado = useCallback((error: unknown, esperado: string) => {
    if (error instanceof Error && "status" in error && error.status === 401) {
      limpiarSesion(esperado);
    }
  }, [limpiarSesion]);

  function guardarSesion(nueva: Sesion) {
    validarSesion(nueva);
    setVerificacion(null);
    setSesion(nueva);
  }

  useEffect(() => {
    if (!token) return;
    const tokenConsultado = token;
    let vigente = true;
    async function comprobar() {
      try {
        const usuario = await obtenerUsuarioActual(tokenConsultado);
        if (!esUsuario(usuario)) throw new Error("Usuario inválido.");
        if (vigente) {
          setSesion(actual => actual && actual.token === tokenConsultado ? { ...actual, usuario } : actual);
          setVerificacion({ token: tokenConsultado, intento, error: "" });
        }
      } catch (error) {
        if (vigente) {
          gestionarErrorPrivado(error, tokenConsultado);
          setVerificacion({ token: tokenConsultado, intento, error: error instanceof Error ? error.message : "No se pudo verificar la sesión." });
        }
      }
    }
    void comprobar();
    return () => { vigente = false; };
  }, [token, intento, gestionarErrorPrivado]);

  return (
    <SesionContext.Provider value={{
      sesion, guardarSesion, limpiarSesion, gestionarErrorPrivado, comprobando, errorSesion,
      reintentarSesion: () => setIntento(actual => actual + 1),
    }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion se usa dentro de <SesionProveedor>.");
  return valor;
}

// Administra el estado global de la sesión, su verificación y los errores de autenticación.
