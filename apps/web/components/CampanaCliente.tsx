"use client";

import Image from "next/image";
import { BriefingMision } from "./BriefingMision";
import type { MisionCampana } from "../lib/misionesCatalogo";
import { useMisiones } from "../hooks/useMisiones";

const origenArte = "https://frontend-ucaldas-yanethm.fly.dev";
function imagenDocente(ruta?: string) {
  if (!ruta) return undefined;
  try {
    const url = new URL(ruta, origenArte);
    return url.origin === origenArte ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function CampanaCliente({ publicas, totalHeroes }: { publicas: MisionCampana[]; totalHeroes: number }) {
  const { misiones, cargando, error, reintentar } = useMisiones(publicas);

  return (
    <main className="pagina vista-campana">
      <section className="portada-nexo" aria-labelledby="titulo-portada">
        <Image src={origenArte + "/imagenes/nexo/guardianes.png"}
          alt="Tres guardianes de Ciudad Nexo" fill priority unoptimized sizes="100vw" className="arte-portada" />
        <div className="portada-texto">
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada">El mañana<br />necesita<br /><em>un equipo.</em></h1>
          <p>Elige a quienes harán la diferencia.<br />Forma tu escuadrón. Protege la ciudad.</p>
          <div className="acciones-portada">
            <a href="#misiones" className="boton-primario">Elegir una misión ↗</a>
          </div>
        </div>
        <div className="pie-portada"><span>01 / PROTOCOLO AMANECER</span><span>{totalHeroes} AGENTES · {misiones.length} MISIONES</span></div>
      </section>
      <div className="cinta-nexo"><span>UN UNIVERSO ORIGINAL</span><p>Distintos poderes. Un mismo propósito.</p><span>RETO 04 / FRONTEND</span></div>
      <section id="misiones" className="seccion-misiones" aria-labelledby="titulo-misiones">
        <div className="titulo-nexo"><div><p className="kicker">01 / El objetivo</p><h2 id="titulo-misiones">La ciudad no espera.</h2></div><p>Conoce el objetivo y sus condiciones.<br />Abre una misión antes de reunir a tu equipo.</p></div>
        {cargando && <p role="status">Consultando tus misiones…</p>}
        {error && <p role="alert">{error} <button type="button" onClick={reintentar}>Reintentar</button></p>}
        {misiones.length === 0 ? <p>No hay misiones disponibles.</p> : (
          <div className="misiones-nexo">
            {misiones.map((mision) => {
              const lugar = typeof mision.lugar === "string" ? mision.lugar : mision.lugar?.nombre;
              const imagen = imagenDocente(mision.imagen);
              return (
                <article key={mision.id} className="mision-nexo">
                  <div className="mini-escenario">
                    {imagen && <Image src={imagen} alt="" fill unoptimized sizes="(max-width: 600px) 90vw, 300px" className="imagen-mision" />}
                    {mision.riesgo && <span className="riesgo-mision">Riesgo {mision.riesgo}</span>}
                    {mision.prioritaria && <span className="mision-prioritaria">Prioritaria</span>}
                  </div>
                  <div className="resumen-mision">
                    <p className="operacion-mision">Operación {String(mision.id).padStart(2, "0")}{lugar && " · " + lugar}</p>
                    <h3>{mision.nombre}</h3>
                    {mision.descripcion && <p className="descripcion-mision">{mision.descripcion}</p>}
                    <dl className="cifras-mision">
                      <div><dt>Héroes</dt><dd>{mision.minHeroes ?? 2}–{mision.maxHeroes ?? 4}</dd></div>
                      <div><dt>Créditos máx.</dt><dd>{mision.presupuesto}</dd></div>
                      <div><dt>Potencia mín.</dt><dd>{mision.objetivo}</dd></div>
                    </dl>
                    <div className="roles-mision"><span>Necesitas</span>{mision.rolesRequeridos.map((rol) => <strong key={rol}>{rol}</strong>)}</div>
                    <div className="acciones-mision">
                      <BriefingMision mision={mision} />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

//Muestra la página principal de Nexo y las misiones disponibles. Utiliza `useMisiones` para obtener y actualizar las misiones, `.map()` para mostrar cada una con su imagen, descripción, presupuesto, potencia y roles requeridos, y `BriefingMision` para consultar sus detalles. También controla los estados de carga y error.
