"use client";

import type { ReactNode } from "react";
import { SesionProveedor } from "../context/sesion";
import { EquipoProveedor } from "../context/equipo";

export function Proveedores({ children }: { children: ReactNode }) {
  return (
    <SesionProveedor>
      <EquipoProveedor>{children}</EquipoProveedor>
    </SesionProveedor>
  );
}

// Agrupa los proveedores de contexto de sesión y equipo para compartir su estado en toda la aplicación.
