"use client";

import { useId, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { misionSchema, publicarMision, type DatosMision } from "../lib/misionFormulario";
import { erroresPorCampo } from "../lib/erroresFormulario";
import { useSesion } from "../context/sesion";

export function FormularioMision({ roles }: { roles: string[] }) {
  const uid = useId();
  const { sesion, gestionarErrorPrivado } = useSesion();
  const [resultado, setResultado] = useState("");
  const bloqueo = useRef(false);
  const { register, control, handleSubmit, reset, setError, clearErrors,
    formState: { errors, isSubmitting } } = useForm<DatosMision>({
    resolver: zodResolver(misionSchema),
    defaultValues: { nombre: "", lugar: "", presupuesto: 100, objetivo: 1, rolesRequeridos: [] },
  });
  async function enviar(datos: DatosMision) {
    if (!sesion || sesion.usuario.rol !== "coordinador" || bloqueo.current) return;
    bloqueo.current = true;
    clearErrors("root");
    setResultado("");
    try {
      const validacion = misionSchema.safeParse(datos);
      if (!validacion.success) return;
      if (validacion.data.rolesRequeridos.some(rol => !roles.includes(rol))) {
        setError("rolesRequeridos", { message: "Selecciona roles disponibles en el catálogo." });
        return;
      }
      const respuesta = await publicarMision(sesion.token, validacion.data);
      const nombre = respuesta && typeof respuesta === "object" && "nombre" in respuesta && typeof respuesta.nombre === "string"
        ? respuesta.nombre : validacion.data.nombre;
      setResultado("Misión publicada: " + nombre);
      reset();
    } catch (error) {
      gestionarErrorPrivado(error, sesion.token);
      setError("root.servidor", { message: error instanceof Error ? error.message : "No se pudo publicar la misión." });
      for (const [campo, mensaje] of Object.entries(erroresPorCampo(error))) {
        if (["nombre", "lugar", "presupuesto", "objetivo", "rolesRequeridos"].includes(campo)) {
          setError(campo as keyof DatosMision, { type: "server", message: mensaje });
        }
      }
    } finally {
      bloqueo.current = false;
    }
  }

  return (
    <form className="form-rest" onSubmit={evento => { void handleSubmit(enviar)(evento); }} noValidate>
      {(["nombre", "lugar", "presupuesto", "objetivo"] as const).map(campo => {
        const numerico = campo === "presupuesto" || campo === "objetivo";
        const id = uid + "-" + campo;
        const error = errors[campo]?.message;
        return (
          <div className="campo-dinamico" key={campo}>
            <label htmlFor={id}>{campo === "nombre" ? "Nombre de la misión" : campo === "lugar" ? "Lugar" : campo === "presupuesto" ? "Presupuesto (1–1000)" : "Objetivo (1–400)"}</label>
            <input id={id} type={numerico ? "number" : "text"} {...register(campo, { valueAsNumber: numerico })}
              min={numerico ? 1 : undefined} max={campo === "presupuesto" ? 1000 : campo === "objetivo" ? 400 : undefined}
              disabled={isSubmitting} aria-invalid={!!error} aria-describedby={error ? id + "-error" : undefined} />
            {error && <p className="error-campo" id={id + "-error"} role="alert">{error}</p>}
          </div>
        );
      })}
      <Controller name="rolesRequeridos" control={control} render={({ field }) => (
        <fieldset disabled={isSubmitting} className="campos-dinamicos">
          <legend>Roles requeridos</legend>
          {roles.length === 0 && <p>No hay roles disponibles en el catálogo.</p>}
          {roles.map((rol, i) => <label key={rol} className="rol-formulario">
            <input type="checkbox" checked={field.value.includes(rol)} ref={i === 0 ? field.ref : undefined}
              onBlur={field.onBlur} aria-describedby={errors.rolesRequeridos?.message ? uid + "-error-roles" : undefined}
              onChange={evento => field.onChange(evento.target.checked ? [...field.value, rol] : field.value.filter(item => item !== rol))} />
            {rol}
          </label>)}
          {errors.rolesRequeridos?.message && <p className="error-campo" id={uid + "-error-roles"} role="alert">{errors.rolesRequeridos.message}</p>}
        </fieldset>
      )} />
      {errors.root?.servidor && <p className="error-campo" role="alert">{errors.root.servidor.message}</p>}
      <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Publicando…" : "Publicar misión"}</button>
      {resultado && <p role="status">{resultado}</p>}
    </form>
  );
}

// Permite publicar una misión mediante un formulario que valida sus requisitos y envía los datos a la API.
