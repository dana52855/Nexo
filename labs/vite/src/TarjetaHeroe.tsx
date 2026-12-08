import type { Heroe } from "../../../packages/dominio/tipos";

type TarjetaHeroeProps = {
  heroe: Heroe;
  onReclutar: (heroe: Heroe) => void;
};

export function TarjetaHeroe({ heroe, onReclutar }: TarjetaHeroeProps) {
  const arte = heroe.arte;

  return (
    <article>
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
        <button type="button" onClick={() => onReclutar(heroe)}>
          Reclutar
        </button>
      </div>
    </article>
  );
}
