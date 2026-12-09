"use client";

import dynamic from "next/dynamic";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { MisionCampana } from "../lib/campana";

const Planificador = dynamic(() => import("./Planificador"), {
  ssr: false,
  loading: () => <p role="status">Cargando planificador en el navegador…</p>,
});

export function PlanificadorCSR({ heroes, misionId, mision }: { heroes: Heroe[]; misionId: number; mision?: MisionCampana }) {
  return <Planificador heroes={heroes} misionId={misionId} mision={mision} />;
}
