"use client";

import { useState } from "react";
import { useEquipo } from "../context/equipo";
import { FormularioEquipo } from "./FormularioEquipo";
import { RetratoHeroe } from "./RetratoHeroe";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { MisionCampana } from "../lib/campana";
import dynamic from "next/dynamic";
import styles from "./PanelEquipo.module.css";
import { proponerEquipo } from "../lib/proponerEquipo";

const AsignadorEquipo = dynamic(() => import("./AsignadorEquipo").then(m => m.AsignadorEquipo), {
  ssr: false,
  loading: () => <p role="status">Cargando asignaciones…</p>,
});

export function PanelEquipo({ misionId, mision, equipo, heroes }: { misionId: number; mision?: MisionCampana; equipo: Heroe[]; heroes: Heroe[] }) {
  const { ids, despachar } = useEquipo();
  const [revision, setRevision] = useState(0);
  const [mostrarAsignaciones, setMostrarAsignaciones] = useState(false);
  const [propuesta, setPropuesta] = useState<{ origen: string; ids: number[] | null } | null>(null);
  const propuestaActual = propuesta?.origen === ids.join(",") ? propuesta : null;
  const { coste, potencia, roles } = resumirEquipo(equipo);
  const completo = ids.length === equipo.length;
  const plazas = ids.length >= 2 && ids.length <= 4 && completo;
  const listo = !!mision && plazas && coste <= mision.presupuesto && potencia >= mision.objetivo && mision.rolesRequeridos.every(rol => roles.includes(rol));
  return (
    <aside className={styles.panel} aria-label="Tu equipo">
      <div className={styles.encabezado}><p className="kicker">PLANIFICADOR DE MISIÓN</p><span>{listo ? "Preparado" : "En preparación"}</span></div>
      <h2>{mision?.nombre ?? `Misión ${misionId}`}</h2>
      {mision?.descripcion && <p>{mision.descripcion}</p>}
      <a href="#briefing">Ver requisitos de esta misión ↗</a>
      {mision && <div className={styles.recordatorio}><span>2–4 héroes</span><span>Máx. {mision.presupuesto} cr.</span><span>Mín. {mision.objetivo} pts</span><p>Roles: <strong>{mision.rolesRequeridos.join(" + ") || "Sin requisitos de rol"}</strong></p></div>}
      {mision && <div className={styles.nivel}>{mision.riesgo && <span>Riesgo <b>{mision.riesgo}</b></span>}<span>Objetivo <b>{mision.objetivo} pts</b></span></div>}
      <div className={styles.subtitulo}><h3>Tu formación</h3><span>{ids.length}/4</span><button type="button" disabled={!ids.length} onClick={() => despachar({ tipo: "vaciar" })}>Vaciar</button></div>
      <ul className={styles.puestos}>{Array.from({length:4},(_,i) => {
        const agente = equipo.find(h => h.id === ids[i]);
        return <li key={i}>{agente ? <div className={styles.miniatura}><RetratoHeroe heroe={agente} /></div> : <span aria-hidden="true">+</span>}{ids[i] === undefined ? "Recluta un agente" : agente?.nombre ?? `ID ${ids[i]} no disponible`}</li>;
      })}</ul>
      <div className={styles.indicador}><div><span>Presupuesto</span><strong>{coste}{mision && <small> / {mision.presupuesto} cr.</small>}</strong></div>{mision && <progress value={Math.min(mision.presupuesto, Math.max(0,coste))} max={mision.presupuesto} aria-label="Presupuesto utilizado" className={coste > mision.presupuesto ? styles.excedido : ""} />}</div>
      <div className={styles.indicador}><div><span>Potencia del equipo</span><strong>{potencia}{mision && <small> / {mision.objetivo}</small>}</strong></div>{mision && <progress value={Math.min(mision.objetivo, Math.max(0,potencia))} max={mision.objetivo} aria-label="Potencia requerida alcanzada" />}</div>
      <ul className={styles.comprobaciones} aria-label="Requisitos de la misión">
        <li>{plazas ? "✓" : "○"} {ids.length} de 4 plazas · mínimo 2</li>
        {mision && <><li>{coste <= mision.presupuesto ? "✓" : "○"} {coste <= mision.presupuesto ? `${mision.presupuesto - coste} créditos disponibles` : `Presupuesto excedido por ${coste - mision.presupuesto} créditos`}</li><li>{potencia >= mision.objetivo ? "✓ Potencia alcanzada" : `○ Faltan ${mision.objetivo - potencia} puntos de potencia`}</li>{mision.rolesRequeridos.map(rol => <li key={rol}>{roles.includes(rol) ? "✓" : "○"} {rol}</li>)}</>}
      </ul>
      {!mision && <p role="status">No hay datos de presupuesto y requisitos disponibles. Consulta el briefing.</p>}
      {!completo && <p role="alert">Hay integrantes no disponibles; los totales son parciales.</p>}
      <div className={styles.estado}><p className="kicker">{listo ? "REQUISITOS CUMPLIDOS" : "PREPARANDO EL DESPLIEGUE"}</p><p>{listo ? "Tu equipo cumple los requisitos locales. Puedes guardarlo y asignarlo." : "Revisa los requisitos y ajusta tu equipo antes de la operación."}</p></div>
      {mision && <div className={styles.ajustes}>
        <button type="button" className="boton-primario" onClick={() => setPropuesta({ origen: ids.join(","), ids: proponerEquipo(heroes, ids, mision) })}>Buscar ajustes para mi equipo ↗</button>
        {propuestaActual && (propuestaActual.ids ? <div role="status">
          <p>Propuesta: {propuestaActual.ids.map(id => heroes.find(h => h.id === id)?.nombre).join(" · ")}</p>
          <button type="button" onClick={() => {
            despachar({ tipo: "vaciar" });
            for (const id of propuestaActual.ids ?? []) despachar({ tipo: "añadir", id });
            setPropuesta(null);
          }}>Aplicar propuesta</button>
          {" "}<button type="button" onClick={() => setPropuesta(null)}>Cancelar</button>
        </div> : <p role="status">No hay una formación que cumpla todos los requisitos con los agentes disponibles.</p>)}
      </div>}
      <div className={styles.guardado}>
      <FormularioEquipo onGuardado={() => setRevision(n => n + 1)} />
      <button className="boton-primario" type="button" aria-expanded={mostrarAsignaciones} aria-controls="panel-asignaciones" onClick={() => setMostrarAsignaciones(actual => !actual)}>{mostrarAsignaciones ? "Ocultar asignaciones" : "Asignar equipo"}</button>
      <div id="panel-asignaciones">{mostrarAsignaciones && <AsignadorEquipo misionId={misionId} revisionEquipos={revision} />}</div>
      </div>
      <small className={styles.nota}>La selección permanece en esta sesión. El guardado y la asignación usan la API docente.</small>
    </aside>
  );
}
