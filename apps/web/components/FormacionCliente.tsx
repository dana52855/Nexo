"use client";

import Link from "next/link";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { MisionCampana } from "../lib/misionesCatalogo";
import { useMisiones } from "../hooks/useMisiones";
import { useSesion } from "../context/sesion";
import { PanelEquipo } from "./PanelEquipo";
import { DetalleMision } from "./DetalleMision";
import { PlanificadorCSR } from "./PlanificadorCSR";

export function FormacionCliente({ misionId, publicas, heroes }: { misionId: number; publicas: MisionCampana[]; heroes: Heroe[] }) {
  const { misiones, cargando, error, reintentar, autenticado } = useMisiones(publicas);
  const { sesion } = useSesion();
  const mision = misiones.find(item => item.id === misionId);
  if (!mision) return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      {cargando ? <p role="status">Consultando misión…</p> : error ? (
        <><p role="alert">{error}</p><button onClick={reintentar}>Reintentar</button></>
      ) : <><h1>Misión no encontrada</h1>{!autenticado && <p>Si es una misión propia, <Link href="/ingresar">inicia sesión</Link> para consultarla.</p>}</>}
    </main>
  );

  return (
    <main className="pagina tema-formacion vista-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <div className="titulo-nexo">
        <div><p className="kicker">Preparación del escuadrón</p><h1>{mision.nombre}</h1><p>Recluta tus unidades. Equilibra los roles. Prepara la operación.</p></div>
        <a href="#briefing">Objetivo y condiciones ↗</a>
      </div>
      <div className="dos-columnas">
        <PlanificadorCSR heroes={heroes} />
        <div className="lateral-nexo">
          <section id="briefing" className="superficie" aria-label="Objetivo y condiciones">
            <h2>Objetivo y condiciones</h2>
            <p>Presupuesto: {mision.presupuesto} créditos</p><p>Potencia objetivo: {mision.objetivo}</p>
            <p>Roles requeridos: {mision.rolesRequeridos.join(" · ") || "Ninguno"}</p>
            <DetalleMision key={`${misionId}:${sesion?.usuario.id ?? "publica"}`} misionId={misionId} token={sesion?.token} />
          </section>
          <PanelEquipo misionId={misionId} />
        </div>
      </div>
    </main>
  );
}
