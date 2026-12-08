import { CatalogoCliente } from "../../components/CatalogoCliente";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { apiCatalogo, interpretarHeroes } from "../../lib/heroesCatalogo";

// RSC dinámico: la API se consulta en el servidor por petición.
export const dynamic = "force-dynamic";

export default async function Catalogo() {
  const datos = await cargarCatalogoServidor(apiCatalogo());
  const heroes = interpretarHeroes(datos);

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <p>Consulta en el servidor; filtros interactivos en el navegador.</p>
      <CatalogoCliente heroes={heroes} />
    </main>
  );
}
