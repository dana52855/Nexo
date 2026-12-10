"use client";

import { useId, useRef } from "react";
import Link from "next/link";
import type { MisionCampana } from "../lib/misionesCatalogo";
import styles from "./BriefingMision.module.css";

export function BriefingMision({ mision, texto = "Ver briefing y requisitos ↗" }: { mision: MisionCampana; texto?: string }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const titulo = useId();
  const lugar = typeof mision.lugar === "string" ? mision.lugar : mision.lugar?.nombre;
  return <>
    <button type="button" className={styles.enlace} onClick={() => dialogo.current?.showModal()}>{texto}</button>
    <dialog ref={dialogo} aria-labelledby={titulo} className={styles.dialogo} onClick={e => { if (e.target === e.currentTarget) dialogo.current?.close(); }}>
      <div className={styles.interior}>
        <header className={styles.portada}>
          <button type="button" className={styles.cerrar} onClick={() => dialogo.current?.close()}>Cerrar ×</button>
          <p className="kicker">Expediente de misión / {String(mision.id).padStart(2, "0")}</p>
          <h2 id={titulo}>{mision.nombre}</h2>
          <p>{[mision.riesgo && "Riesgo " + mision.riesgo.toLowerCase(), lugar].filter(Boolean).join(" · ")}</p>
        </header>
        <div className={styles.cuerpo}>
          <div className={styles.objetivo}><strong>Tu objetivo</strong><div><h3>{mision.descripcion || mision.nombre}</h3><p>Tu tarea es preparar un equipo que pueda atender esta operación. La misión queda lista cuando cumples las cuatro condiciones.</p></div></div>
          <h3>Condiciones para completar la misión</h3>
          <dl className={styles.cifras}>
            <div><dt>Integrantes</dt><dd>{mision.minHeroes ?? 2}–{mision.maxHeroes ?? 4} <small>héroes</small></dd><dt>Sin repetir personajes</dt></div>
            <div><dt>Presupuesto máximo</dt><dd>{mision.presupuesto} <small>créditos</small></dd><dt>Suma del coste del equipo</dt></div>
            <div><dt>Potencia mínima</dt><dd>{mision.objetivo} <small>puntos</small></dd><dt>Potencia combinada</dt></div>
          </dl>
          <div className={styles.roles}><div><strong>Roles obligatorios</strong><p>Incluye al menos un héroe de cada rol.</p></div><div>{mision.rolesRequeridos.map(rol => <span key={rol}>{rol}</span>)}</div></div>
          <details className={styles.calculo}><summary>¿Cómo se calcula la potencia?</summary><p>Se suman fuerza, inteligencia y velocidad de todos los integrantes, se divide entre tres y se redondea al entero más cercano.</p></details>
          <div className={styles.pasos}><span>① Elige de {mision.minHeroes ?? 2} a {mision.maxHeroes ?? 4} héroes</span><span>② Ajusta coste y roles</span><span>③ Valida tu formación</span></div>
        </div>
        <footer className={styles.pie}><span>Puedes cambiar los integrantes mientras preparas la misión.</span><Link className="boton-primario" href={`/formacion/${mision.id}`} onClick={() => dialogo.current?.close()}>Formar equipo para esta misión ↗</Link></footer>
      </div>
    </dialog>
  </>;
}

//Muestra una ventana emergente con los detalles de una misión, incluyendo su objetivo, nivel de riesgo, presupuesto, potencia mínima, cantidad de héroes y roles obligatorios. Utiliza `useRef` para abrir y cerrar la ventana y `useId` para mejorar la accesibilidad. También permite acceder a la formación del equipo para esa misión.