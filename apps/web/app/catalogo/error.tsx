"use client";

import { useRouter } from "next/navigation";

export default function ErrorCatalogo({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();

  return (
    <main className="pagina">
      <h1>Catálogo</h1>
      <p role="alert">No pudimos cargar el catálogo.</p>
      <button type="button" onClick={() => {
        router.refresh();
        reset();
      }}>Reintentar</button>
    </main>
  );
}





//Muestra un mensaje de error cuando no se puede cargar el catálogo y permite reintentar la carga mediante un botón.