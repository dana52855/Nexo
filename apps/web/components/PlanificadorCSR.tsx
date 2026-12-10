"use client";

import dynamic from "next/dynamic";
import type { MisionCampana } from "../lib/misionesCatalogo";
import type { Heroe } from "../../../packages/dominio/tipos";

const Planificador = dynamic(() => import("./Planificador"), {
  ssr: false,
  loading: () => <p role="status">Cargando planificador en el navegador…</p>,
});

export function PlanificadorCSR({ heroes, mision }: { heroes: Heroe[]; mision?: MisionCampana }) {
  return <Planificador heroes={heroes} mision={mision} />;
}

// Carga el planificador dinámicamente en el cliente para evitar su renderizado inicial en el servidor.
