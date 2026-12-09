"use client";

import type { Heroe } from "../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { useEquipo } from "../context/equipo";
import type { MisionCampana } from "../lib/campana";
import { CatalogoCliente } from "./CatalogoCliente";
import { ImportarSeleccion } from "./ImportarSeleccion";
import { RetratoHeroe } from "./RetratoHeroe";
import { PanelEquipo } from "./PanelEquipo";
import styles from "./Planificador.module.css";

export default function Planificador({ heroes, misionId, mision }: { heroes: Heroe[]; misionId: number; mision?: MisionCampana }) {
  const { ids, despachar } = useEquipo();
  const equipo = ids.flatMap(id => {
    const heroe = heroes.find(item => item.id === id);
    return heroe ? [heroe] : [];
  });
  const resumen = resumirEquipo(equipo);
  const completo = equipo.length === ids.length;

  return (
    <>
      <section className={styles.cuartel} aria-label="Formación del escuadrón">
        <div className={styles.leyenda}><span>CUARTEL DE OPERACIONES</span><span>{ids.length}/4 unidades {mision?.riesgo ? `· ${mision.riesgo}` : ""}</span></div>
        <div className={styles.unidades}>
          {Array.from({ length: 4 }, (_, i) => {
            const id = ids[i];
            const heroe = heroes.find(item => item.id === id);
            return <div key={i} className={styles.puesto}>
              {id === undefined ? <a href="#heroes" className={styles.vacio}><span aria-hidden="true">+</span><strong>Reclutar unidad</strong><small>Plaza {i + 1}</small></a> :
                <div className={styles.ocupado}>{heroe && <RetratoHeroe heroe={heroe} />}<strong>{heroe?.nombre ?? `ID ${id} no disponible`}</strong><small>{heroe?.rol}</small><button type="button" onClick={() => despachar({ tipo: "retirar", id })}>Retirar</button></div>}
            </div>;
          })}
        </div>
        <p className={styles.instruccion}>Tu escuadrón comienza aquí. Recluta héroes en el arsenal inferior.</p>
      </section>
      <div className={styles.operaciones}>
        <section id="heroes" className={styles.arsenal} aria-labelledby="titulo-planificador">
          <p className="kicker">02 / EL ESCUADRÓN</p>
          <h2 id="titulo-planificador">Arsenal de héroes</h2>
          <p role="status">{ids.length} de 4 integrantes · {resumen.coste} créditos · Potencia {resumen.potencia}</p>
          {!completo && <p role="alert">Hay IDs no disponibles; los totales son parciales.</p>}
          <CatalogoCliente heroes={heroes} ids={ids} presupuestoDisponible={mision && completo ? mision.presupuesto - resumen.coste : undefined}
            onReclutar={id => despachar({ tipo: "añadir", id })} />
          <details className="superficie"><summary>Importar selección de héroes (JSON)</summary><ImportarSeleccion disponibles={heroes.map(heroe => heroe.id)} /></details>
        </section>
        <PanelEquipo misionId={misionId} mision={mision} equipo={equipo} />
      </div>
    </>
  );
}
