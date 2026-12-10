"use client";

import { useRouter } from "next/navigation";

export default function ErrorHeroe({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  return (
    <main className="pagina">
      <h1>Expediente</h1>
      <p role="alert">No pudimos cargar el héroe.</p>
      <button type="button" onClick={() => { router.refresh(); reset(); }}>Reintentar</button>
    </main>
  );
}

//Muestra un mensaje de error cuando no se puede cargar el expediente de un héroe y permite reintentar la carga mediante un botón.