import { createContext, useContext, useEffect, useReducer, useState } from "react";
import type { Dispatch, ReactNode } from "react";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import type { Accion } from "../../../packages/dominio/equipoReducer";
import { guardarEquipo, leerEquipoGuardado } from "./equipoGuardado";

type ValorEquipoContext = {
  ids: number[];
  dispatch: Dispatch<Accion>;
  guardado: boolean | null;
};

const EquipoContext = createContext<ValorEquipoContext | null>(null);

function restaurarEquipo(): number[] {
  try {
    return leerEquipoGuardado(window.localStorage);
  } catch {
    return [];
  }
}

export function EquipoProvider({ children }: { children: ReactNode }) {
  const [ids, dispatch] = useReducer(equipoReducer, undefined, restaurarEquipo);
  const [resultadoGuardado, setResultadoGuardado] = useState<{ ids: number[]; ok: boolean } | null>(null);
  const guardado = resultadoGuardado?.ids === ids ? resultadoGuardado.ok : null;

  useEffect(() => {
    try {
      guardarEquipo(window.localStorage, ids);
      setResultadoGuardado({ ids, ok: true });
    } catch {
      setResultadoGuardado({ ids, ok: false });
    }
  }, [ids]);

  return (
    <EquipoContext.Provider value={{ ids, dispatch, guardado }}>
      {children}
    </EquipoContext.Provider>
  );
}

export function useEquipo() {
  const contexto = useContext(EquipoContext);
  if (contexto === null) throw new Error("useEquipo requiere EquipoProvider");
  return contexto;
}

// Comparte el estado del equipo y las acciones para modificarlo mediante el contexto de React.
