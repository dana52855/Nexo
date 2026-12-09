import type { Heroe } from "../../../packages/dominio/tipos";
import Link from "next/link";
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
      <Link href={`/heroes/${heroe.id}`} className={styles.visual} aria-label={`Ver expediente de ${heroe.nombre}`}>
        <RetratoHeroe heroe={heroe} formato="cuerpo" />
        <span className={styles.badge}>{heroe.rol}</span>
        <span className={styles.expediente}>Ver expediente ↗</span>
      </Link>
      <div className={styles.cuerpo}>
        <div className={styles.identidad}>
          <div>
            <span className={styles.rol}>{heroe.rol}</span>
            <h2 className={styles.nombre}><EnlaceHeroe heroe={heroe} /></h2>
          </div>
          <div className={styles.precio}><strong>{heroe.coste}</strong><span>créditos</span></div>
        </div>
        <div className={styles.estadisticas}>
          {([["Fuerza",heroe.fuerza],["Intelecto",heroe.inteligencia],["Velocidad",heroe.velocidad]] as const).map(([nombre,valor]) =>
            <div key={nombre}><span>{nombre}<b>{valor}</b></span><meter min={0} max={100} value={Math.max(0,Math.min(100,valor))} aria-label={`${nombre} de ${heroe.nombre}`} /></div>
          )}
        </div>
        {onReclutar && (
          <button type="button" className="boton-primario" disabled={seleccionada || equipoCompleto}
            aria-pressed={seleccionada} onClick={() => onReclutar(heroe.id)}>
            {seleccionada ? "Reclutado" : equipoCompleto ? "Equipo completo" : "+ Reclutar agente"}
          </button>
        )}
      </div>
    </li>
  );
}
