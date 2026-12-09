import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { RetratoHeroe } from "./RetratoHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
  equipoCompleto?: boolean;
  onReclutar?: (id: number) => void;
};

export function TarjetaHeroe({ heroe, seleccionada = false, equipoCompleto = false, onReclutar }: Props) {
  return (
    <li className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}>
      <RetratoHeroe heroe={heroe} />
      <div className={styles.cuerpo}>
        <span className={styles.rol}>{heroe.rol}</span>
        <h2 className={styles.nombre}><EnlaceHeroe heroe={heroe} /></h2>
        <span>{heroe.coste} créditos</span>
        {onReclutar && (
          <button type="button" className="boton-primario" disabled={seleccionada || equipoCompleto}
            onClick={() => onReclutar(heroe.id)}>
            {seleccionada ? "Reclutado" : equipoCompleto ? "Equipo completo" : "Reclutar"}
          </button>
        )}
      </div>
    </li>
  );
}
