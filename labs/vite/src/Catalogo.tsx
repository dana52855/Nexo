import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { MAX_HEROES } from "../../../packages/dominio/reclutar";
import { useCatalogo } from "./useCatalogo";
import { useEquipo } from "./EquipoContext";
import { TarjetaHeroe } from "./TarjetaHeroe";

type CatalogoProps = {
  url: string;
  texto: string;
  onTexto: (texto: string) => void;
  rolesRequeridos: string[];
  onRequisito: (rol: string, requerido: boolean) => void;
};

export function Catalogo({ url, texto, onTexto, rolesRequeridos, onRequisito }: CatalogoProps) {
  const { carga, heroes, reintentar, cancelarCarga } = useCatalogo(url);
  const { estado: { equipo }, dispatch } = useEquipo();
  const heroesFiltrados = filtrarHeroes(heroes, texto);
  const resumen = resumirEquipo(equipo);
  const rolesDisponibles = [...new Set(heroes.map(heroe => heroe.rol))];
  const cumpleRequisitos = rolesRequeridos.every(rol =>
    equipo.some(heroe => heroe.rol === rol)
  );

  function manejarReclutamiento(heroe: Heroe) {
    dispatch({ tipo: "reclutar", heroe });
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
                    : "Faltan roles requeridos en el equipo."}
              </p>
            </fieldset>
          </section>

          <h2>{carga.datos.length} héroes disponibles</h2>
          <button type="button" onClick={reintentar}>Recargar catálogo</button>
          <div className="buscador">
            <label htmlFor="buscar-heroe">Buscar héroe por nombre</label>
            <input
              id="buscar-heroe"
              type="search"
              value={texto}
              placeholder="Ej. Bruma"
              onChange={evento => onTexto(evento.target.value)}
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
    </div>
  );
}
