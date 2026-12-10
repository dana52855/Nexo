"use client";

import { useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./FormularioAcceso.module.css";
import { iniciarSesion, registrarUsuario, type Credenciales } from "../lib/autenticacion";
import { erroresPorCampo } from "../lib/erroresFormulario";
import { useSesion } from "../context/sesion";

const accesoSchema = z.object({
  usuario: z.string().trim().min(1, "Introduce tu alias."),
  clave: z.string().min(1, "Introduce tu clave."),
});

export function FormularioAcceso() {
  const uid = useId();
  const { sesion, guardarSesion } = useSesion();
  const router = useRouter();
  const [registro, setRegistro] = useState(false);
  const bloqueo = useRef(false);
  const { register, handleSubmit, reset, getValues, setError, clearErrors,
    formState: { errors, isSubmitting } } = useForm<Credenciales>({
    resolver: zodResolver(accesoSchema),
    defaultValues: { usuario: "", clave: "" },
  });

  async function enviar(datos: Credenciales) {
    if (bloqueo.current) return;
    bloqueo.current = true;
    clearErrors("root");
    try {
      const validacion = accesoSchema.safeParse(datos);
      if (!validacion.success) return;
      const resultado = await (registro ? registrarUsuario(validacion.data) : iniciarSesion(validacion.data));
      guardarSesion(resultado);
      reset({ usuario: "", clave: "" });
      router.replace("/");
    } catch (fallo) {
      setError("root.servidor", { message: fallo instanceof Error ? fallo.message : "No se pudo completar el acceso." });
      for (const [campo, mensaje] of Object.entries(erroresPorCampo(fallo))) {
        if (campo === "usuario" || campo === "clave") setError(campo, { type: "server", message: mensaje });
      }
    } finally {
      bloqueo.current = false;
    }
  }

  function cambiarModo(nuevoRegistro: boolean) {
    if (isSubmitting || bloqueo.current || registro === nuevoRegistro) return;
    setRegistro(nuevoRegistro);
    reset({ usuario: getValues("usuario"), clave: "" });
  }

  return (
    <section className={styles.tarjeta} aria-labelledby={uid + "-titulo"}>
      <p className={`kicker ${styles.kicker}`}>Acceso a la central</p>
      <h1 id={uid + "-titulo"}>{registro ? "Registrarse" : "Ingresar"}</h1>
      {sesion ? (
        <div className={styles.sesion}>
          <p>Sesión iniciada como {sesion.usuario.usuario}.</p>
          <Link href="/" className="boton-primario">Ir a la campaña</Link>
        </div>
      ) : (
        <>
          <p className={styles.intro}>{registro ? "Crea tu cuenta para guardar equipos y asignarlos a misiones." : "Inicia sesión para guardar equipos y asignarlos a misiones."}</p>
          <div className={styles.modos} role="group" aria-label="Modo de acceso">
            <button type="button" aria-pressed={!registro} disabled={isSubmitting} onClick={() => cambiarModo(false)}>Iniciar sesión</button>
            <button type="button" aria-pressed={registro} disabled={isSubmitting} onClick={() => cambiarModo(true)}>Registrarse</button>
          </div>
          <form className={styles.formulario} onSubmit={evento => { void handleSubmit(enviar)(evento); }} noValidate>
            <div className={styles.campo}>
              <label htmlFor={uid + "-usuario"}>Alias (usuario)</label>
              <input id={uid + "-usuario"} {...register("usuario")} placeholder="tu_alias" autoComplete="username" disabled={isSubmitting}
                aria-invalid={!!errors.usuario} aria-describedby={errors.usuario ? uid + "-error-usuario" : undefined} />
              {errors.usuario && <p className="error-campo" role="alert" id={uid + "-error-usuario"}>{errors.usuario.message}</p>}
            </div>
            <div className={styles.campo}>
              <label htmlFor={uid + "-clave"}>Clave</label>
              <input id={uid + "-clave"} {...register("clave")} type="password" placeholder="••••••••" autoComplete={registro ? "new-password" : "current-password"}
                disabled={isSubmitting} aria-invalid={!!errors.clave} aria-describedby={errors.clave ? uid + "-error-clave" : undefined} />
              {errors.clave && <p className="error-campo" role="alert" id={uid + "-error-clave"}>{errors.clave.message}</p>}
            </div>
            {errors.root?.servidor && <p className="error-campo" role="alert">{errors.root.servidor.message}</p>}
            <button type="submit" className={`boton-primario ${styles.enviar}`} disabled={isSubmitting}>
              {isSubmitting ? registro ? "Registrando…" : "Ingresando…" : registro ? "Registrarme" : "Ingresar"}
            </button>
            {isSubmitting && <p role="status" className={styles.procesando}>Procesando solicitud…</p>}
          </form>
          <p className={styles.nota}>Por seguridad, el token de sesión se conserva únicamente en memoria mientras la pestaña permanece abierta.</p>
        </>
      )}
    </section>
  );
}
