"use client";

import Link from "next/link";
import type { Heroe } from "../../../packages/dominio/tipos";
import { puntuarEquipo } from "../../../packages/dominio/resumir";
import { useEquipo } from "../context/equipo";
import { RetratoHeroe } from "./RetratoHeroe";
import styles from "./ExpedienteCliente.module.css";

export function ExpedienteCliente({ heroe }: { heroe: Heroe & { descripcion?: string } }) {
  const { ids, despachar } = useEquipo();
  const reclutado = ids.includes(heroe.id);
  const completo = ids.length >= 4;
  const estadisticas = [
    ["Fuerza", heroe.fuerza],
    ["Inteligencia", heroe.inteligencia],
    ["Velocidad", heroe.velocidad],
  ] as const;

  return (
    <main className={`pagina ${styles.pagina}`}>
      <Link href="/catalogo" className={styles.volver}>← Volver al catálogo</Link>
      <article className={styles.expediente}>
        <div className={styles.figura} aria-label={`Imagen de ${heroe.nombre}`}>
          <RetratoHeroe heroe={heroe} cuerpoCompleto />
        </div>
        <div className={styles.contenido}>
          <p className="kicker">Expediente #{heroe.id} · {heroe.rol}</p>
          <h1>{heroe.nombre}</h1>
          <div className={styles.etiquetas}>
            <span>Rol: {heroe.rol}</span>
            {heroe.poder && <span>Poder: {heroe.poder}</span>}
          </div>
          {heroe.descripcion && <p className={styles.descripcion}>{heroe.descripcion}</p>}
          <dl className={styles.metricas}>
            <div><dt>Coste</dt><dd>{heroe.coste} cr.</dd></div>
            <div><dt>Potencia media</dt><dd>{puntuarEquipo([heroe])} pts</dd></div>
          </dl>
          <section aria-labelledby="estadisticas-expediente" className={styles.estadisticas}>
            <h2 id="estadisticas-expediente">Estadísticas</h2>
            {estadisticas.map(([nombre, valor]) => (
              <div key={nombre} className={styles.estadistica}>
                <div><span>{nombre}</span><strong>{valor} / 100</strong></div>
                <div className={styles.pista} aria-hidden="true">
                  <span style={{ width: `${Math.max(0, Math.min(100, valor))}%` }} />
                </div>
              </div>
            ))}
          </section>
          <div className={styles.acciones}>
            <button type="button" className="boton-primario" disabled={reclutado || completo}
              onClick={() => despachar({ tipo: "añadir", id: heroe.id })}>
              {reclutado ? "Agente reclutado" : completo ? "Equipo completo" : "+ Reclutar agente"}
            </button>
            <Link href="/formacion/1">Ir al cuartel de formación ({ids.length}/4) →</Link>
          </div>
          <span className={styles.estado} role="status">{reclutado ? `${heroe.nombre} está en tu equipo.` : completo ? "Tu equipo tiene cuatro agentes." : ""}</span>
        </div>
      </article>
    </main>
  );
}

// Muestra la información, las características y el retrato de un héroe en su expediente.
