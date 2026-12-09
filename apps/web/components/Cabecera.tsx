"use client";

import Link from "next/link";
import styles from "./Cabecera.module.css";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { cerrarSesion } from "../lib/autenticacion";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";

const enlaces = [
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/informacion", texto: "Información" },
  { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
  const ruta = usePathname();
  const { ids } = useEquipo();
  const sala = ruta.startsWith("/formacion/") ? ruta : "/formacion/1";
  const { sesion, limpiarSesion, gestionarErrorPrivado, comprobando, errorSesion, reintentarSesion } = useSesion();
  const router = useRouter();
  const [saliendo, setSaliendo] = useState(false);
  const [errorSalida, setErrorSalida] = useState("");
  const bloqueo = useRef(false);

  async function salir() {
    if (!sesion || bloqueo.current) return;
    const token = sesion.token;
    bloqueo.current = true;
    setSaliendo(true);
    setErrorSalida("");
    try {
      await cerrarSesion(token);
      limpiarSesion(token);
      router.replace("/");
    } catch (error) {
      if (error instanceof Error && "status" in error && error.status === 401) {
        gestionarErrorPrivado(error, token);
        router.replace("/");
      } else {
        setErrorSalida(error instanceof Error ? error.message : "No se pudo cerrar la sesión.");
      }
    } finally {
      bloqueo.current = false;
      setSaliendo(false);
    }
  }
  const actual = (href: string) => (ruta === href ? "page" : undefined);

  return (
    <header className={styles.cabecera}>
      <Link href="/" className={styles.marca}>
        NEXO<span className={styles.submarca}>OPERATIONS NETWORK</span>
      </Link>
      <nav aria-label="Principal">
        <Link href="/" aria-current={actual("/")}>Campaña</Link>
        <Link href={sala} aria-current={ruta.startsWith("/formacion/") ? "page" : undefined}>Sala de mando <b className={styles.contador}>{ids.length}</b></Link>
        {enlaces.map((enlace) => (
          <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace.href)}>
            {enlace.texto}
          </Link>
        ))}
        <a href="https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo" target="_blank" rel="noreferrer">El reto ↗</a>
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      <span className={styles.central}>CENTRAL DE OPERACIONES</span>
      {sesion ? (
        <div className={styles.sesion}>
          <span>{sesion.usuario.usuario}</span>
          <button type="button" className="boton-primario" disabled={saliendo} onClick={salir}>
            {saliendo ? "Saliendo…" : "Salir"}
          </button>
          {saliendo && <p role="status">Cerrando sesión…</p>}
          {errorSalida && <div role="alert">{errorSalida}. Puedes volver a pulsar Salir.</div>}
          {comprobando && <p role="status">Verificando sesión…</p>}
          {errorSesion && <div><p role="alert">{errorSesion}</p><button type="button" onClick={reintentarSesion}>Reintentar verificación</button></div>}
        </div>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
