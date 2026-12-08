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
  const [comprobando, setComprobando] = useState(false);
  const [errorSesion, setErrorSesion] = useState("");
  const token = sesion?.token;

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
    setErrorSesion("");
    setSesion(nueva);
  }

  useEffect(() => {
    if (!token) {
      setComprobando(false);
      setErrorSesion("");
      return;
    }
    let vigente = true;
    setComprobando(true);
    setErrorSesion("");
    async function comprobar() {
      try {
        const usuario = await obtenerUsuarioActual(token!);
        if (!esUsuario(usuario)) throw new Error("Usuario inválido.");
        if (vigente) setSesion(actual => actual && actual.token === token ? { ...actual, usuario } : actual);
      } catch (error) {
        if (vigente) {
          gestionarErrorPrivado(error, token!);
          setErrorSesion(error instanceof Error ? error.message : "No se pudo verificar la sesión.");
        }
      } finally {
        if (vigente) setComprobando(false);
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
