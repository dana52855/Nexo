import { useState } from "react";
import "./style.css";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { Catalogo } from "./Catalogo";
import { EstadoCatalogo } from "./EstadoCatalogo";
import { Aviso } from "./ui";
import { EquipoProvider, useEquipo } from "./EquipoContext";
import { useBusquedaURL } from "./useBusquedaURL";
import { MAX_HEROES } from "../../../packages/dominio/reclutar";

const urlCatalogo = (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo";

export function App() {
  return (
    <EquipoProvider>
      <Laboratorio />
    </EquipoProvider>
  );
}

function Laboratorio() {
  const { ids, dispatch, guardado } = useEquipo();
  const [rolesRequeridos, setRolesRequeridos] = useState<string[]>([]);
  const { filtros, cambiarFiltros } = useBusquedaURL();
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);
  const [ejemplo, setEjemplo] = useState<"cargando" | "error" | "vacio" | "lista">("lista");
  const [seleccionEjemplo, setSeleccionEjemplo] = useState<number | null>(null);
  const [mision, setMision] = useState<Parameters<typeof etiquetaMision>[0]>(undefined);
  const [editor, setEditor] = useState<EstadoCarga<typeof import("./EditorMision").default> | null>(null);
  const { nombre: nombreMision, presupuesto } = etiquetaMision(mision);
  const EditorMision = editor?.estado === "listo" ? editor.datos : null;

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
        <p className="kicker">RETO 04 / MI LABORATORIO</p>
        <h1>NEXO · Reclutamiento</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>

      <section className="equipo superficie" aria-labelledby="titulo-guardado">
        <h2 id="titulo-guardado">Equipo guardado</h2>
        <p role="status">{ids.length} de {MAX_HEROES} integrantes seleccionados.</p>
        {guardado === true && <p role="status">Cambios guardados automáticamente en este navegador.</p>}
        {guardado === false && <Aviso tipo="error">No se pudo guardar el equipo. Los cambios se conservan solo durante esta sesión.</Aviso>}
        <button className="boton-primario" type="button" disabled={ids.length === 0} onClick={() => dispatch({ tipo: "vaciar" })}>
          Vaciar equipo
        </button>
      </section>

      <section className="equipo superficie tema-formacion" aria-labelledby="titulo-mision">
        <h2 id="titulo-mision">Misión actual</h2>
        <p>Configuración local de práctica; no modifica las misiones del servidor.</p>
        <dl className="resumen-equipo" aria-live="polite">
          <div><dt>Nombre</dt><dd>{nombreMision === "" ? <em>Nombre vacío (se conserva)</em> : nombreMision}</dd></div>
          <div><dt>Presupuesto</dt><dd>{presupuesto} créditos</dd></div>
        </dl>
        <button className="boton-primario"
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

      <details className="equipo superficie">
        <summary>Demostración de estados UI (datos de prueba)</summary>
        <label htmlFor="estado-demo">Estado del catálogo</label>
        <select id="estado-demo" value={ejemplo} onChange={evento => {
          const valor = evento.target.value;
          if (valor === "cargando" || valor === "error" || valor === "vacio" || valor === "lista") {
            setEjemplo(valor);
            setSeleccionEjemplo(null);
          }
        }}>
          <option value="cargando">Cargando</option>
          <option value="error">Error</option>
          <option value="vacio">Vacío</option>
          <option value="lista">Lista</option>
        </select>
        <EstadoCatalogo
          estado={ejemplo === "vacio" || ejemplo === "lista" ? "listo" : ejemplo}
          heroes={ejemplo === "lista" ? [{ id: 37, nombre: "Raíz" }] : []}
          error="Error de ejemplo al cargar"
          onReintentar={() => setEjemplo("lista")}
          onSeleccionar={setSeleccionEjemplo}
        />
        {seleccionEjemplo !== null && <Aviso>ID seleccionado: {seleccionEjemplo}</Aviso>}
      </details>

      <section aria-labelledby="titulo-catalogo">
        <h2 id="titulo-catalogo">Catálogo</h2>
        <p>Consulta serializada: <code className="consulta-filtros">{serializarFiltros(filtros.nombre, filtros.rol)}</code></p>
        <button className="boton-primario"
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
              filtros={filtros}
              onFiltros={cambiarFiltros}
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

// Organiza la interfaz principal del laboratorio de Nexo con React y Vite.
