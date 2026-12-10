export type EstadoCatalogoProps = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};

export function EstadoCatalogo(props: EstadoCatalogoProps) {
  if (props.estado === "cargando") {
    return <p role="status">Cargando héroes…</p>;
  }

  if (props.estado === "error") {
    return (
      <div className="aviso aviso-error">
        <p role="alert">{props.error}</p>
        <button className="boton-primario" type="button" onClick={() => props.onReintentar()}>
          Reintentar
        </button>
      </div>
    );
  }

  if (props.heroes.length === 0) {
    return <p role="status">Sin héroes</p>;
  }

  return (
    <ul className="lista-seleccion">
      {props.heroes.map(heroe => (
        <li key={heroe.id}>
          <button className="boton-primario" type="button" onClick={() => props.onSeleccionar(heroe.id)}>
            {heroe.nombre}
          </button>
        </li>
      ))}
    </ul>
  );
}

// Representa los estados de carga, error y disponibilidad del catálogo.
