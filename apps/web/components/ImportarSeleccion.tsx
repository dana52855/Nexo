"use client";

import { useId, useState, type FormEvent } from "react";
import { prepararSeleccion, type SeleccionImportada } from "../lib/importarSeleccion";
import { useEquipo } from "../context/equipo";

export function ImportarSeleccion({ disponibles }: { disponibles: readonly number[] }) {
  const uid = useId();
  const { despachar } = useEquipo();
  const [texto, setTexto] = useState("");
  const [revision, setRevision] = useState<SeleccionImportada | null>(null);
  const [aviso, setAviso] = useState("");

  function revisar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setAviso("");
    setRevision(prepararSeleccion(texto, disponibles));
  }

  function confirmar() {
    const resultado = prepararSeleccion(texto, disponibles);
    setRevision(resultado);
    if (!resultado.ok) return;
    despachar({ tipo: "vaciar" });
    for (const id of resultado.ids) despachar({ tipo: "añadir", id });
    setAviso("Selección importada: " + resultado.ids.join(", ") + ".");
    setTexto("");
    setRevision(null);
  }

  return (
    <details>
      <summary>Importar selección de héroes (JSON)</summary>
      <form className="form-rest" onSubmit={revisar}>
        <label htmlFor={uid}>Array de IDs</label>
        <textarea id={uid} rows={3} value={texto} placeholder="[2, 9]"
          onChange={evento => {
            setTexto(evento.target.value);
            setRevision(null);
            setAviso("");
          }} aria-invalid={revision?.ok === false}
          aria-describedby={revision ? uid + "-revision" : undefined} />
        <button type="submit">Revisar selección</button>
        {revision?.ok === false && <p id={uid + "-revision"} role="alert">{revision.error}</p>}
        {revision?.ok === true && (
          <div id={uid + "-revision"}>
            <p role="status">IDs válidos: {revision.ids.join(", ")}. Entradas descartadas: {revision.descartados}.</p>
            <p>Confirmar reemplaza la selección local actual. No guarda ni asigna equipos en la API.</p>
            <button type="button" onClick={confirmar}>Confirmar importación</button>
            {" "}<button type="button" onClick={() => setRevision(null)}>Cancelar</button>
          </div>
        )}
        {aviso && <p role="status">{aviso}</p>}
      </form>
    </details>
  );
}

// Permite importar una selección de héroes al equipo y comunica el resultado de la operación.
