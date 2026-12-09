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
