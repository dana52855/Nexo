"use client";

export default function ErrorPagina({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="pagina">
      <h1>Ocurrió un error</h1>
      <p role="alert">No pudimos cargar esta página.</p>
      <button type="button" onClick={reset}>Reintentar</button>
    </main>
  );
}
