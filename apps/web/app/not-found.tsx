import Link from "next/link";

export default function NotFound() {
  return (
    <main className="pagina">
      <h1>Página no encontrada</h1>
      <p>Esta ruta no está disponible.</p>
      <Link href="/">Volver a la campaña</Link>
    </main>
  );
}

//Muestra un mensaje cuando una página no existe y permite regresar a la página principal de Nexo.