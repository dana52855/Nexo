"use client";

import { useState } from "react";
import { useEquipo } from "../context/equipo";
import { FormularioEquipo } from "./FormularioEquipo";
import { AsignadorEquipo } from "./AsignadorEquipo";

export function PanelEquipo({ misionId }: { misionId: number }) {
  const { ids } = useEquipo();
  const [revision, setRevision] = useState(0);
  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">Misión {misionId} · {ids.length} de 4 héroes</p>
      <p>Consulta coste, potencia y puestos en el planificador. La consulta GraphQL de este paso solo solicita nombre, lugar y héroes; la API comprueba las restricciones al asignar.</p>
      <FormularioEquipo onGuardado={() => setRevision(n => n + 1)} />
      <AsignadorEquipo misionId={misionId} revisionEquipos={revision} />
    </aside>
  );
}
