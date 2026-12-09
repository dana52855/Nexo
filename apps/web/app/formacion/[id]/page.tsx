import Link from "next/link";
import { notFound } from "next/navigation";
import { DetalleMision } from "../../../components/DetalleMision";
import { PlanificadorCSR } from "../../../components/PlanificadorCSR";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { apiCatalogo, interpretarHeroes } from "../../../lib/heroesCatalogo";
import { interpretarMisiones, type MisionCampana } from "../../../lib/campana";
import styles from "./formacion.module.css";

export const dynamic = "force-dynamic";

export default async function Formacion({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const misionId = Number(id);
  if (!/^[1-9][0-9]*$/.test(id) || !Number.isSafeInteger(misionId)) notFound();
  const datos = await cargarCatalogoServidor(apiCatalogo());
  const heroes = interpretarHeroes(datos);
  let misiones: MisionCampana[] | null = null;
  try { misiones = interpretarMisiones(datos); } catch { /* El briefing GraphQL sigue disponible. */ }
  const mision = misiones?.find(item => item.id === misionId);
  if (misiones && !mision) notFound();

  return (
    <main className={`pagina tema-formacion ${styles.formacion}`}>
      <Link href="/" className={styles.volver}>← Volver a la campaña</Link>
      <header className={styles.cabecera}>
        <div><p className="kicker">PREPARACIÓN DEL ESCUADRÓN</p><h1>{mision?.nombre ?? `Formación · misión ${id}`}</h1><p>Recluta tus unidades. Equilibra los roles. Prepara la operación.</p></div>
        <a href="#briefing" className={styles.enlace}>Objetivo y condiciones ↗</a>
      </header>
      <PlanificadorCSR heroes={heroes} misionId={misionId} mision={mision} />
      <details id="briefing" className={styles.briefing} open>
        <summary>Expediente de la misión · GraphQL</summary>
        <DetalleMision key={misionId} misionId={misionId} />
      </details>
    </main>
  );
}
