"use client";

import { useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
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

  if (sesion) return <p>Sesión iniciada como {sesion.usuario.usuario}. <Link href="/">Ir a la campaña</Link>.</p>;

  return (
    <section aria-label="Acceso a Nexo">
      <button type="button" disabled={isSubmitting} onClick={() => {
        setRegistro(actual => !actual);
        reset({ usuario: getValues("usuario"), clave: "" });
      }}>{registro ? "Volver a ingresar" : "Crear una cuenta"}</button>
      <form className="form-rest" onSubmit={evento => { void handleSubmit(enviar)(evento); }} noValidate>
        <h2>{registro ? "Registro" : "Inicio de sesión"}</h2>
        <label htmlFor={uid + "-usuario"}>Alias</label>
        <input id={uid + "-usuario"} {...register("usuario")} autoComplete="username" disabled={isSubmitting}
          aria-invalid={!!errors.usuario} aria-describedby={errors.usuario ? uid + "-error-usuario" : undefined} />
        {errors.usuario && <p className="error-campo" role="alert" id={uid + "-error-usuario"}>{errors.usuario.message}</p>}
        <label htmlFor={uid + "-clave"}>Clave</label>
        <input id={uid + "-clave"} {...register("clave")} type="password" autoComplete={registro ? "new-password" : "current-password"}
          disabled={isSubmitting} aria-invalid={!!errors.clave} aria-describedby={errors.clave ? uid + "-error-clave" : undefined} />
        {errors.clave && <p className="error-campo" role="alert" id={uid + "-error-clave"}>{errors.clave.message}</p>}
        {errors.root?.servidor && <p role="alert">{errors.root.servidor.message}</p>}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? registro ? "Registrando…" : "Ingresando…" : registro ? "Registrarme" : "Ingresar"}
        </button>
        {isSubmitting && <p role="status">Procesando solicitud…</p>}
      </form>
    </section>
  );
}

// Permite ingresar las credenciales del usuario, iniciar sesión mediante la API y controlar la validación, la carga y los errores.
