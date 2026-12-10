"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEquipo } from "../context/equipo";
import { FormularioEquipo } from "./FormularioEquipo";
import { BriefingMision } from "./BriefingMision";
import { RetratoHeroe } from "./RetratoHeroe";
import type { MisionCampana } from "../lib/misionesCatalogo";
import type { Heroe } from "../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../packages/dominio/resumir";

const AsignadorEquipo = dynamic(() => import("./AsignadorEquipo").then(m => m.AsignadorEquipo), {
  ssr: false,
  loading: () => <p role="status">Cargando asignaciones…</p>,
});

export function PanelEquipo({ misionId, mision, heroes }: { misionId: number; mision: MisionCampana; heroes: Heroe[] }) {
  const { ids, despachar } = useEquipo();
  const [revision, setRevision] = useState(0);
  const [mostrarAsignaciones, setMostrarAsignaciones] = useState(false);
  const equipo = ids.flatMap(id => heroes.filter(heroe => heroe.id === id));
  const { coste, potencia, roles } = resumirEquipo(equipo);
  const minimo = mision.minHeroes ?? 2;
  const maximo = mision.maxHeroes ?? 4;
  const cantidadValida = equipo.length === ids.length && equipo.length >= minimo && equipo.length <= maximo;
  const presupuestoValido = coste <= mision.presupuesto;
  const potenciaValida = potencia >= mision.objetivo;
  const rolesValidos = mision.rolesRequeridos.every(rol => roles.includes(rol));
  const listo = cantidadValida && presupuestoValido && potenciaValida && rolesValidos;
  const porcentaje = (valor: number, max: number) => Math.max(0, Math.min(100, max > 0 ? valor / max * 100 : valor > 0 ? 100 : 0));
  return (
    <aside className="panel-equipo panel-operaciones" aria-label="Planificador de misión">
      <div className="panel-encabezado"><span>Planificador de misión</span><span className="estado-mision">{listo ? "Listo para validar" : "En preparación"}</span></div>
      <h2>{mision.nombre}</h2>
      {mision.descripcion && <p>{mision.descripcion}</p>}
      <BriefingMision mision={mision} texto="Ver requisitos de esta misión ↗" />
      <div className="condiciones-resumen"><strong>{minimo}–{maximo} héroes · Máx. {mision.presupuesto} cr. · Mín. {mision.objetivo} pts</strong><p>Roles: {mision.rolesRequeridos.join(" + ") || "Sin requisitos"}</p></div>
      <dl className="riesgo-objetivo"><div><dt>Riesgo</dt><dd>{mision.riesgo ?? "No indicado"}</dd></div><div><dt>Objetivo</dt><dd>{mision.objetivo} pts</dd></div></dl>
      <div className="panel-formacion-titulo"><h3>Tu formación <span>{ids.length}/4</span></h3><button type="button" disabled={!ids.length} onClick={() => despachar({ tipo: "vaciar" })}>Vaciar</button></div>
      <ol className="panel-plazas">
        {Array.from({ length: 4 }, (_, indice) => {
          const id = ids[indice];
          const heroe = equipo.find(h => h.id === id);
          return <li key={indice}>{id === undefined ? <a href="#heroes"><span className="icono-plaza">+</span>Recluta un agente</a> : <>
            {heroe ? <Link href={`/heroes/${id}`}><span className="mini-retrato"><RetratoHeroe heroe={heroe} /></span><span>{heroe.nombre}<small>{heroe.rol}</small></span></Link> : <span>Agente {id} no disponible</span>}
            <button type="button" aria-label={`Retirar ${heroe?.nombre ?? id}`} onClick={() => despachar({ tipo: "retirar", id })}>×</button>
          </>}</li>;
        })}
      </ol>
      <div className="panel-metrica"><div><span>Presupuesto</span><strong>{coste}<small> / {mision.presupuesto} cr.</small></strong></div><div className="panel-pista"><span style={{width: `${porcentaje(coste,mision.presupuesto)}%`}} /></div></div>
      <div className="panel-metrica"><div><span>Potencia del equipo</span><strong>{potencia}<small> / {mision.objetivo}</small></strong></div><div className="panel-pista"><span style={{width: `${porcentaje(potencia,mision.objetivo)}%`}} /></div></div>
      <ul className="panel-requisitos" aria-label="Validación local de condiciones">
        <li>{cantidadValida ? "✓" : "○"} · {ids.length} de {maximo} plazas · mínimo {minimo}</li>
        <li>{presupuestoValido ? "✓" : "○"} · {presupuestoValido ? `${mision.presupuesto - coste} créditos disponibles` : `Exceso de ${coste - mision.presupuesto} créditos`}</li>
        <li>{potenciaValida ? "✓" : "○"} · {potenciaValida ? "Potencia suficiente" : `Faltan ${mision.objetivo - potencia} puntos de potencia`}</li>
        {mision.rolesRequeridos.map(rol => <li key={rol}>{roles.includes(rol) ? "✓" : "○"} · {rol}</li>)}
      </ul>
      <p role="status">{listo ? "Cumples las condiciones locales. La API confirma la asignación." : "Completa los requisitos para preparar la operación."}</p>
      <FormularioEquipo onGuardado={() => setRevision(n => n + 1)} />
      <button type="button" aria-expanded={mostrarAsignaciones} aria-controls="panel-asignaciones" onClick={() => setMostrarAsignaciones(actual => !actual)}>{mostrarAsignaciones ? "Ocultar asignaciones" : "Asignar equipo"}</button>
      <div id="panel-asignaciones">{mostrarAsignaciones && <AsignadorEquipo misionId={misionId} revisionEquipos={revision} />}</div>
    </aside>
  );
}
