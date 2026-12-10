"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useSesion } from "../context/sesion";
import { asignarEquipo } from "../lib/consultas";
import { listarEquiposTipados } from "../lib/clienteEquipos";
import { listarAsignaciones } from "../lib/operaciones";
import { interpretarAsignacion, interpretarAsignaciones, type Asignacion } from "../lib/respuestaMision";
import type { Equipo } from "../lib/respuestaEquipo";

function AsignadorPrivado({ token, misionId, revisionEquipos }: { token: string; misionId: number; revisionEquipos: number }) {
  const { gestionarErrorPrivado } = useSesion();
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
  const [equipoId, setEquipoId] = useState("");
  const [intento, setIntento] = useState(0);
  const [cargaTerminada, setCargaTerminada] = useState<{ intento: number; revision: number } | null>(null);
  const cargando = cargaTerminada?.intento !== intento || cargaTerminada?.revision !== revisionEquipos;
  const [asignando, setAsignando] = useState(false);
  const [errorCarga, setErrorCarga] = useState("");
  const [errorAsignar, setErrorAsignar] = useState("");
  const [confirmada, setConfirmada] = useState<Asignacion | null>(null);
  const bloqueo = useRef(false);

  useEffect(() => {
    let vigente = true;
    async function cargar() {
      try {
        const [listaEquipos, listaAsignaciones] = await Promise.all([
          listarEquiposTipados(token), listarAsignaciones(token),
        ]);
        const datos = interpretarAsignaciones(listaAsignaciones);
        if (vigente) {
          setEquipos(listaEquipos);
          setAsignaciones(datos.filter(item => item.misionId === misionId));
          setErrorCarga("");
        }
      } catch (error) {
        if (vigente) {
          gestionarErrorPrivado(error, token);
          setErrorCarga(error instanceof Error ? error.message : "No se pudieron cargar los recursos.");
        }
      } finally {
        if (vigente) setCargaTerminada({ intento, revision: revisionEquipos });
      }
    }
    void cargar();
    return () => { vigente = false; };
  }, [token, misionId, intento, revisionEquipos, gestionarErrorPrivado]);

  function recargar() {
    setErrorCarga("");
    setIntento(n => n + 1);
  }

  const seleccionado = equipos.find(equipo => String(equipo.id) === equipoId);
  const yaAsignado = seleccionado !== undefined && (
    asignaciones.some(item => item.equipoId === seleccionado.id) ||
    confirmada?.equipoId === seleccionado.id
  );

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (bloqueo.current || cargando || errorCarga || !seleccionado || yaAsignado) return;
    bloqueo.current = true;
    setAsignando(true);
    setErrorAsignar("");
    try {
      const input = { equipoId: seleccionado.id, misionId };
      const datos: unknown = await asignarEquipo(token, input);
      const asignacion = interpretarAsignacion(datos);
      if (asignacion.equipoId !== input.equipoId || asignacion.misionId !== input.misionId) {
        throw new Error("La asignación recibida no coincide con la solicitud.");
      }
      setConfirmada(asignacion);
    } catch (error) {
      gestionarErrorPrivado(error, token);
      setErrorAsignar(error instanceof Error ? error.message : "No se pudo confirmar la asignación.");
    } finally {
      // Incluso tras un error de red, consultar antes de repetir la escritura.
      recargar();
      bloqueo.current = false;
      setAsignando(false);
    }
  }

  return (
    <section aria-labelledby="titulo-asignar">
      <h3 id="titulo-asignar">Asignar equipo a la misión {misionId}</h3>
      <form className="form-rest" onSubmit={enviar}>
        <label>Equipo guardado
          <select value={equipoId} onChange={evento => {
            setEquipoId(evento.target.value);
            setErrorAsignar("");
          }} disabled={cargando || asignando || !!errorCarga} required>
            <option value="">Selecciona un equipo</option>
            {equipos.map(equipo => <option key={equipo.id} value={equipo.id}>{equipo.nombre}</option>)}
          </select>
        </label>
        {yaAsignado && <p>Este equipo ya está asignado a la misión.</p>}
        <button type="submit" disabled={cargando || asignando || !!errorCarga || !seleccionado || yaAsignado}>
          {asignando ? "Asignando…" : errorAsignar ? "Reintentar asignación" : "Asignar"}
        </button>
      </form>
      {cargando && <p role="status">Actualizando equipos y asignaciones…</p>}
      {errorCarga && <p role="alert">{errorCarga}</p>}
      {errorAsignar && <p role="alert">{errorAsignar}. Revisa la lista actualizada antes de repetir.</p>}
      {confirmada && <p role="status">Asignación confirmada (ID {confirmada.id}) para el equipo {confirmada.equipoId}.</p>}
      {!cargando && !errorCarga && equipos.length === 0 && <p>Guarda un equipo primero.</p>}
      <h4>Asignaciones de esta misión</h4>
      {!cargando && !errorCarga && asignaciones.length === 0 && <p>No hay asignaciones.</p>}
      <ul>
        {asignaciones.map(item => (
          <li key={item.id}>{equipos.find(equipo => equipo.id === item.equipoId)?.nombre ?? `Equipo ${item.equipoId}`} · Asignación {item.id}</li>
        ))}
      </ul>
      <button type="button" disabled={cargando || asignando} onClick={recargar}>
        {errorCarga ? "Reintentar consulta" : "Actualizar asignaciones"}
      </button>
      <p><Link href="/equipos">Administrar mis equipos</Link></p>
    </section>
  );
}

export function AsignadorEquipo({ misionId, revisionEquipos }: { misionId: number; revisionEquipos: number }) {
  const { sesion } = useSesion();
  if (!sesion) return <p><Link href="/ingresar">Ingresa</Link> para asignar un equipo guardado.</p>;
  return <AsignadorPrivado key={sesion.token + ":" + misionId} token={sesion.token} misionId={misionId} revisionEquipos={revisionEquipos} />;
}

//Permite seleccionar y asignar equipos guardados a una misión mediante la API, verificando la sesión del usuario, evitando asignaciones duplicadas y controlando los errores.