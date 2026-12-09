import Image from "next/image";
import Link from "next/link";
import { z } from "zod";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { apiCatalogo, interpretarHeroes } from "../lib/heroesCatalogo";

const esquema = z.object({
  misiones: z.array(z.object({
    id: z.number().int().positive(),
    nombre: z.string(),
    presupuesto: z.number(),
    objetivo: z.number(),
    rolesRequeridos: z.array(z.string()),
  })),
});

export const dynamic = "force-dynamic";

export default async function Campana() {
  const datos = await cargarCatalogoServidor(apiCatalogo());
  const heroes = interpretarHeroes(datos);
  const { misiones } = esquema.parse(datos);

  return (
    <main className="pagina vista-campana">
      <section className="portada-nexo" aria-labelledby="titulo-portada">
        <Image src="https://frontend-ucaldas-yanethm.fly.dev/imagenes/nexo/guardianes.png"
          alt="Guardianes de Ciudad Nexo" fill priority sizes="100vw" className="arte-portada" />
        <div className="portada-texto">
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada">El mañana<br />necesita<br /><em>un equipo.</em></h1>
          <p>Elige a quienes harán la diferencia.<br />Forma tu escuadrón. Protege la ciudad.</p>
          <a href="#misiones" className="boton-primario">Elegir una misión ↗</a>
        </div>
        <div className="pie-portada"><span>01 / PROTOCOLO AMANECER</span><span>{heroes.length} AGENTES · {misiones.length} MISIONES</span></div>
      </section>
      <div className="cinta-nexo"><span>UN UNIVERSO ORIGINAL</span><p>Distintos poderes. Un mismo propósito.</p><span>RETO 04 / FRONTEND</span></div>
      <section id="misiones" className="seccion-misiones" aria-labelledby="titulo-misiones">
        <div className="titulo-nexo"><div><p className="kicker">01 / El objetivo</p><h2 id="titulo-misiones">La ciudad no espera.</h2></div><p>Conoce el objetivo y sus condiciones.<br />Abre una misión antes de reunir a tu equipo.</p></div>
        {misiones.length === 0 ? <p>No hay misiones disponibles.</p> : (
          <div className="misiones-nexo">
            {misiones.map((mision) => (
              <article key={mision.id} className="superficie mision-nexo">
                <p className="kicker">Operación {String(mision.id).padStart(2, "0")}</p>
                <h3>{mision.nombre}</h3>
                <dl><div><dt>Presupuesto</dt><dd>{mision.presupuesto} créditos</dd></div><div><dt>Potencia objetivo</dt><dd>{mision.objetivo}</dd></div></dl>
                <p>{mision.rolesRequeridos.join(" · ") || "Sin roles obligatorios"}</p>
                <Link className="boton-primario" href={`/formacion/${mision.id}`}>Abrir misión ↗</Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
