import { CatalogoPagina } from "../../components/CatalogoPagina";
import { obtenerPaginaPublica } from "../../lib/catalogoPublico";

export const dynamic = "force-dynamic";

type Consulta = Record<string, string | string[] | undefined>;

export default async function Catalogo({ searchParams }: { searchParams: Promise<Consulta> }) {
  const consulta = await searchParams;
  const valor = typeof consulta.pagina === "string" ? Number(consulta.pagina) : 1;
  const pagina = Number.isSafeInteger(valor) && valor > 0 ? valor : 1;
  const datos = await obtenerPaginaPublica(pagina);
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <CatalogoPagina key={pagina} pagina={pagina} inicial={datos} />
    </main>
  );
}
