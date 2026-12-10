import { notFound } from "next/navigation";
import { apiCatalogo, interpretarHeroes } from "../../../lib/heroesCatalogo";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";
import { esquemaMisiones } from "../../../lib/misionesCatalogo";
import { FormacionCliente } from "../../../components/FormacionCliente";

type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";

export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  if (!/^[1-9][0-9]*$/.test(id) || !Number.isSafeInteger(misionId)) notFound();
  const datos = await cargarCatalogoServidor(apiCatalogo());
  const heroes = interpretarHeroes(datos);
  const { misiones } = esquemaMisiones.parse(datos);
  return <FormacionCliente misionId={misionId} publicas={misiones} heroes={heroes} />;
}

//Permite formar equipos para una misión específica, validando su identificador, obteniendo los héroes y las misiones desde la API y enviándolos al componente `FormacionCliente`.