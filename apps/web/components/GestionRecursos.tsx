"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSesion } from "../context/sesion";
import {
  listarEquipos, obtenerEquipo, crearEquipo, reemplazarEquipo, actualizarEquipo, eliminarEquipo,
  listarAsignaciones, obtenerAsignacion, crearAsignacion, reemplazarAsignacion,
  actualizarAsignacion, eliminarAsignacion,
} from "../lib/operaciones";

type Recurso = Record<string, unknown> & { id: number };
type Acciones = {
  listar: (token: string) => Promise<unknown>;
  obtener: (token: string, id: number) => Promise<unknown>;
  crear: (token: string, datos: Record<string, unknown>) => Promise<unknown>;
  reemplazar: (token: string, id: number, datos: Record<string, unknown>) => Promise<unknown>;
  actualizar: (token: string, id: number, datos: Record<string, unknown>) => Promise<unknown>;
  eliminar: (token: string, id: number) => Promise<unknown>;
};

const equipos: Acciones = {
  listar: listarEquipos, obtener: obtenerEquipo, crear: crearEquipo, reemplazar: reemplazarEquipo,
  actualizar: actualizarEquipo, eliminar: eliminarEquipo,
};
const asignaciones: Acciones = {
  listar: listarAsignaciones, obtener: obtenerAsignacion, crear: crearAsignacion,
  reemplazar: reemplazarAsignacion, actualizar: actualizarAsignacion, eliminar: eliminarAsignacion,
};

function recurso(valor: unknown): Recurso {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor) ||
      !("id" in valor) || typeof valor.id !== "number" ||
      !Number.isSafeInteger(valor.id) || valor.id <= 0) {
    throw new Error("La API devolvió un recurso inválido.");
  }
  return valor as Recurso;
}

function coleccion(valor: unknown): Recurso[] {
  if (!Array.isArray(valor)) throw new Error("La API no devolvió una lista.");
  return valor.map(recurso);
}

function mensajeError(error: unknown, equipo: boolean) {
  const status = error instanceof Error && "status" in error ? error.status : undefined;
  const mensaje = error instanceof Error ? error.message : "No se pudo completar la operación.";
  switch (status) {
    case 400: return "Revisa los datos. " + mensaje;
    case 401: return "Sesión no autorizada. Vuelve a ingresar. " + mensaje;
    case 403: return "No tienes permisos. " + mensaje;
    case 404: return "Recurso no encontrado. " + mensaje;
    case 409: return equipo ? "Conflicto: revisa las asignaciones del equipo. " + mensaje : "Conflicto. " + mensaje;
    default: return mensaje;
  }
}

type Editor = { modo: "crear" | "actualizar" | "reemplazar"; id?: number };

