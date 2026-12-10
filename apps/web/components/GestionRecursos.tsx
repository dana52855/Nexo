"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import styles from "./GestionRecursos.module.css";
import { useSesion } from "../context/sesion";
import { EditorEquipo, type DatosEquipo } from "./EditorEquipo";
import type { Equipo } from "../lib/respuestaEquipo";
import { listarEquiposTipados, obtenerEquipoTipado, guardarEquipoTipado, reemplazarEquipoTipado, actualizarEquipoTipado, clasificarFalloEquipo } from "../lib/clienteEquipos";
import {
  crearEquipo, reemplazarEquipo, actualizarEquipo, eliminarEquipo,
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
  listar: listarEquiposTipados, obtener: obtenerEquipoTipado, crear: crearEquipo, reemplazar: reemplazarEquipo,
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
  if (equipo) {
    const fallo = clasificarFalloEquipo(error);
    if (fallo.tipo === "formato") return "Respuesta inválida: no se pudo validar el equipo. Consulta la lista antes de repetir.";
    if (fallo.tipo === "red") return "Error de conexión: " + fallo.mensaje;
  }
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
  const [inicialEquipo, setInicialEquipo] = useState<DatosEquipo | undefined>(undefined);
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

  async function ejecutar(operacion: () => Promise<void>, propagar = false) {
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
      if (propagar) throw fallo;
    } finally {
      bloqueo.current = false;
      setOcupado(false);
    }
  }

  function iniciarEditor(modo: Editor["modo"], item?: Recurso) {
    setEditor({ modo, id: item?.id });
    setInicialEquipo(item ? {
      nombre: typeof item.nombre === "string" ? item.nombre : "",
      integrantes: Array.isArray(item.integrantes) && item.integrantes.every(id => typeof id === "number") ? item.integrantes : [NaN, NaN],
    } : undefined);
    setJson("{}");
  }

  async function persistir(datos: Record<string, unknown>, propagar = false) {
    if (!editor) return;
    await ejecutar(async () => {
      if (editor.modo === "crear") await acciones.crear(token, datos);
      else if (editor.id !== undefined) {
        if (editor.modo === "reemplazar") await acciones.reemplazar(token, editor.id, datos);
        else await acciones.actualizar(token, editor.id, datos);
      } else throw new Error("Falta el identificador del recurso.");
      setEditor(null);
      setDetalle(null);
      setAviso("Cambios confirmados por la API. Consultando la lista nuevamente…");
      recargar();
    }, propagar);
  }

  async function guardarEquipo(datos: DatosEquipo) {
    if (!editor) return;
    await ejecutar(async () => {
      let confirmado: Equipo;
      if (editor.modo === "crear") {
        confirmado = await guardarEquipoTipado(token, datos);
      } else {
        if (editor.id === undefined) throw new Error("Falta el identificador del equipo.");
        confirmado = editor.modo === "reemplazar"
          ? await reemplazarEquipoTipado(token, editor.id, datos)
          : await actualizarEquipoTipado(token, editor.id, datos);
      }
      setEditor(null);
      setDetalle(confirmado);
      setAviso("Equipo confirmado por la API: " + confirmado.nombre + ". Consultando la lista nuevamente…");
      recargar();
    }, true);
  }

  async function guardarAsignacion(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    try {
      const valor: unknown = JSON.parse(json);
      if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
        throw new Error("Introduce un objeto JSON con los campos que exige la API.");
      }
      await persistir(valor as Record<string, unknown>);
    } catch (fallo) {
      setError(mensajeError(fallo, esEquipo));
    }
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
    <section aria-label={titulo} className={styles.gestor}>
      <h2>{titulo}</h2>
      <div className={styles.filtros}>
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
      <ul className={styles.lista}>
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
      {editor && esEquipo && (
        <section>
          <h3>{editor.modo === "crear" ? "Crear" : editor.modo === "reemplazar" ? "Reemplazar" : "Editar"} equipo</h3>
          <EditorEquipo key={editor.modo + "-" + (editor.id ?? "nuevo")}
            inicial={inicialEquipo} ocupado={deshabilitado}
            textoBoton={editor.modo === "crear" ? "Guardar equipo" : "Guardar cambios"}
            onCancelar={() => setEditor(null)}
            onGuardar={guardarEquipo} />
        </section>
      )}
      {editor && !esEquipo && (
        <form className="form-rest" onSubmit={guardarAsignacion}>
          <h3>{editor.modo === "crear" ? "Crear" : editor.modo === "reemplazar" ? "Reemplazar" : "Editar"} asignación</h3>
          <p>Introduce los campos de asignación documentados por la docente. En PATCH, solo los que cambian.</p>
          <label>Datos de asignación (JSON)<textarea rows={6} required value={json} onChange={(e) => setJson(e.target.value)} disabled={ocupado} /></label>
          <div className="acciones-rest">
            <button type="submit" disabled={deshabilitado}>{editor.modo === "crear" ? "Guardar asignación" : "Guardar cambios"}</button>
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
  if (!sesion) return (
    <section className={styles.acceso} aria-label="Acceso a mis equipos">
      <p>Inicia sesión para consultar, editar o eliminar tus equipos y asignaciones guardadas en la API de NEXO.</p>
      <Link href="/ingresar" className="boton-primario">Ir a iniciar sesión</Link>
    </section>
  );
  return (
    <div key={sesion.token}>
      <Gestor token={sesion.token} esEquipo acciones={equipos} />
      <Gestor token={sesion.token} esEquipo={false} acciones={asignaciones} />
    </div>
  );
}

// Permite consultar y administrar los equipos guardados y las asignaciones del usuario, gestionando las operaciones con la API y sus estados.
