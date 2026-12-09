import Image from "next/image";
import styles from "./RetratoHeroe.module.css";
import type { Heroe } from "../../../packages/dominio/tipos";

export function RetratoHeroe({ heroe }: { heroe: Heroe }) {
  const arte = heroe.arte;
  if (!arte) return null;
  const { retrato, columna, fila, columnas, filas } = arte;
  if (![columna, fila, columnas, filas].every(Number.isInteger) ||
      columnas < 1 || filas < 1 || columna < 0 || fila < 0 ||
      columna >= columnas || fila >= filas) return null;

  let url: URL;
  try {
    url = new URL(retrato, "https://frontend-ucaldas-yanethm.fly.dev");
  } catch {
    return null;
  }
  // Solo el origen público docente; no permitir URLs arbitrarias en el optimizador.
  if (url.origin !== "https://frontend-ucaldas-yanethm.fly.dev") return null;

  return (
    <div className={styles.retrato}>
      <div className={styles.lamina} style={{
        width: `${columnas * 100}%`,
        height: `${filas * 100}%`,
        left: `${-columna * 100}%`,
        top: `${-fila * 100}%`,
      }}>
        <Image src={url.href} alt="" fill loading="lazy"
          sizes={`(max-width: 600px) ${columnas * 100}vw, ${columnas * 320}px`} />
      </div>
    </div>
  );
}
