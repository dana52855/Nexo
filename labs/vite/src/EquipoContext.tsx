import { createContext, useContext, useReducer } from "react";
import type { Dispatch, ReactNode } from "react";
import {
  equipoReducer,
  estadoEquipoInicial,
} from "../../../packages/dominio/equipoReducer";
import type { EstadoEquipo, AccionEquipo } from "../../../packages/dominio/equipoReducer";

type ValorEquipoContext = {
  estado: EstadoEquipo;
  dispatch: Dispatch<AccionEquipo>;
};

const EquipoContext = createContext<ValorEquipoContext | null>(null);

export function EquipoProvider({ children }: { children: ReactNode }) {
  const [estado, dispatch] = useReducer(equipoReducer, estadoEquipoInicial);

  return (
    <EquipoContext.Provider value={{ estado, dispatch }}>
      {children}
    </EquipoContext.Provider>
  );
}

export function useEquipo() {
  const contexto = useContext(EquipoContext);
  if (contexto === null) throw new Error("useEquipo requiere EquipoProvider");
  return contexto;
}
