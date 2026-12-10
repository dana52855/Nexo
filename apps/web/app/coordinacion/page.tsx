import { ProteccionCoordinacion } from "../../components/ProteccionCoordinacion";
import { FormularioMision } from "../../components/FormularioMision";
import { obtenerCatalogoValidado } from "../../lib/heroesCatalogo";

export const dynamic = "force-dynamic";

export default async function Coordinacion() {
  const heroes = await obtenerCatalogoValidado();
  const roles = [...new Set(heroes.map(heroe => heroe.rol))];

  return (
    <main className="pagina">
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>
      <ProteccionCoordinacion>
        <FormularioMision roles={roles} />
      </ProteccionCoordinacion>
    </main>
  );
}

//Permite publicar misiones mediante un formulario protegido, utilizando los roles disponibles de los héroes del catálogo.