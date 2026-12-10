"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useSesion } from "../context/sesion";

export function ProteccionCoordinacion({ children }: { children: ReactNode }) {
  const { sesion } = useSesion();
  if (!sesion) return <p>Debes <Link href="/ingresar">ingresar</Link> para acceder a coordinación.</p>;
  if (sesion.usuario.rol !== "coordinador") return <p role="alert">Acceso denegado: esta sección requiere el rol coordinador.</p>;
  return <>{children}</>;
}

// Restringe la vista de coordinación a usuarios autenticados con el rol de coordinador.
