"use client";

import type { Heroe } from "../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { useEquipo } from "../context/equipo";
import { CatalogoCliente } from "./CatalogoCliente";
import { ImportarSeleccion } from "./ImportarSeleccion";

export default function Planificador({ heroes }: { heroes: Heroe[] }) {
  const { ids, despachar } = useEquipo();
  const equipo = ids.flatMap((id) => {
    const heroe = heroes.find((item) => item.id === id);
    return heroe ? [heroe] : [];
  });
  const resumen = resumirEquipo(equipo);

  return (
    <section aria-labelledby="titulo-planificador">
      <h2 id="titulo-planificador">Planificador interactivo</h2>
      <p>Forma el equipo y utiliza el panel lateral para guardarlo y asignarlo a la misión.</p>
      <p role="status">{ids.length} de 4 integrantes · {resumen.coste} créditos · Potencia {resumen.potencia}</p>
      {equipo.length !== ids.length && <p role="alert">Hay IDs no disponibles; los totales son parciales.</p>}
      <ul>
        {ids.map((id) => (
          <li key={id}>
            {heroes.find((heroe) => heroe.id === id)?.nombre ?? `ID ${id} no disponible`}
            {" "}<button type="button" onClick={() => despachar({ tipo: "retirar", id })}>Retirar</button>
          </li>
        ))}
      </ul>
      <button type="button" disabled={!ids.length} onClick={() => despachar({ tipo: "vaciar" })}>Vaciar equipo</button>
      <ImportarSeleccion disponibles={heroes.map(heroe => heroe.id)} />
      <CatalogoCliente heroes={heroes} ids={ids} onReclutar={(id) => despachar({ tipo: "añadir", id })} />
    </section>
  );
}
