import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { apiCatalogo, interpretarHeroes } from "../lib/heroesCatalogo";
import { esquemaMisiones } from "../lib/misionesCatalogo";
import { CampanaCliente } from "../components/CampanaCliente";

export const dynamic = "force-dynamic";

export default async function Campana() {
  const datos = await cargarCatalogoServidor(apiCatalogo());
  const heroes = interpretarHeroes(datos);
  const { misiones } = esquemaMisiones.parse(datos);
  return <CampanaCliente publicas={misiones} totalHeroes={heroes.length} />;
}
