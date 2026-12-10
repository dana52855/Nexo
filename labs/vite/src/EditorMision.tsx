import type { etiquetaMision } from "../../../packages/dominio/etiqueta";

type DatosMision = Parameters<typeof etiquetaMision>[0];

type EditorMisionProps = {
  mision: DatosMision;
  onCambiar: (mision: DatosMision) => void;
};

export default function EditorMision({ mision, onCambiar }: EditorMisionProps) {
  return (
    <fieldset className="editor-mision">
      <legend>Editar misión local</legend>
      <p>Los campos ausentes usan valores predeterminados. Un nombre vacío y un presupuesto cero se conservan.</p>
      <label htmlFor="nombre-mision">Nombre de la misión</label>
      <input
        id="nombre-mision"
        value={mision?.nombre ?? ""}
        placeholder="Sin misión"
        onChange={evento => onCambiar({ ...mision, nombre: evento.target.value })}
      />
      <label htmlFor="presupuesto-mision">Presupuesto (créditos)</label>
      <input
        id="presupuesto-mision"
        type="number"
        min="0"
        step="any"
        value={mision?.presupuesto ?? ""}
        placeholder="100"
        onChange={evento => {
          const { value, valueAsNumber } = evento.currentTarget;
          if (value === "") {
            onCambiar({ ...mision, presupuesto: null });
          } else if (Number.isFinite(valueAsNumber) && valueAsNumber >= 0) {
            onCambiar({ ...mision, presupuesto: valueAsNumber });
          }
        }}
      />
      <button className="boton-primario" type="button" onClick={() => onCambiar(undefined)}>
        Restablecer misión
      </button>
    </fieldset>
  );
}

// Muestra los controles para editar la información de una misión.
