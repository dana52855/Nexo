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

//Muestra un mensaje de error cuando una página no se puede cargar y permite reintentar mediante la función `reset()`.
