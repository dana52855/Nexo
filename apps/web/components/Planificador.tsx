"use client";

import type { MisionCampana } from "../lib/misionesCatalogo";
import Link from "next/link";
import { RetratoHeroe } from "./RetratoHeroe";
import type { Heroe } from "../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { useEquipo } from "../context/equipo";
import { CatalogoCliente } from "./CatalogoCliente";
import { ImportarSeleccion } from "./ImportarSeleccion";

export default function Planificador({ heroes, mision }: { heroes: Heroe[]; mision?: MisionCampana }) {
  const { ids, despachar } = useEquipo();
  const equipo = ids.flatMap((id) => {
    const heroe = heroes.find((item) => item.id === id);
    return heroe ? [heroe] : [];
  });
  const resumen = resumirEquipo(equipo);

  return (
    <section aria-labelledby="titulo-planificador">
      <div className="cuartel-nexo">
        <div className="leyenda-cuartel"><h2 id="titulo-planificador">Cuartel de operaciones</h2><span>{ids.length}/4 unidades{mision?.riesgo && " · " + mision.riesgo}</span></div>
        <div className="plazas-nexo">
          {Array.from({ length: 4 }, (_, indice) => {
            const id = ids[indice];
            const heroe = heroes.find((item) => item.id === id);
            return (
              <div className={`plaza-nexo ${id !== undefined ? "plaza-ocupada" : ""}`} key={indice}>
                {id === undefined ? (
                  <a href="#heroes" className="plaza-vacia"><span>+</span><strong>Reclutar unidad</strong><small>Plaza {indice + 1}</small><i className="plataforma-unidad" aria-hidden="true" /></a>
                ) : (
                  <>
                    {heroe && <Link className="arte-unidad" href={`/heroes/${heroe.id}`} aria-label={`Ver expediente de ${heroe.nombre}`}><RetratoHeroe heroe={heroe} cuerpoCompleto /></Link>}
                    <i className="plataforma-unidad" aria-hidden="true" />
                    <strong>{heroe?.nombre ?? `ID ${id} no disponible`}</strong>
                    <small>{heroe?.rol}</small>
                    <button type="button" className="retirar-unidad" aria-label={`Retirar ${heroe?.nombre ?? id}`} onClick={() => despachar({ tipo: "retirar", id })}>×</button>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <p className="resumen-cuartel" role="status">{ids.length ? "Selecciona un héroe para consultar su expediente." : "Tu escuadrón comienza aquí. Recluta héroes en el arsenal inferior."}</p>
        {equipo.length !== ids.length && <p role="alert">Hay IDs no disponibles; los totales son parciales.</p>}
      </div>
      <div id="heroes" className="arsenal-nexo" tabIndex={-1}>
        <p className="kicker">02 / El escuadrón</p><h2>Arsenal de héroes</h2>
        <CatalogoCliente heroes={heroes} ids={ids} presupuestoDisponible={mision ? mision.presupuesto - resumen.coste : undefined} onReclutar={(id) => despachar({ tipo: "añadir", id })} />
        <details className="opciones-seleccion"><summary>Importar selección</summary><ImportarSeleccion disponibles={heroes.map(heroe => heroe.id)} /></details>
      </div>
    </section>
  );
}

// Permite planificar un equipo de héroes y comprobar si cumple los requisitos de la misión.
