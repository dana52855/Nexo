import Link from "next/link";
import { CatalogoPagina } from "../../components/CatalogoPagina";
import { obtenerCatalogoCompleto } from "../../lib/catalogoPublico";

export const dynamic = "force-dynamic";

export default async function Catalogo() {
  const datos = await obtenerCatalogoCompleto();
  return (
    <main className="pagina vista-catalogo">
      <p className="kicker">Arsenal de héroes</p>
      <div className="cabecera-catalogo">
        <h1>Catálogo</h1>
        <p>Explora los {datos.count} agentes disponibles, consulta sus expedientes o recluta tu escuadrón antes de abrir una misión.</p>
        <Link href="/formacion/1" className="boton-primario">Ir a formación →</Link>
      </div>
      <CatalogoPagina inicial={datos} />
    </main>
  );
}

//Obtiene y muestra el catálogo completo de héroes disponibles, permitiendo explorar sus expedientes y acceder a la formación de equipos.