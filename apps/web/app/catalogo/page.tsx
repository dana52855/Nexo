import { PaginacionCatalogo } from "../../components/PaginacionCatalogo";
import { CatalogoCliente } from "../../components/CatalogoCliente";
import { obtenerHeroes } from "../../lib/servicios";
import { interpretarPaginaHeroes } from "../../lib/paginaHeroes";

export const dynamic = "force-dynamic";

type Consulta = Record<string, string | string[] | undefined>;

export default async function Catalogo({ searchParams }: { searchParams: Promise<Consulta> }) {
  const consulta = await searchParams;
  const valor = typeof consulta.pagina === "string" ? Number(consulta.pagina) : 1;
  const pagina = Number.isSafeInteger(valor) && valor > 0 ? valor : 1;
  const datos = interpretarPaginaHeroes(await obtenerHeroes(pagina));

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <p role="status">Página {pagina} · {datos.count} héroes en total</p>
      <p>Los filtros se aplican a los héroes de la página actual.</p>
      <CatalogoCliente heroes={datos.results} />
      <PaginacionCatalogo pagina={pagina} anterior={datos.previous !== null} siguiente={datos.next !== null} />
    </main>
  );
}
