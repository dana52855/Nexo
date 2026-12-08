"use client";

import dynamic from "next/dynamic";
import type { Heroe } from "../../../packages/dominio/tipos";

const Planificador = dynamic(() => import("./Planificador"), {
  ssr: false,
  loading: () => <p role="status">Cargando planificador en el navegador…</p>,
});

export function PlanificadorCSR({ heroes }: { heroes: Heroe[] }) {
  return <Planificador heroes={heroes} />;
}
