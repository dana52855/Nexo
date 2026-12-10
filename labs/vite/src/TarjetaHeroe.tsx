import type { Heroe } from "../../../packages/dominio/tipos";

type TarjetaHeroeProps = {
  heroe: Heroe;
  onReclutar: (heroe: Heroe) => void;
  reclutado?: boolean;
  equipoCompleto?: boolean;
};

export function TarjetaHeroe({ heroe, onReclutar, reclutado = false, equipoCompleto = false }: TarjetaHeroeProps) {
  const arte = heroe.arte;
  const estadisticas = {
    Fuerza: heroe.fuerza,
    Inteligencia: heroe.inteligencia,
    Velocidad: heroe.velocidad,
  };

  return (
    <article className="superficie">
      {arte && (
        <div
          className="retrato"
          role="img"
          aria-label={heroe.nombre}
          style={{
            backgroundImage: "url(" + arte.retrato + ")",
            backgroundSize: arte.columnas * 100 + "% " + arte.filas * 100 + "%",
            backgroundPosition:
              (arte.columnas > 1 ? arte.columna / (arte.columnas - 1) * 100 : 0) + "% " +
              (arte.filas > 1 ? arte.fila / (arte.filas - 1) * 100 : 0) + "%",
          }}
        />
      )}
      <div className="ficha">
        <small>{heroe.rol}</small>
        <h3>{heroe.nombre}</h3>
        <p>{heroe.coste} créditos</p>
        <dl className="estadisticas">
          {Object.entries(estadisticas).map(([nombre, valor]) => (
            <div key={nombre}>
              <dt>{nombre}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
        <button className="boton-primario"
          type="button"
          disabled={reclutado || equipoCompleto}
          onClick={() => onReclutar(heroe)}
        >
          {reclutado ? "Reclutado" : equipoCompleto ? "Equipo completo" : "Reclutar"}
        </button>
      </div>
    </article>
  );
}

// Muestra los datos y acciones de cada héroe del catálogo.
