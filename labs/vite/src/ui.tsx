import { useEffect, useId, useRef } from "react";
import type { FormHTMLAttributes, ReactNode } from "react";

export function Aviso({ tipo = "estado", children }: { tipo?: "estado" | "error"; children: ReactNode }) {
  return <p className={`aviso aviso-${tipo}`} role={tipo === "error" ? "alert" : "status"}>{children}</p>;
}

export function Formulario({ children, ...props }: FormHTMLAttributes<HTMLFormElement>) {
  return <form {...props}>{children}</form>;
}

export function Dialogo({ abierto, titulo, onCerrar, children }: {
  abierto: boolean;
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const tituloId = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) {
      dialogo.showModal();
      cerrarRef.current?.focus();
    } else if (!abierto && dialogo.open) {
      dialogo.close();
    }
  }, [abierto]);

  return (
    <dialog ref={ref} className="dialogo" aria-labelledby={tituloId} onCancel={evento => {
      evento.preventDefault();
      onCerrar();
    }}>
      <h2 id={tituloId}>{titulo}</h2>
      <button className="boton-primario" ref={cerrarRef} type="button" onClick={onCerrar}>Cerrar</button>
      {children}
    </dialog>
  );
}

// Proporciona componentes reutilizables para la interfaz del laboratorio.
