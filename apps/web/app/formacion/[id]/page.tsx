import Link from "next/link";
import { notFound } from "next/navigation";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { DetalleMision } from "../../../components/DetalleMision";
import { PlanificadorCSR } from "../../../components/PlanificadorCSR";
import { obtenerCatalogoValidado } from "../../../lib/heroesCatalogo";

type Props = {
  params: Promise<{ id: string }>;
};

export const dynamic = "force-dynamic";

export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  if (!/^[1-9][0-9]*$/.test(id) || !Number.isSafeInteger(misionId)) notFound();
  const heroes = await obtenerCatalogoValidado();

  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>
      <DetalleMision key={misionId} misionId={misionId} />
      <div className="dos-columnas">
        <PlanificadorCSR heroes={heroes} />
        <PanelEquipo misionId={misionId} />
      </div>
    </main>
  );
}
