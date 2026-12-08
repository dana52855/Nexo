import { useState } from "react";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { Catalogo } from "./Catalogo";
import { EquipoProvider, useEquipo } from "./EquipoContext";

const urlCatalogo = (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo";

export function App() {
  return (
    <EquipoProvider>
      <Laboratorio />
    </EquipoProvider>
  );
}

function Laboratorio() {
  const { estado: { equipo, ultimoId } } = useEquipo();
  const [rolesRequeridos, setRolesRequeridos] = useState<string[]>([]);
  const [texto, setTexto] = useState("");
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);
  const [mision, setMision] = useState<Parameters<typeof etiquetaMision>[0]>(undefined);
  const [editor, setEditor] = useState<EstadoCarga<typeof import("./EditorMision").default> | null>(null);
  const { nombre: nombreMision, presupuesto } = etiquetaMision(mision);
  const EditorMision = editor?.estado === "listo" ? editor.datos : null;
  const heroeSeleccionado = equipo.find(heroe => heroe.id === ultimoId);

  async function abrirEditorMision() {
    setEditor({ estado: "cargando" });
    try {
      const { default: Componente } = await import("./EditorMision");
      setEditor({ estado: "listo", datos: Componente });
    } catch {
      setEditor({ estado: "error", mensaje: "No pudimos cargar el editor de misión. Inténtalo de nuevo." });
    }
  }

  function cambiarRequisito(rol: string, requerido: boolean) {
    setRolesRequeridos(actual => requerido
      ? actual.includes(rol) ? actual : [...actual, rol]
      : actual.filter(item => item !== rol));
  }

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO · Reclutamiento</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>

      <p role="status">
        {heroeSeleccionado
          ? `Héroe seleccionado: ${heroeSeleccionado.nombre}`
          : "Ningún héroe seleccionado"}
      </p>

      <section className="equipo" aria-labelledby="titulo-mision">
        <h2 id="titulo-mision">Misión actual</h2>
        <p>Configuración local de práctica; no modifica las misiones del servidor.</p>
        <dl className="resumen-equipo" aria-live="polite">
          <div><dt>Nombre</dt><dd>{nombreMision === "" ? <em>Nombre vacío (se conserva)</em> : nombreMision}</dd></div>
          <div><dt>Presupuesto</dt><dd>{presupuesto} créditos</dd></div>
        </dl>
        <button
          type="button"
          aria-controls="panel-editor-mision"
          aria-expanded={editor?.estado === "listo"}
          disabled={editor?.estado === "cargando"}
          onClick={() => {
            if (editor?.estado === "listo") setEditor(null);
            else void abrirEditorMision();
          }}
        >
          {editor?.estado === "listo" ? "Cerrar editor" : editor?.estado === "cargando" ? "Cargando editor…" : editor?.estado === "error" ? "Reintentar editor" : "Editar misión"}
        </button>
        <div id="panel-editor-mision">
          {editor?.estado === "cargando" && <p role="status">Cargando editor de misión…</p>}
          {editor?.estado === "error" && <p role="alert">{editor.mensaje}</p>}
          {EditorMision && <EditorMision mision={mision} onCambiar={setMision} />}
        </div>
      </section>

      <section aria-labelledby="titulo-catalogo">
        <h2 id="titulo-catalogo">Catálogo</h2>
        <button
          type="button"
          aria-expanded={mostrarCatalogo}
          aria-controls="contenedor-catalogo"
          onClick={() => setMostrarCatalogo(actual => !actual)}
        >
          {mostrarCatalogo ? "Desmontar catálogo" : "Montar catálogo"}
        </button>
        <div id="contenedor-catalogo">
          {mostrarCatalogo ? (
            <Catalogo
              url={urlCatalogo}
              texto={texto}
              onTexto={setTexto}
              rolesRequeridos={rolesRequeridos}
              onRequisito={cambiarRequisito}
            />
          ) : (
            <p role="status">Catálogo desmontado. Las cargas pendientes se cancelan; tu equipo se conserva.</p>
          )}
        </div>
      </section>
    </main>
  );
}
