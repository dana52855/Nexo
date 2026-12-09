"use client";

import { useState } from "react";
import { useEquipo } from "../context/equipo";
import { FormularioEquipo } from "./FormularioEquipo";
import dynamic from "next/dynamic";

const AsignadorEquipo = dynamic(() => import("./AsignadorEquipo").then(m => m.AsignadorEquipo), {
  ssr: false,
  loading: () => <p role="status">Cargando asignaciones…</p>,
});

export function PanelEquipo({ misionId }: { misionId: number }) {
  const { ids } = useEquipo();
  const [revision, setRevision] = useState(0);
  const [mostrarAsignaciones, setMostrarAsignaciones] = useState(false);
  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">Misión {misionId} · {ids.length} de 4 héroes</p>
      <p>Consulta coste, potencia y puestos en el planificador. La consulta GraphQL de este paso solo solicita nombre, lugar y héroes; la API comprueba las restricciones al asignar.</p>
      <FormularioEquipo onGuardado={() => setRevision(n => n + 1)} />
      <button type="button" aria-expanded={mostrarAsignaciones} aria-controls="panel-asignaciones" onClick={() => setMostrarAsignaciones(actual => !actual)}>{mostrarAsignaciones ? "Ocultar asignaciones" : "Asignar equipo"}</button>
      <div id="panel-asignaciones">
        {mostrarAsignaciones && <AsignadorEquipo misionId={misionId} revisionEquipos={revision} />}
      </div>
    </aside>
  );
}
