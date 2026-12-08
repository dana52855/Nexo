import Link from "next/link";
import { notFound } from "next/navigation";
import { rutaHeroe } from "../../../components/EnlaceHeroe";
import { Pendiente } from "../../../components/Pendiente";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. La ruta debe funcionar al abrirla o recargarla directamente.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const numero = Number(id);
  if (!/^[1-9][0-9]*$/.test(id) || !Number.isInteger(numero)) notFound();
  try {
    rutaHeroe(numero);
  } catch {
    notFound();
  }
  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <h1>Expediente {id}</h1>
      <Pendiente pasos={[17, 5]} titulo="Datos del héroe">
        Consulta obtenerHeroe(Number(id)) (paso 17). Si la API responde 404, llama a notFound() de next/navigation. Los IDs inválidos ya se rechazan en el paso 15. Muestra
        retrato, rol, coste y las estadísticas recorriendo el objeto (paso 5).
      </Pendiente>
    </main>
  );
}
