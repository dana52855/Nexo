"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSesion } from "../context/sesion";
import { consultarMision } from "../lib/consultas";
import { interpretarMision, type MisionConsultada } from "../lib/respuestaMision";

type Estado =
  | { tipo: "cargando" }
  | { tipo: "error"; mensaje: string }
  | { tipo: "listo"; mision: MisionConsultada };

export function DetalleMision({ misionId, token }: { misionId: number; token?: string }) {
  const { gestionarErrorPrivado } = useSesion();
  const [estado, setEstado] = useState<Estado>({ tipo: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    async function cargar() {
      try {
        const datos: unknown = await consultarMision(misionId, token);
        if (datos === null) throw new Error("Misión no encontrada.");
        const mision = interpretarMision(datos);
        if (vigente) setEstado({ tipo: "listo", mision });
      } catch (error) {
        if (vigente && token) gestionarErrorPrivado(error, token);
        if (vigente) setEstado({ tipo: "error", mensaje: error instanceof Error ? error.message : "No se pudo consultar la misión." });
      }
    }
    void cargar();
    return () => { vigente = false; };
  }, [misionId, intento, token, gestionarErrorPrivado]);

  return (
    <section aria-labelledby="briefing-mision">
      <h2 id="briefing-mision">Briefing de la misión</h2>
      {estado.tipo === "cargando" && <p role="status">Consultando misión…</p>}
      {estado.tipo === "error" && (
        <>
          <p role="alert">{estado.mensaje}</p>
          <button type="button" onClick={() => {
            setEstado({ tipo: "cargando" });
            setIntento(n => n + 1);
          }}>Reintentar consulta</button>
        </>
      )}
      {estado.tipo === "listo" && (
        <>
          <h3>{estado.mision.nombre}</h3>
          <p>Lugar: {estado.mision.lugar.nombre}</p>
          <h4>Héroes de la misión</h4>
          {estado.mision.heroes.length === 0 ? <p>Sin héroes asociados.</p> : (
            <ul className="lista-rendering">
              {estado.mision.heroes.map(heroe => (
                <li key={heroe.id}>
                  <Link href={`/heroes/${heroe.id}`}>{heroe.nombre}</Link>
                  <p>{heroe.rol}</p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
