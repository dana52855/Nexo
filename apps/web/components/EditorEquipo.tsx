"use client";

import { useEffect, useId, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { equipoSchema } from "../lib/formulario";
import { erroresPorCampo } from "../lib/erroresFormulario";
import { clasificarFalloEquipo } from "../lib/clienteEquipos";

export type DatosEquipo = z.infer<typeof equipoSchema>;

type Props = {
  inicial?: DatosEquipo;
  integrantesExternos?: number[];
  onGuardar: (datos: DatosEquipo) => Promise<void>;
  onCancelar?: () => void;
  textoBoton?: string;
  ocupado?: boolean;
};

export function EditorEquipo({ inicial, integrantesExternos, onGuardar, onCancelar, textoBoton = "Guardar equipo", ocupado = false }: Props) {
  const uid = useId();
  const bloqueo = useRef(false);
  const { register, control, handleSubmit, setValue, setError, clearErrors,
    formState: { errors, isSubmitting } } = useForm<DatosEquipo>({
    resolver: zodResolver(equipoSchema),
    defaultValues: inicial ?? { nombre: "", integrantes: integrantesExternos ?? [NaN, NaN] },
  });

  useEffect(() => {
    if (integrantesExternos !== undefined) {
      setValue("integrantes", [...integrantesExternos], { shouldValidate: false });
      clearErrors("integrantes");
    }
  }, [integrantesExternos, setValue, clearErrors]);

  async function enviar(datos: DatosEquipo) {
    if (bloqueo.current) return;
    bloqueo.current = true;
    clearErrors("root");
    try {
      const resultado = equipoSchema.safeParse(datos);
      if (!resultado.success) return;
      await onGuardar(resultado.data);
    } catch (error) {
      const fallo = clasificarFalloEquipo(error);
      const mensaje = fallo.tipo === "formato"
        ? "Respuesta inválida: no se pudo confirmar el formato del equipo. Consulta Mis equipos antes de repetir."
        : fallo.tipo === "http" ? `HTTP ${fallo.status}: ${fallo.mensaje}`
        : fallo.tipo === "red" ? `Error de conexión: ${fallo.mensaje}`
        : fallo.mensaje;
      setError("root.servidor", { message: mensaje });
      for (const [campo, mensaje] of Object.entries(erroresPorCampo(error))) {
        if (campo === "nombre" || campo === "integrantes" || /^integrantes\.[0-3]$/.test(campo)) {
          setError(campo as "nombre" | "integrantes" | `integrantes.${number}`, { type: "server", message: mensaje });
        }
      }
    } finally {
      bloqueo.current = false;
    }
  }

  const deshabilitado = ocupado || isSubmitting;

  return (
    <form className="form-rest" onSubmit={evento => { void handleSubmit(enviar)(evento); }} noValidate>
      <label htmlFor={uid + "-nombre"}>Nombre del equipo</label>
      <input id={uid + "-nombre"} {...register("nombre")} disabled={deshabilitado}
        aria-invalid={!!errors.nombre} aria-describedby={errors.nombre ? uid + "-error-nombre" : undefined} />
      {errors.nombre && <p className="error-campo" id={uid + "-error-nombre"} role="alert">{errors.nombre.message}</p>}
      <Controller name="integrantes" control={control} render={({ field }) => (
        <fieldset className="campos-dinamicos" disabled={deshabilitado}>
          <legend>Integrantes (2 a 4 héroes distintos)</legend>
          {field.value.map((id, indice) => {
            const error = errors.integrantes?.[indice]?.message;
            const idCampo = uid + "-integrante-" + indice;
            return (
              <div key={indice} className="campo-dinamico">
                <label htmlFor={idCampo}>Integrante {indice + 1} (ID del héroe)</label>
                <input id={idCampo} name="integrantes" type="number" min="1" step="1"
                  ref={indice === 0 ? field.ref : undefined} onBlur={field.onBlur}
                  value={Number.isFinite(id) ? id : ""}
                  aria-invalid={!!error || !!errors.integrantes?.message}
                  aria-describedby={error ? idCampo + "-error" : errors.integrantes?.message ? uid + "-error-integrantes" : undefined}
                  onChange={evento => field.onChange(field.value.map((actual, i) => i === indice ? evento.target.valueAsNumber : actual))} />
                {error && <p className="error-campo" id={idCampo + "-error"} role="alert">{error}</p>}
                <button type="button" onClick={() => field.onChange(field.value.filter((_, i) => i !== indice))}>Retirar integrante {indice + 1}</button>
              </div>
            );
          })}
          <button type="button" disabled={field.value.length >= 4} onClick={() => field.onChange([...field.value, NaN])}>Añadir integrante</button>
          {errors.integrantes?.message && <p className="error-campo" id={uid + "-error-integrantes"} role="alert">{errors.integrantes.message}</p>}
        </fieldset>
      )} />
      {errors.root?.servidor && <p className="error-campo" role="alert">{errors.root.servidor.message} Si se perdió la conexión, consulta tus equipos antes de repetir.</p>}
      <div className="acciones-rest">
        <button type="submit" disabled={deshabilitado}>{isSubmitting ? "Guardando…" : textoBoton}</button>
        {onCancelar && <button type="button" disabled={deshabilitado} onClick={onCancelar}>Cancelar</button>}
      </div>
      {isSubmitting && <p role="status">Guardando equipo…</p>}
    </form>
  );
}

// Muestra un formulario para crear o editar equipos, valida sus datos y permite guardar los cambios.
