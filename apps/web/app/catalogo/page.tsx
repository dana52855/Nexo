import Link from "next/link";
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

  function enlace(destino: number) {
    const params = new URLSearchParams();
    for (const clave of ["nombre", "rol", "q"]) {
      const texto = consulta[clave];
      if (typeof texto === "string" && texto) params.set(clave, texto);
    }
    params.set("pagina", String(destino));
    return "/catalogo?" + params.toString();
  }

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <p role="status">Página {pagina} · {datos.count} héroes en total</p>
      <p>Los filtros se aplican a los héroes de la página actual.</p>
      <CatalogoCliente heroes={datos.results} />
      <nav aria-label="Paginación del catálogo" className="filtros-rendering">
        {datos.previous !== null && pagina > 1 && <Link prefetch={false} href={enlace(pagina - 1)}>Página anterior</Link>}
        <span>Página {pagina}</span>
        {datos.next !== null && <Link prefetch={false} href={enlace(pagina + 1)}>Página siguiente</Link>}
      </nav>
    </main>
  );
}
