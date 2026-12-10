"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./RetratoHeroe.module.css";
import type { Heroe } from "../../../packages/dominio/tipos";

const origen = "https://frontend-ucaldas-yanethm.fly.dev";

function urlDocente(ruta: string) {
  try {
    const url = new URL(ruta, origen);
    return url.origin === origen ? url.href : undefined;
  } catch { return undefined; }
}

export function RetratoHeroe({ heroe, cuerpoCompleto = false }: { heroe: Heroe; cuerpoCompleto?: boolean }) {
  const [fallo, setFallo] = useState<string>();
  const arte = heroe.arte;
  if (!arte) return null;
  const { retrato, columna, fila, columnas, filas } = arte;
  if (![columna, fila, columnas, filas].every(Number.isInteger) ||
      columnas < 1 || filas < 1 || columna < 0 || fila < 0 ||
      columna >= columnas || fila >= filas) return null;
  const original = arte.cuerpoCompleto ? urlDocente(arte.cuerpoCompleto) : undefined;
  const completo = cuerpoCompleto && !!original && fallo !== original;
  const url = completo ? original : urlDocente(retrato);
  if (!url) return null;

  return (
    <div className={completo ? styles.cuerpoCompleto : styles.retrato}>
      <div className={styles.lamina} style={{
        width: `${columnas * 100}%`,
        height: `${filas * 100}%`,
        left: `${-columna * 100}%`,
        top: `${-fila * 100}%`,
      }}>
        <Image key={url} src={url} alt="" fill loading="lazy" unoptimized
          sizes="100vw" onError={completo ? () => setFallo(url) : undefined} />
      </div>
    </div>
  );
}

// Muestra el retrato de un héroe utilizando los recursos gráficos disponibles y sus datos de identificación.
