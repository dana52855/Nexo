import type { Heroe } from "../../../packages/dominio/tipos";
import Link from "next/link";
import { RetratoHeroe } from "./RetratoHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
  equipoCompleto?: boolean;
  onReclutar?: (id: number) => void;
};

export function TarjetaHeroe({ heroe, seleccionada = false, equipoCompleto = false, onReclutar }: Props) {
  const stats = [["Fuerza", heroe.fuerza], ["Inteligencia", heroe.inteligencia], ["Velocidad", heroe.velocidad]] as const;
  const especialidad = typeof heroe.faccion === "string" ? heroe.faccion : heroe.faccion?.nombre;
  return (
    <li className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}>
      <Link href={`/heroes/${heroe.id}`} className={styles.visual} aria-label={`Ver expediente de ${heroe.nombre}`}>
        <RetratoHeroe heroe={heroe} cuerpoCompleto />
        <span className={styles.rol}>{heroe.rol}</span>
        <span className={styles.expediente}>Ver expediente ↗</span>
      </Link>
      <div className={styles.cuerpo}>
        <div className={styles.identidad}>
          <div>
            {(especialidad || heroe.poder) && <p className={styles.especialidad}>{especialidad || heroe.poder}</p>}
            <h2 className={styles.nombre}><Link href={`/heroes/${heroe.id}`}>{heroe.nombre}</Link></h2>
          </div>
          <div className={styles.precio}><strong>{heroe.coste}</strong><small>créditos</small></div>
        </div>
        <div className={styles.stats}>
          {stats.map(([nombre, valor]) => <div key={nombre}>
            <div className={styles.cifra}><span>{nombre}</span><strong>{valor}</strong></div>
            <div className={styles.pista} aria-hidden="true"><span style={{ width: `${Math.max(0, Math.min(100, valor))}%` }} /></div>
          </div>)}
        </div>
        {onReclutar && (
          <button type="button" className="boton-primario" disabled={seleccionada || equipoCompleto}
            onClick={() => onReclutar(heroe.id)}>
            {seleccionada ? "Reclutado" : equipoCompleto ? "Equipo completo" : "+ Reclutar agente"}
          </button>
        )}
      </div>
    </li>
  );
}

// Muestra una tarjeta con los datos del héroe y las acciones disponibles para consultar su expediente o reclutarlo.
