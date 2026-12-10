import { notFound } from "next/navigation";
import { z } from "zod";
import { obtenerHeroe } from "../../../lib/servicios";
import { heroeSchema } from "../../../../../packages/dominio/catalogo";
import { ExpedienteCliente } from "../../../components/ExpedienteCliente";

type Props = { params: Promise<{ id: string }> };
const expedienteSchema = heroeSchema.extend({ descripcion: z.string().optional() });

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

  const heroe = expedienteSchema.parse(datos);
  if (heroe.id !== numero) throw new Error("Héroe inválido");
  return <ExpedienteCliente heroe={heroe} />;
}

//Obtiene el expediente de un héroe mediante su identificador, valida los datos con Zod, controla los errores y muestra su información mediante el componente `ExpedienteCliente`.