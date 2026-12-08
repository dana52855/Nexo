import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { EnlaceHeroe } from "../../components/EnlaceHeroe";
import { Pendiente } from "../../components/Pendiente";

// Catálogo completo. Componente de servidor: carga los datos y pasa los héroes a un
// componente cliente que filtra.
export default function Catalogo() {
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo />
      <section aria-labelledby="titulo-navegacion">
        <h2 id="titulo-navegacion">Ejemplo de navegación</h2>
        <p>Dato de prueba del paso 15; el catálogo real se conecta en el paso 16.</p>
        <ul><li><EnlaceHeroe heroe={{ id: 73, nombre: "Órbita" }} /></li></ul>
      </section>
      <Pendiente pasos={[16, 17, 25]} titulo="Lista de héroes">
        Carga los 18 héroes (cargarCatalogoServidor o recorriendo las páginas con obtenerHeroes) y
        dibuja {"heroes.map((heroe) => <TarjetaHeroe key={heroe.id} heroe={heroe} />)"}. Usa la caché
        del paso 25 para no repetir peticiones.
      </Pendiente>
    </main>
  );
}
