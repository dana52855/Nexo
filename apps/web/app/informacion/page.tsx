import Link from "next/link";

export const dynamic = "force-static";

export default function Informacion() {
  return (
    <main className="pagina">
      <h1>Información de Nexo</h1>
      <p>Nexo es un taller educativo para formar escuadrones de héroes y planificar misiones.</p>
      <p>Esta información es estática: no consulta el catálogo ni depende de la sesión.</p>
      <Link href="/catalogo">Explorar el catálogo</Link>
    </main>
  );
}

//Muestra información estática sobre Nexo sin consultar la API ni depender de la sesión del usuario, y permite acceder al catálogo.