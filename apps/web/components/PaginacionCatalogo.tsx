"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function PaginacionCatalogo({ pagina, anterior, siguiente }: {
  pagina: number;
  anterior: boolean;
  siguiente: boolean;
}) {
  const parametros = useSearchParams();

  function enlace(destino: number) {
    const consulta = new URLSearchParams(parametros.toString());
    consulta.set("pagina", String(destino));
    return "/catalogo?" + consulta.toString();
  }

  return (
    <nav aria-label="Paginación del catálogo" className="filtros-rendering">
      {anterior && pagina > 1 && <Link prefetch={false} href={enlace(pagina - 1)}>Página anterior</Link>}
      <span>Página {pagina}</span>
      {siguiente && <Link prefetch={false} href={enlace(pagina + 1)}>Página siguiente</Link>}
    </nav>
  );
}

// Muestra los controles para navegar entre las páginas del catálogo.