function Gestor({ token, esEquipo, acciones }: { token: string; esEquipo: boolean; acciones: Acciones }) {
  const { gestionarErrorPrivado } = useSesion();
  const [lista, setLista] = useState<Recurso[]>([]);
  const [cargando, setCargando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [intento, setIntento] = useState(0);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [detalle, setDetalle] = useState<Recurso | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [nombre, setNombre] = useState("");
  const [integrantes, setIntegrantes] = useState("");
  const [json, setJson] = useState("{}");
  const [confirmar, setConfirmar] = useState<number | null>(null);
  const bloqueo = useRef(false);
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let vigente = true;
    async function cargar() {
      try {
        const datos = coleccion(await acciones.listar(token));
        if (vigente) setLista(datos);
      } catch (fallo) {
        if (vigente) {
          gestionarErrorPrivado(fallo, token);
          setError(mensajeError(fallo, esEquipo));
        }
      } finally {
        if (vigente) setCargando(false);
      }
    }
    void cargar();
    return () => { vigente = false; };
  }, [acciones, token, intento, esEquipo, gestionarErrorPrivado]);

  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    if (confirmar !== null && !elemento.open) elemento.showModal();
    if (confirmar === null && elemento.open) elemento.close();
  }, [confirmar]);

  function recargar() {
    setError("");
    setCargando(true);
    setIntento((n) => n + 1);
  }

  async function ejecutar(operacion: () => Promise<void>) {
    if (bloqueo.current || cargando) return;
    bloqueo.current = true;
    setOcupado(true);
    setError("");
    setAviso("");
    try {
      await operacion();
    } catch (fallo) {
      gestionarErrorPrivado(fallo, token);
      setError(mensajeError(fallo, esEquipo));
    } finally {
      bloqueo.current = false;
      setOcupado(false);
    }
  }

  function iniciarEditor(modo: Editor["modo"], item?: Recurso) {
    setEditor({ modo, id: item?.id });
    setNombre(typeof item?.nombre === "string" ? item.nombre : "");
    setIntegrantes(Array.isArray(item?.integrantes) && item.integrantes.every((id) => typeof id === "number")
      ? item.integrantes.join(", ") : "");
    setJson("{}");
  }

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!editor) return;
    await ejecutar(async () => {
      let datos: Record<string, unknown>;
      if (esEquipo) {
        const limpio = nombre.trim();
        if (!limpio) throw new Error("Escribe el nombre del equipo.");
        datos = { nombre: limpio };
        if (editor.modo !== "actualizar" || integrantes.trim()) {
          const ids = integrantes.split(",").map((valor) => Number(valor.trim()));
          if (!integrantes.trim() || ids.length > 4 || ids.some((id) => !Number.isSafeInteger(id) || id <= 0) ||
              new Set(ids).size !== ids.length) {
            throw new Error("Introduce entre uno y cuatro IDs positivos distintos, separados por comas.");
          }
          datos.integrantes = ids;
        }
      } else {
        const valor: unknown = JSON.parse(json);
        if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
          throw new Error("Introduce un objeto JSON con los campos que exige la API.");
        }
        datos = valor as Record<string, unknown>;
      }

      if (editor.modo === "crear") await acciones.crear(token, datos);
      else if (editor.id !== undefined) {
        if (editor.modo === "reemplazar") await acciones.reemplazar(token, editor.id, datos);
        else await acciones.actualizar(token, editor.id, datos);
      } else throw new Error("Falta el identificador del recurso.");

      setEditor(null);
      setDetalle(null);
      setAviso("Cambios confirmados por la API. Consultando la lista nuevamente…");
      recargar();
    });
  }

  function consultar(id: number) {
    void ejecutar(async () => {
      setDetalle(recurso(await acciones.obtener(token, id)));
    });
  }

  function eliminar() {
    if (confirmar === null) return;
    const id = confirmar;
    setConfirmar(null);
    void ejecutar(async () => {
      await acciones.eliminar(token, id);
      setDetalle(null);
      setEditor(null);
      setAviso("Recurso eliminado. Consultando la lista nuevamente…");
      recargar();
    });
  }

  const titulo = esEquipo ? "Equipos" : "Asignaciones";
  const singular = esEquipo ? "equipo" : "asignación";
  const deshabilitado = cargando || ocupado;

  return (
    <section aria-label={titulo} className="gestor-recursos">
      <h2>{titulo}</h2>
      <div className="filtros-rendering">
        <button type="button" disabled={deshabilitado} onClick={recargar}>
          {error ? "Reintentar consulta" : "Actualizar lista"}
        </button>
        <button type="button" disabled={deshabilitado} onClick={() => iniciarEditor("crear")}>Crear {singular}</button>
      </div>
      {cargando && <p role="status">Cargando {titulo.toLowerCase()}…</p>}
      {ocupado && <p role="status">Procesando operación…</p>}
      {error && <p role="alert">{error} Si hubo un fallo de red al guardar, consulta la lista antes de repetir el envío.</p>}
      {aviso && <p role="status">{aviso}</p>}
      {!cargando && !error && lista.length === 0 && <p>No hay {titulo.toLowerCase()}.</p>}
      <ul className="lista-rendering">
        {lista.map((item) => (
          <li key={item.id}>
            <strong>{typeof item.nombre === "string" ? item.nombre : (esEquipo ? "Equipo " : "Asignación ") + item.id}</strong>
            <p>ID: {item.id}</p>
            <div className="acciones-rest">
              <button type="button" disabled={deshabilitado} onClick={() => consultar(item.id)}>Consultar</button>
              <button type="button" disabled={deshabilitado} onClick={() => iniciarEditor("actualizar", item)}>Editar</button>
              <button type="button" disabled={deshabilitado} onClick={() => iniciarEditor("reemplazar", item)}>Reemplazar</button>
              <button type="button" disabled={deshabilitado} onClick={() => setConfirmar(item.id)}>Eliminar</button>
            </div>
          </li>
        ))}
      </ul>
      {detalle && (
        <section aria-label="Recurso consultado">
          <h3>Detalle confirmado por la API</h3>
          <pre className="json-rest">{JSON.stringify(detalle, null, 2)}</pre>
          <button type="button" onClick={() => setDetalle(null)}>Cerrar detalle</button>
        </section>
      )}
      {editor && (
        <form className="form-rest" onSubmit={guardar}>
          <h3>{editor.modo === "crear" ? "Crear" : editor.modo === "reemplazar" ? "Reemplazar" : "Editar"} {singular}</h3>
          {esEquipo ? (
            <>
              <label>Nombre del equipo<input required value={nombre} onChange={(e) => setNombre(e.target.value)} disabled={ocupado} /></label>
              <label>IDs de integrantes, separados por comas
                <input value={integrantes} onChange={(e) => setIntegrantes(e.target.value)} required={editor.modo !== "actualizar"} disabled={ocupado} />
              </label>
              {editor.modo === "actualizar" && <p>Deja los IDs vacíos para modificar solo el nombre.</p>}
            </>
          ) : (
            <>
              <p>Introduce los campos de asignación documentados por la docente. En PATCH, solo los que cambian.</p>
              <label>Datos de asignación (JSON)<textarea rows={6} required value={json} onChange={(e) => setJson(e.target.value)} disabled={ocupado} /></label>
            </>
          )}
          <div className="acciones-rest">
            <button type="submit" disabled={deshabilitado}>{editor.modo === "crear" ? "Guardar " + singular : "Guardar cambios"}</button>
            <button type="button" disabled={ocupado} onClick={() => setEditor(null)}>Cancelar</button>
          </div>
        </form>
      )}
      <dialog ref={dialogo} aria-label={"Eliminar " + singular} onCancel={(evento) => { evento.preventDefault(); setConfirmar(null); }}>
        <h3>¿Eliminar {singular} {confirmar}?</h3>
        <p>Esta operación no se puede deshacer.</p>
        <div className="acciones-rest">
          <button type="button" onClick={() => setConfirmar(null)}>Cancelar</button>
          <button type="button" onClick={eliminar}>Sí, eliminar</button>
        </div>
      </dialog>
    </section>
  );
}

export function GestionRecursos() {
  const { sesion } = useSesion();
  const router = useRouter();
  useEffect(() => {
    if (!sesion) router.replace("/ingresar");
  }, [sesion, router]);
  if (!sesion) return <p>Para consultar tus recursos, <Link href="/ingresar">ingresa con tu cuenta</Link>.</p>;
  return (
    <div key={sesion.token}>
      <Gestor token={sesion.token} esEquipo acciones={equipos} />
      <Gestor token={sesion.token} esEquipo={false} acciones={asignaciones} />
    </div>
  );
}
