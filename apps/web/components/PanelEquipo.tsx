"use client";

import { useEquipo } from "../context/equipo";
import { Pendiente } from "./Pendiente";
import { FormularioEquipo } from "./FormularioEquipo";

type Props = {
  misionId: number;
};

// Panel lateral de la formación: el equipo actual, sus cifras y el botón para guardar.
export function PanelEquipo({ misionId }: Props) {
  const { ids } = useEquipo();
  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">Misión {misionId} · {ids.length} de 4 héroes</p>
      <Pendiente pasos={[10, 6]} titulo="Puestos del escuadrón">
        Muestra los cuatro puestos con los héroes de ids y un botón para retirar cada uno.
        El reducer del paso 10 impide repetidos y un quinto integrante.
      </Pendiente>
      <Pendiente pasos={[5, 22]} titulo="Presupuesto, potencia y requisitos">
        Calcula coste, potencia y roles con resumirEquipo (paso 5) y compáralos con la misión.
        El formulario ya valida nombre e integrantes; los requisitos de la misión se cargarán en el paso 22.
      </Pendiente>
      <FormularioEquipo />
      <Pendiente pasos={[18, 21, 22]} titulo="Asignación y persistencia">
        Valida la respuesta y conecta la asignación de equipos a misiones en los siguientes pasos.
      </Pendiente>
    </aside>
  );
}
