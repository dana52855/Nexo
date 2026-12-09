import Link from "next/link";
import Image from "next/image";
import { imagenesNexo } from "../lib/arteNexo";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { apiCatalogo, interpretarHeroes } from "../lib/heroesCatalogo";
import { interpretarMisiones, type MisionCampana } from "../lib/campana";
import styles from "./campana.module.css";
import { ReintentarCampana } from "../components/ReintentarCampana";

export const dynamic = "force-dynamic";

export default async function Campana() {
  let misiones: MisionCampana[] = [];
  let agentes: number | null = null;
  let error = "";
  try {
    const datos = await cargarCatalogoServidor(apiCatalogo());
    agentes = interpretarHeroes(datos).length;
    misiones = interpretarMisiones(datos);
  } catch (fallo) {
    error = fallo instanceof Error ? fallo.message : "No se pudo consultar la campaña.";
  }

  return (
    <main className={styles.campana}>
      <section className={styles.portada} aria-labelledby="titulo-portada">
        <Image src={imagenesNexo.guardianes} alt="Guardianes de Ciudad Nexo" fill priority unoptimized sizes="(max-width: 1440px) 100vw, 1440px" className={styles.arte} />
        <div className={styles.portadaTexto}>
          <p className="kicker">CIUDAD NEXO / SECTOR 07</p>
          <h1 id="titulo-portada">El mañana<br />necesita<br /><em>un equipo.</em></h1>
          <p>Elige a quienes harán la diferencia.<br />Forma tu escuadrón. Protege la ciudad.</p>
          <a href="#misiones" className="boton-primario">Elegir una misión <span aria-hidden="true">↗</span></a>
        </div>
        <div className={styles.piePortada}><span>01 / PROTOCOLO AMANECER</span><span>{agentes === null ? "CENTRAL DE HÉROES" : `${agentes} AGENTES · ${misiones.length} MISIONES`}</span></div>
      </section>
      <div className={styles.cinta}><span>UN UNIVERSO ORIGINAL</span><p>Distintos poderes. Un mismo propósito.</p><span>RETO 04 / FRONTEND</span></div>
      <section id="misiones" className={styles.seccion} aria-labelledby="titulo-misiones">
        <div className={styles.titulo}><div><p className="kicker">01 / EL OBJETIVO</p><h2 id="titulo-misiones">La ciudad no espera.</h2></div><p>Conoce el objetivo y sus condiciones.<br />Abre una misión antes de reunir a tu equipo.</p></div>
        {error ? <div className="superficie" role="alert"><p>No se pudieron cargar las misiones: {error}</p><ReintentarCampana /></div> : misiones.length === 0 ? <p role="status">No hay misiones disponibles.</p> :
          <div className={styles.misiones}>{misiones.map((mision, i) => (
            <Link key={mision.id} href={`/formacion/${mision.id}`} className={styles.mision} aria-label={`Ver misión ${mision.nombre} y sus requisitos`}>
              <div className={styles.escenario} style={{ backgroundPosition: `${(i % 3) * 50}% ${i % 2 ? "80%" : "25%"}` }}>
                {mision.riesgo && <span>{mision.riesgo}</span>}
                <small>SECTOR / {String(i + 1).padStart(2, "0")}</small>
              </div>
              <div className={styles.resumen}>
                <p className="kicker">OPERACIÓN {String(mision.id).padStart(2, "0")}</p>
                <h3>{mision.nombre}</h3>
                {mision.descripcion && <p>{mision.descripcion}</p>}
                <dl className={styles.cifras}><div><dt>Héroes</dt><dd>2–4</dd></div><div><dt>Créditos máx.</dt><dd>{mision.presupuesto}</dd></div><div><dt>Potencia mín.</dt><dd>{mision.objetivo}</dd></div></dl>
                <div className={styles.roles}><span>Necesitas</span>{mision.rolesRequeridos.map(rol => <strong key={rol}>{rol}</strong>)}</div>
                <span className={styles.abrir}>Ver briefing y requisitos <span aria-hidden="true">↗</span></span>
              </div>
            </Link>
          ))}</div>}
      </section>
    </main>
  );
}
