"use client";

import Link from "next/link";
import styles from "./Cabecera.module.css";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { cerrarSesion } from "../lib/autenticacion";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/formacion/1", texto: "Sala de mando" },
  { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
  const ruta = usePathname();
  const vistaOperaciones = ruta === "/" || ruta.startsWith("/formacion/");
  const { ids } = useEquipo();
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
    <header className={`${styles.cabecera} ${vistaOperaciones ? styles.operaciones : ""} ${ruta.startsWith("/formacion/") ? "tema-formacion" : ""}`}>
      <Link href="/" className={styles.marca}>
        NEXO<span className={styles.submarca}>OPERATIONS NETWORK</span>
      </Link>
      <nav aria-label="Principal">
        {enlaces.filter(enlace => !vistaOperaciones || sesion || enlace.href === "/" || enlace.href === "/formacion/1").map((enlace) => (
          <Link key={enlace.href} href={enlace.href} aria-current={enlace.href === "/formacion/1" && ruta.startsWith("/formacion/") ? "page" : actual(enlace.href)}>
            {enlace.texto}{enlace.href === "/formacion/1" && <span className={styles.contador}> {ids.length}</span>}
          </Link>
        ))}
        <a href="https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo">El reto ↗</a>
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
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
      ) : vistaOperaciones ? (
        <span className={styles.central}>Central en línea</span>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
