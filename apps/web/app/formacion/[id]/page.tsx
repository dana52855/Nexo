import Link from "next/link";
import { notFound } from "next/navigation";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { DetalleMision } from "../../../components/DetalleMision";
import { PlanificadorCSR } from "../../../components/PlanificadorCSR";
import { apiCatalogo, interpretarHeroes } from "../../../lib/heroesCatalogo";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { z } from "zod";

type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";

export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  if (!/^[1-9][0-9]*$/.test(id) || !Number.isSafeInteger(misionId)) notFound();
  const datos = await cargarCatalogoServidor(apiCatalogo());
  const heroes = interpretarHeroes(datos);
  const catalogo = z.object({ misiones: z.array(z.object({
    id: z.number(), nombre: z.string(), presupuesto: z.number(), objetivo: z.number(),
    rolesRequeridos: z.array(z.string()),
  })) }).parse(datos);
  const mision = catalogo.misiones.find((item) => item.id === misionId);
  if (!mision) notFound();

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
            <DetalleMision key={misionId} misionId={misionId} />
          </section>
          <PanelEquipo misionId={misionId} />
        </div>
      </div>
    </main>
  );
}
