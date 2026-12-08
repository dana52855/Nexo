import Link from "next/link";
import { notFound } from "next/navigation";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { Pendiente } from "../../../components/Pendiente";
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
      <Pendiente pasos={[22, 12]} titulo="Briefing de la misión">
        Consulta la misión con consultarMision(misionId) por GraphQL (paso 22) y muestra nombre,
        lugar, presupuesto, objetivo y roles en un diálogo accesible.
      </Pendiente>
      <div className="dos-columnas">
        <PlanificadorCSR heroes={heroes} />
        <PanelEquipo misionId={misionId} />
      </div>
    </main>
  );
}
