import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerHeroe } from "../../../lib/servicios";
import { heroeSchema } from "../../../../../packages/dominio/catalogo";
import { RetratoHeroe } from "../../../components/RetratoHeroe";

type Props = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const numero = Number(id);
  if (!/^[1-9][0-9]*$/.test(id) || !Number.isSafeInteger(numero)) notFound();

  let datos: unknown;
  try {
    datos = await obtenerHeroe(numero);
  } catch (error: unknown) {
    if (error instanceof Error && "status" in error && error.status === 404) notFound();
    throw error;
  }
  if (typeof datos !== "object" || datos === null) throw new Error("Héroe inválido");
  const heroe = datos as Record<string, unknown>;
  if (heroe.id !== numero || typeof heroe.nombre !== "string") throw new Error("Héroe inválido");
  const ficha = heroeSchema.safeParse(datos);
  const estadisticas = [
    ["Rol", heroe.rol],
    ["Coste", heroe.coste],
    ["Fuerza", heroe.fuerza],
    ["Inteligencia", heroe.inteligencia],
    ["Velocidad", heroe.velocidad],
  ];

  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <p className="kicker">Expediente {numero}</p>
      <h1>{heroe.nombre}</h1>
      {ficha.success && <div className="retrato-expediente"><RetratoHeroe heroe={ficha.data} /></div>}
      <dl>
        {estadisticas.map(([etiqueta, valor]) =>
          typeof etiqueta === "string" && (typeof valor === "string" || typeof valor === "number")
            ? <div key={etiqueta}><dt>{etiqueta}</dt><dd>{valor}</dd></div>
            : null
        )}
      </dl>
    </main>
  );
}
