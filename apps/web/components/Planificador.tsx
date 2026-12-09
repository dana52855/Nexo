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
      <div className="cuartel-nexo">
        <div className="leyenda-cuartel"><h2 id="titulo-planificador">Cuartel de operaciones</h2><span>{ids.length}/4 unidades</span></div>
        <div className="plazas-nexo">
          {Array.from({ length: 4 }, (_, indice) => {
            const id = ids[indice];
            const heroe = heroes.find((item) => item.id === id);
            const arte = heroe?.arte;
            const valido = arte && arte.columnas > 0 && arte.filas > 0 &&
              arte.columna >= 0 && arte.fila >= 0 && arte.columna < arte.columnas && arte.fila < arte.filas;
            return (
              <div className="plaza-nexo" key={indice}>
                {id === undefined ? (
                  <a href="#heroes" className="plaza-vacia"><span>+</span><strong>Reclutar unidad</strong><small>Plaza {indice + 1}</small></a>
                ) : (
                  <>
                    {valido && arte && <div className="arte-unidad" aria-hidden="true" style={{
                      backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
                      backgroundPosition: `${arte.columnas === 1 ? 0 : arte.columna * 100 / (arte.columnas - 1)}% ${arte.filas === 1 ? 0 : arte.fila * 100 / (arte.filas - 1)}%`,
                    }} />}
                    <strong>{heroe?.nombre ?? `ID ${id} no disponible`}</strong>
                    <small>{heroe?.rol}</small>
                    <button type="button" onClick={() => despachar({ tipo: "retirar", id })}>Retirar</button>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <p role="status">{ids.length} de 4 integrantes · {resumen.coste} créditos · Potencia {resumen.potencia}</p>
        {equipo.length !== ids.length && <p role="alert">Hay IDs no disponibles; los totales son parciales.</p>}
        <button type="button" disabled={!ids.length} onClick={() => despachar({ tipo: "vaciar" })}>Vaciar equipo</button>
      </div>
      <div id="heroes" className="arsenal-nexo" tabIndex={-1}>
        <p className="kicker">02 / El escuadrón</p><h2>Arsenal de héroes</h2>
        <CatalogoCliente heroes={heroes} ids={ids} onReclutar={(id) => despachar({ tipo: "añadir", id })} />
        <ImportarSeleccion disponibles={heroes.map(heroe => heroe.id)} />
      </div>
    </section>
  );
}
