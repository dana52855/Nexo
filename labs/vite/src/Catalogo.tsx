import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { MAX_HEROES } from "../../../packages/dominio/reclutar";
import { useCatalogo } from "./useCatalogo";
import { useEquipo } from "./EquipoContext";
import { resolverEquipo } from "./equipoGuardado";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { leerFormularioFiltros } from "./filtrosURL";
import type { Filtros } from "./filtrosURL";

type CatalogoProps = {
  url: string;
  filtros: Filtros;
  onFiltros: (filtros: Filtros) => void;
  rolesRequeridos: string[];
  onRequisito: (rol: string, requerido: boolean) => void;
};

export function Catalogo({ url, filtros, onFiltros, rolesRequeridos, onRequisito }: CatalogoProps) {
  const [errorFiltros, setErrorFiltros] = useState("");
  const { carga, heroes, reintentar, cancelarCarga } = useCatalogo(url);
  const { ids, dispatch } = useEquipo();
  const { equipo, faltantes } = resolverEquipo(ids, heroes);
  const ultimoId = ids[ids.length - 1];
  const heroeSeleccionado = equipo.find(heroe => heroe.id === ultimoId);
  const heroesFiltrados = filtrarHeroes(heroes, filtros.nombre)
    .filter(heroe => filtros.rol === "" || heroe.rol === filtros.rol);
  const resumen = resumirEquipo(equipo);
  const rolesDisponibles = [...new Set(heroes.map(heroe => heroe.rol))];
  const cumpleRequisitos = rolesRequeridos.every(rol =>
    equipo.some(heroe => heroe.rol === rol)
  );

  function aplicarFormulario(formulario: HTMLFormElement) {
    try {
      const valores = leerFormularioFiltros(new FormData(formulario));
      if (valores.rol !== "" && !rolesDisponibles.includes(valores.rol) && valores.rol !== filtros.rol) {
        throw new Error("Selecciona un rol del catálogo.");
      }
      onFiltros(valores);
      setErrorFiltros("");
    } catch (error: unknown) {
      setErrorFiltros(error instanceof Error ? error.message : "No pudimos aplicar los filtros.");
    }
  }

  function manejarReclutamiento(heroe: Heroe) {
    dispatch({ tipo: "añadir", id: heroe.id });
  }

  function retirar(id: number) {
    dispatch({ tipo: "retirar", id });
  }

  return (
    <div id="panel-catalogo">
      {carga.estado === "cargando" ? (
        <div>
          <p role="status">Buscando héroes…</p>
          <button type="button" onClick={cancelarCarga}>Cancelar carga</button>
        </div>
      ) : carga.estado === "error" ? (
        <div role="alert">
          <p>{carga.mensaje}</p>
          <button type="button" onClick={reintentar}>
            Reintentar
          </button>
        </div>
      ) : (
        <>
          <section className="equipo" aria-labelledby="titulo-equipo">
            <h2 id="titulo-equipo">Mi equipo</h2>
            <p role="status">{ids.length} de {MAX_HEROES} integrantes{ids.length >= MAX_HEROES ? " · Equipo completo. Retira un héroe para reclutar otro." : ""}</p>
            <p role="status">{heroeSeleccionado ? `Héroe seleccionado: ${heroeSeleccionado.nombre}` : ultimoId === undefined ? "Ningún héroe seleccionado" : `Héroe seleccionado (ID ${ultimoId}) no disponible en el catálogo`}</p>
            {faltantes.length > 0 && <p role="alert">Algunos héroes guardados no están disponibles. Los totales solo incluyen los héroes encontrados; puedes retirar los IDs faltantes.</p>}
            <dl className="resumen-equipo" aria-live="polite">
              <div><dt>{faltantes.length ? "Coste parcial" : "Coste total"}</dt><dd>{resumen.coste} créditos</dd></div>
              <div><dt>{faltantes.length ? "Potencia parcial" : "Potencia"}</dt><dd>{resumen.potencia}</dd></div>
              <div><dt>Roles</dt><dd>{resumen.roles.join(", ") || "Ninguno"}</dd></div>
            </dl>
            {ids.length === 0 ? (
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
                {faltantes.map(id => (
                  <li key={id}>
                    <span>Héroe no disponible (ID {id})</span>
                    <button type="button" onClick={() => retirar(id)} aria-label={`Retirar ID ${id}`}>Retirar</button>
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
                    onChange={evento => onRequisito(rol, evento.target.checked)}
                  />
                  {rol}
                </label>
              ))}
              <p role="status">
                {rolesRequeridos.length === 0
                  ? "Sin requisitos seleccionados."
                  : cumpleRequisitos
                    ? "El equipo cumple todos los roles requeridos."
                    : faltantes.length > 0
                      ? "No se pueden comprobar todos los requisitos: faltan datos de héroes."
                      : "Faltan roles requeridos en el equipo."}
              </p>
            </fieldset>
          </section>

          <h2>{carga.datos.length} héroes disponibles</h2>
          <button type="button" onClick={reintentar}>Recargar catálogo</button>
          <form
            className="buscador filtros-catalogo"
            aria-label="Filtros del catálogo"
            onSubmit={evento => {
              evento.preventDefault();
              aplicarFormulario(evento.currentTarget);
            }}
          >
            <label htmlFor="buscar-heroe">Buscar héroe por nombre</label>
            <input
              id="buscar-heroe"
              name="nombre"
              type="search"
              value={filtros.nombre}
              placeholder="Ej. Bruma"
              onChange={evento => {
                if (evento.currentTarget.form) aplicarFormulario(evento.currentTarget.form);
              }}
            />
            <label htmlFor="filtrar-rol">Rol</label>
            <select id="filtrar-rol" name="rol" value={filtros.rol} onChange={evento => {
                if (evento.currentTarget.form) aplicarFormulario(evento.currentTarget.form);
              }}>
              <option value="">Todos los roles</option>
              {filtros.rol !== "" && !rolesDisponibles.includes(filtros.rol) && (
                <option value={filtros.rol}>{filtros.rol} (no disponible)</option>
              )}
              {rolesDisponibles.map(rol => <option key={rol} value={rol}>{rol}</option>)}
            </select>
            <div className="acciones-filtros">
              <button type="submit">Aplicar filtros</button>
              <button type="button" onClick={() => {
                onFiltros({ nombre: "", rol: "" });
                setErrorFiltros("");
              }}>Limpiar filtros</button>
            </div>
            {errorFiltros && <p role="alert">{errorFiltros}</p>}
          </form>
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
                  reclutado={ids.includes(heroe.id)}
                  equipoCompleto={ids.length >= MAX_HEROES}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
