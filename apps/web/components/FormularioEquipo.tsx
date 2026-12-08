"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { crearEquipo, listarEquipos } from "../lib/operaciones";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";

export function FormularioEquipo() {
  const { sesion, gestionarErrorPrivado } = useSesion();
  const { ids } = useEquipo();
  const [nombre, setNombre] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState("");
  const activo = useRef(false);

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!sesion || activo.current) return;
    const datos = { nombre: nombre.trim(), integrantes: [...ids] };
    setError("");
    setResultado("");
    if (!datos.nombre || datos.integrantes.length === 0 || datos.integrantes.length > 4 ||
      new Set(datos.integrantes).size !== datos.integrantes.length) {
      setError("Escribe un nombre y selecciona entre uno y cuatro héroes distintos.");
      return;
    }
    activo.current = true;
    setGuardando(true);
    try {
      const respuesta = await crearEquipo(sesion.token, datos);
      const id = respuesta && typeof respuesta === "object" && "id" in respuesta &&
        typeof respuesta.id === "number" ? respuesta.id : null;
      setResultado(`Equipo guardado: ${datos.nombre}${id === null ? "" : ` (ID ${id})`}`);
      try {
        const lista: unknown = await listarEquipos(sesion.token);
        if (!Array.isArray(lista)) throw new Error("Lista inválida");
        setResultado(`Equipo guardado: ${datos.nombre}. ${lista.length} equipos en tu cuenta.`);
      } catch (fallo) {
        gestionarErrorPrivado(fallo, sesion.token);
        setError("El equipo fue creado, pero no se pudo actualizar la lista. Consulta Mis equipos antes de repetir.");
      }
    } catch (fallo: unknown) {
      gestionarErrorPrivado(fallo, sesion.token);
      const status = fallo instanceof Error && "status" in fallo ? fallo.status : undefined;
      setError(status === 401 ? "Sesión no autorizada. Vuelve a ingresar." :
        fallo instanceof Error ? fallo.message : "No se pudo confirmar el guardado.");
    } finally {
      activo.current = false;
      setGuardando(false);
    }
  }

  if (!sesion) return (
    <p>Para guardar en la API debes <Link href="/ingresar">ingresar</Link>.</p>
  );

  return (
    <form onSubmit={guardar} className="filtros-rendering">
      <label>Nombre del equipo
        <input required value={nombre} disabled={guardando} onChange={(evento) => setNombre(evento.target.value)} />
      </label>
      <button type="submit" disabled={guardando || !ids.length}>
        {guardando ? "Guardando…" : error ? "Reintentar" : "Guardar equipo"}
      </button>
      {guardando && <p role="status">Guardando equipo…</p>}
      {error && <p role="alert">{error} Si se perdió la conexión, verifica tus equipos antes de repetir el envío.</p>}
      {resultado && <p role="status">{resultado}</p>}
    </form>
  );
}
