import { useEffect, useState } from "react";
import { cargarMotorPotencia, mediaJS, puntuarConMedia, type MotorPotencia } from "./potenciaWasm";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { MAX_HEROES } from "../../../packages/dominio/reclutar";
import { useCatalogo } from "./useCatalogo";
import { useEquipo } from "./EquipoContext";
import { resolverEquipo } from "./equipoGuardado";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { EstadoCatalogo } from "./EstadoCatalogo";
import { FiltrosCatalogo } from "./FiltrosCatalogo";
import { Aviso, Dialogo } from "./ui";
import type { Filtros } from "./filtrosURL";

type CatalogoProps = {
  url: string;
  filtros: Filtros;
  onFiltros: (filtros: Filtros) => void;
  rolesRequeridos: string[];
  onRequisito: (rol: string, requerido: boolean) => void;
};

export function Catalogo({ url, filtros, onFiltros, rolesRequeridos, onRequisito }: CatalogoProps) {
  const [detalleId, setDetalleId] = useState<number | null>(null);
  const [simularFalloWasm, setSimularFalloWasm] = useState(false);
  const [motorPotencia, setMotorPotencia] = useState<MotorPotencia>({ tipo: "js", media: mediaJS });
  const [cargandoMotor, setCargandoMotor] = useState(true);

  useEffect(() => {
    let vigente = true;
    const ruta = import.meta.env.BASE_URL + (simularFalloWasm ? "potencia-inexistente.wasm" : "potencia.wasm");
    void cargarMotorPotencia(ruta).then(motor => {
      if (vigente) {
        setMotorPotencia(motor);
        setCargandoMotor(false);
      }
    });
    return () => { vigente = false; };
  }, [simularFalloWasm]);
  const { carga, heroes, reintentar, cancelarCarga } = useCatalogo(url);
  const { ids, dispatch } = useEquipo();
  const { equipo, faltantes } = resolverEquipo(ids, heroes);
  const ultimoId = ids[ids.length - 1];
  const heroeSeleccionado = equipo.find(heroe => heroe.id === ultimoId);
  const heroesFiltrados = filtrarHeroes(heroes, filtros.nombre)
    .filter(heroe => filtros.rol === "" || heroe.rol === filtros.rol);
  const resumen = resumirEquipo(equipo);
  const potencia = puntuarConMedia(equipo, motorPotencia.media);
  const detalle = heroesFiltrados.find(heroe => heroe.id === detalleId);
  const rolesDisponibles = [...new Set(heroes.map(heroe => heroe.rol))];
  const cumpleRequisitos = rolesRequeridos.every(rol =>
    equipo.some(heroe => heroe.rol === rol)
  );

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
          <EstadoCatalogo estado="cargando" heroes={[]} onReintentar={reintentar} onSeleccionar={setDetalleId} />
          <button className="boton-primario" type="button" onClick={cancelarCarga}>Cancelar carga</button>
        </div>
      ) : carga.estado === "error" ? (
        <EstadoCatalogo estado="error" heroes={[]} error={carga.mensaje} onReintentar={reintentar} onSeleccionar={setDetalleId} />
      ) : (
        <>
          <section className="equipo superficie" aria-labelledby="titulo-equipo">
            <h2 id="titulo-equipo">Mi equipo</h2>
            <p role="status">{ids.length} de {MAX_HEROES} integrantes{ids.length >= MAX_HEROES ? " · Equipo completo. Retira un héroe para reclutar otro." : ""}</p>
            <p role="status">{heroeSeleccionado ? `Héroe seleccionado: ${heroeSeleccionado.nombre}` : ultimoId === undefined ? "Ningún héroe seleccionado" : `Héroe seleccionado (ID ${ultimoId}) no disponible en el catálogo`}</p>
            {faltantes.length > 0 && <Aviso tipo="error">Algunos héroes guardados no están disponibles. Los totales solo incluyen los héroes encontrados; puedes retirar los IDs faltantes.</Aviso>}
            <dl className="resumen-equipo" aria-live="polite">
              <div><dt>{faltantes.length ? "Coste parcial" : "Coste total"}</dt><dd>{resumen.coste} créditos</dd></div>
              <div><dt>{faltantes.length ? "Potencia parcial" : "Potencia"}</dt><dd>{potencia}</dd></div>
              <div><dt>Roles</dt><dd>{resumen.roles.join(", ") || "Ninguno"}</dd></div>
            </dl>
            <p role="status">
              {cargandoMotor ? "Cargando WebAssembly; calculando con JavaScript…" :
                motorPotencia.tipo === "wasm" ? "Motor de potencia: WebAssembly" :
                "Motor de potencia: JavaScript (fallback)"}
            </p>
            {!cargandoMotor && motorPotencia.motivo && <p>Motivo: {motorPotencia.motivo}</p>}
            <button className="boton-primario" type="button" disabled={cargandoMotor} onClick={() => {
              setMotorPotencia({ tipo: "js", media: mediaJS });
              setCargandoMotor(true);
              setSimularFalloWasm(actual => !actual);
            }}>{simularFalloWasm ? "Volver a cargar WASM" : "Simular fallo de carga WASM"}</button>
            {ids.length === 0 ? (
              <p>Aún no has reclutado héroes.</p>
            ) : (
              <ul className="lista-equipo">
                {equipo.map(heroe => (
                  <li key={heroe.id}>
                    <span>{heroe.nombre} · {heroe.rol}</span>
                    <button className="boton-primario" type="button" onClick={() => retirar(heroe.id)} aria-label={`Retirar a ${heroe.nombre}`}>
                      Retirar
                    </button>
                  </li>
                ))}
                {faltantes.map(id => (
                  <li key={id}>
                    <span>Héroe no disponible (ID {id})</span>
                    <button className="boton-primario" type="button" onClick={() => retirar(id)} aria-label={`Retirar ID ${id}`}>Retirar</button>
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
          <button className="boton-primario" type="button" onClick={reintentar}>Recargar catálogo</button>
          <FiltrosCatalogo filtros={filtros} rolesDisponibles={rolesDisponibles} onFiltros={onFiltros} />
          <p role="status">{heroesFiltrados.length} de {carga.datos.length} héroes</p>
          <h3>Seleccionar héroe</h3>
          <EstadoCatalogo estado="listo" heroes={heroesFiltrados} onReintentar={reintentar} onSeleccionar={setDetalleId} />
          {heroesFiltrados.length > 0 && (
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
      <Dialogo abierto={!!detalle && carga.estado === "listo"} titulo={detalle?.nombre ?? "Detalle del héroe"} onCerrar={() => setDetalleId(null)}>
        {detalle && <TarjetaHeroe heroe={detalle} onReclutar={manejarReclutamiento} reclutado={ids.includes(detalle.id)} equipoCompleto={ids.length >= MAX_HEROES} />}
      </Dialogo>
    </div>
  );
}

// Muestra y gestiona el catálogo de héroes del laboratorio, incluyendo la consulta y los filtros.
