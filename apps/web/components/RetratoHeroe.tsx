import Image from "next/image";
import styles from "./RetratoHeroe.module.css";
import type { Heroe } from "../../../packages/dominio/tipos";
import { resolverArte } from "../lib/arteNexo";

export function RetratoHeroe({ heroe, formato = "retrato" }: {
  heroe: Pick<Heroe, "nombre" | "arte">;
  formato?: "retrato" | "cuerpo";
}) {
  const arte = resolverArte(heroe, formato);
  if (!arte) return <div className={styles.retrato} aria-label={`Imagen no disponible de ${heroe.nombre}`}><span className={styles.inicial}>{heroe.nombre.slice(0, 1)}</span></div>;
  const { src, columna, fila, columnas, filas } = arte;

  return (
    <div className={`${styles.retrato} ${arte.formato === "cuerpo" ? styles.cuerpo : ""}`}>
      <div className={styles.lamina} style={{
        width: `${columnas * 100}%`,
        height: `${filas * 100}%`,
        left: `${-columna * 100}%`,
        top: `${-fila * 100}%`,
      }}>
        <Image src={src} alt="" fill unoptimized loading="lazy"
          sizes="(max-width: 600px) 100vw, 320px" />
      </div>
    </div>
  );
}
