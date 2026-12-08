import { useEffect, useRef, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { cargarJSON } from "../../../packages/dominio/cargar";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { reclutar, MAX_HEROES } from "../../../packages/dominio/reclutar";
import { TarjetaHeroe } from "./TarjetaHeroe";

export function App() {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [{ equipo, ultimoId }, setReclutamiento] = useState<{
    equipo: Heroe[];
    ultimoId: number | null;
  }>({ equipo: [], ultimoId: null });
  const [rolesRequeridos, setRolesRequeridos] = useState<string[]>([]);
  const [intento, setIntento] = useState(0);
  const [texto, setTexto] = useState("");
  const [mision, setMision] = useState<Parameters<typeof etiquetaMision>[0]>(undefined);
  const [editor, setEditor] = useState<EstadoCarga<typeof import("./EditorMision").default> | null>(null);

  const controladorCarga = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    controladorCarga.current = controller;
    setCarga({ estado: "cargando" });

    async function cargarCatalogo() {
      try {
        const usarFixture = import.meta.env.DEV &&
          new URLSearchParams(window.location.search).get("fixture") === "catalogo-invalido";
        const url = (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo";
        const datosPendientes: Promise<unknown> = usarFixture
          ? import("./fixtures/catalogo-invalido").then(modulo => modulo.catalogoInvalido)
          : cargarJSON<unknown>(url, controller.signal);

        const [datos, { validarCatalogo }] = await Promise.all([
          datosPendientes,
          import("../../../packages/dominio/catalogo"),
        ]);

        if (!controller.signal.aborted) setCarga(validarCatalogo(datos));
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          controller.abort();
          setCarga({
            estado: "error",
            mensaje: error instanceof Error ? error.message : "No pudimos cargar los héroes",
          });
        }
      } finally {
        if (controladorCarga.current === controller) controladorCarga.current = null;
      }
    }

    void cargarCatalogo();
    return () => {
      controller.abort();
      if (controladorCarga.current === controller) controladorCarga.current = null;
    };
  }, [intento]);

  function cancelarCarga() {
    const controller = controladorCarga.current;
    if (!controller) return;
    controller.abort();
    controladorCarga.current = null;
    setCarga({ estado: "error", mensaje: "Petición cancelada. Puedes reintentar la carga." });
  }

  const heroesFiltrados = carga.estado === "listo"
    ? filtrarHeroes(carga.datos, texto)
    : [];

  const { nombre: nombreMision, presupuesto } = etiquetaMision(mision);
  const EditorMision = editor?.estado === "listo" ? editor.datos : null;
  const resumen = resumirEquipo(equipo);
  const heroeSeleccionado = equipo.find(heroe => heroe.id === ultimoId);
  const rolesDisponibles = carga.estado === "listo"
    ? [...new Set(carga.datos.map(heroe => heroe.rol))]
    : [];
  const cumpleRequisitos = rolesRequeridos.every(rol =>
    equipo.some(heroe => heroe.rol === rol)
  );

  async function abrirEditorMision() {
    setEditor({ estado: "cargando" });
    try {
      const { default: Componente } = await import("./EditorMision");
      setEditor({ estado: "listo", datos: Componente });
    } catch {
      setEditor({ estado: "error", mensaje: "No pudimos cargar el editor de misión. Inténtalo de nuevo." });
    }
  }

  function manejarReclutamiento(heroe: Heroe) {
    setReclutamiento(actual => {
      const nuevoEquipo = reclutar(actual.equipo, heroe);
      return nuevoEquipo === actual.equipo
        ? actual
        : { equipo: nuevoEquipo, ultimoId: heroe.id };
    });
  }

  function retirar(id: number) {
    setReclutamiento(actual => ({
      equipo: actual.equipo.filter(heroe => heroe.id !== id),
      ultimoId: actual.ultimoId === id ? null : actual.ultimoId,
    }));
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

      {carga.estado === "cargando" ? (
        <div>
          <p role="status">Buscando héroes…</p>
          <button type="button" onClick={cancelarCarga}>Cancelar carga</button>
        </div>
      ) : carga.estado === "error" ? (
        <div role="alert">
          <p>{carga.mensaje}</p>
          <button type="button" onClick={() => setIntento(n => n + 1)}>
            Reintentar
          </button>
        </div>
      ) : (
        <>
          <section className="equipo" aria-labelledby="titulo-equipo">
            <h2 id="titulo-equipo">Mi equipo</h2>
            <p role="status">{equipo.length} de {MAX_HEROES} integrantes{equipo.length >= MAX_HEROES ? " · Equipo completo. Retira un héroe para reclutar otro." : ""}</p>
            <dl className="resumen-equipo" aria-live="polite">
              <div><dt>Coste total</dt><dd>{resumen.coste} créditos</dd></div>
              <div><dt>Potencia</dt><dd>{resumen.potencia}</dd></div>
              <div><dt>Roles</dt><dd>{resumen.roles.join(", ") || "Ninguno"}</dd></div>
            </dl>
            {equipo.length === 0 ? (
              <p>Aún no has reclutado héroes.</p>
            ) : (
              <ul className="lista-equipo">
                {equipo.map(heroe => (
                  <li key={heroe.id}>
                    <span>{heroe.nombre} · {heroe.rol}</span>
                    <button type="button" onClick={() => retirar(heroe.id)} aria-label={`Retirar a ${heroe.nombre}`}>
                      Retirar
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <fieldset className="requisitos">
              <legend>Roles requeridos para el equipo</legend>
              <p>Selecciona los roles que quieras exigir en este laboratorio.</p>
              {rolesDisponibles.length === 0 && <p>No hay roles disponibles.</p>}
              {rolesDisponibles.map(rol => (
                <label key={rol}>
                  <input
                    type="checkbox"
                    checked={rolesRequeridos.includes(rol)}
                    onChange={evento => cambiarRequisito(rol, evento.target.checked)}
                  />
                  {rol}
                </label>
              ))}
              <p role="status">
                {rolesRequeridos.length === 0
                  ? "Sin requisitos seleccionados."
                  : cumpleRequisitos
                    ? "El equipo cumple todos los roles requeridos."
                    : "Faltan roles requeridos en el equipo."}
              </p>
            </fieldset>
          </section>

          <h2>{carga.datos.length} héroes disponibles</h2>
          <button type="button" onClick={() => setIntento(n => n + 1)}>Recargar catálogo</button>
          <div className="buscador">
            <label htmlFor="buscar-heroe">Buscar héroe por nombre</label>
            <input
              id="buscar-heroe"
              type="search"
              value={texto}
              placeholder="Ej. Bruma"
              onChange={evento => setTexto(evento.target.value)}
            />
          </div>
          <p role="status">{heroesFiltrados.length} de {carga.datos.length} héroes</p>
          {heroesFiltrados.length === 0 ? (
            <p>No se encontraron héroes.</p>
          ) : (
            <div className="catalogo">
              {heroesFiltrados.map(heroe => (
                <TarjetaHeroe
                  key={heroe.id}
                  heroe={heroe}
                  onReclutar={manejarReclutamiento}
                  reclutado={equipo.some(miembro => miembro.id === heroe.id)}
                  equipoCompleto={equipo.length >= MAX_HEROES}
                />
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
