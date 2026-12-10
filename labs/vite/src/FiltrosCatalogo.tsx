import { useState } from "react";
import { leerFormularioFiltros } from "./filtrosURL";
import type { Filtros } from "./filtrosURL";
import { Aviso, Formulario } from "./ui";

export function FiltrosCatalogo({ filtros, rolesDisponibles, onFiltros }: {
  filtros: Filtros;
  rolesDisponibles: string[];
  onFiltros: (filtros: Filtros) => void;
}) {
  const [errorFiltros, setErrorFiltros] = useState("");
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

  return (
    <Formulario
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
              <button className="boton-primario" type="submit">Aplicar filtros</button>
              <button className="boton-primario" type="button" onClick={() => {
                onFiltros({ nombre: "", rol: "" });
                setErrorFiltros("");
              }}>Limpiar filtros</button>
            </div>
            {errorFiltros && <Aviso tipo="error">{errorFiltros}</Aviso>}
          </Formulario>
  );
}

// Muestra los controles para buscar y filtrar los héroes del catálogo.
