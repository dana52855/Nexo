import Image from "next/image";
import Link from "next/link";
import { z } from "zod";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { apiCatalogo, interpretarHeroes } from "../lib/heroesCatalogo";

const origenArte = "https://frontend-ucaldas-yanethm.fly.dev";
const esquema = z.object({
  misiones: z.array(z.object({
    id: z.number().int().positive(),
    nombre: z.string(),
    presupuesto: z.number(),
    objetivo: z.number(),
    rolesRequeridos: z.array(z.string()),
    descripcion: z.string().optional(),
    riesgo: z.string().optional(),
    lugar: z.union([z.string(), z.object({ nombre: z.string() })]).optional(),
    imagen: z.string().optional(),
    minHeroes: z.number().optional(),
    maxHeroes: z.number().optional(),
    prioritaria: z.boolean().optional(),
  })),
});

function imagenDocente(ruta?: string) {
  if (!ruta) return undefined;
  try {
    const url = new URL(ruta, origenArte);
    return url.origin === origenArte ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export const dynamic = "force-dynamic";

export default async function Campana() {
  const datos = await cargarCatalogoServidor(apiCatalogo());
  const heroes = interpretarHeroes(datos);
  const { misiones } = esquema.parse(datos);
  const primera = misiones[0];

  return (
    <main className="pagina vista-campana">
      <section className="portada-nexo" aria-labelledby="titulo-portada">
        <Image src={origenArte + "/imagenes/nexo/guardianes.png"}
          alt="Tres guardianes de Ciudad Nexo" fill priority sizes="100vw" className="arte-portada" />
        <div className="portada-texto">
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada">El mañana<br />necesita<br /><em>un equipo.</em></h1>
          <p>Elige a quienes harán la diferencia. Forma tu escuadrón, equilibra sus roles y protege la ciudad.</p>
          <div className="acciones-portada">
            <a href="#misiones" className="boton-primario">Elegir una misión ↘</a>
            {primera && <Link href={`/formacion/${primera.id}`}>Ir directo a la primera misión →</Link>}
          </div>
        </div>
        <div className="pie-portada"><span>01 / PROTOCOLO AMANECER</span><span>{heroes.length} AGENTES · {misiones.length} MISIONES</span></div>
      </section>
      <div className="cinta-nexo"><span>UN UNIVERSO ORIGINAL</span><p>Distintos poderes. Un mismo propósito.</p><span>RETO 04 / FRONTEND</span></div>
      <section id="misiones" className="seccion-misiones" aria-labelledby="titulo-misiones">
        <div className="titulo-nexo"><div><p className="kicker">01 / El objetivo</p><h2 id="titulo-misiones">La ciudad no espera.</h2></div><p>Conoce el objetivo y sus condiciones. Abre una misión para revisar el briefing y empezar a reclutar tu escuadrón.</p></div>
        {misiones.length === 0 ? <p>No hay misiones disponibles.</p> : (
          <div className="misiones-nexo">
            {misiones.map((mision) => {
              const lugar = typeof mision.lugar === "string" ? mision.lugar : mision.lugar?.nombre;
              const imagen = imagenDocente(mision.imagen);
              const href = `/formacion/${mision.id}`;
              return (
                <article key={mision.id} className="mision-nexo">
                  <div className="mini-escenario">
                    {imagen && <Image src={imagen} alt="" fill sizes="(max-width: 600px) 90vw, 300px" className="imagen-mision" />}
                    {mision.riesgo && <span className="riesgo-mision">Riesgo {mision.riesgo}</span>}
                    {mision.prioritaria && <span className="mision-prioritaria">Prioritaria</span>}
                  </div>
                  <div className="resumen-mision">
                    <p className="operacion-mision">Operación {String(mision.id).padStart(2, "0")}{lugar && " · " + lugar}</p>
                    <h3>{mision.nombre}</h3>
                    {mision.descripcion && <p className="descripcion-mision">{mision.descripcion}</p>}
                    <dl className="cifras-mision">
                      <div><dt>Héroes</dt><dd>{mision.minHeroes ?? 2}–{mision.maxHeroes ?? 4}</dd></div>
                      <div><dt>Créditos máx.</dt><dd>{mision.presupuesto}</dd></div>
                      <div><dt>Potencia mín.</dt><dd>{mision.objetivo}</dd></div>
                    </dl>
                    <div className="roles-mision"><span>Necesitas</span>{mision.rolesRequeridos.map((rol) => <strong key={rol}>{rol}</strong>)}</div>
                    <div className="acciones-mision">
                      <Link href={href + "#briefing"}>Ver briefing y requisitos ↗</Link>
                      <Link href={href}>Formar equipo →</Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
