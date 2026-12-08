"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { iniciarSesion, registrarUsuario } from "../lib/autenticacion";
import { useSesion } from "../context/sesion";

export function FormularioAcceso() {
  const { sesion, guardarSesion } = useSesion();
  const router = useRouter();
  const [registro, setRegistro] = useState(false);
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const bloqueo = useRef(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (bloqueo.current) return;
    setError("");
    if (!usuario.trim() || !clave) {
      setError("Introduce tu alias y clave.");
      return;
    }
    bloqueo.current = true;
    setOcupado(true);
    try {
      const datos = { usuario: usuario.trim(), clave };
      const resultado = await (registro ? registrarUsuario(datos) : iniciarSesion(datos));
      guardarSesion(resultado);
      setClave("");
      router.replace("/");
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : "No se pudo completar el acceso.");
    } finally {
      bloqueo.current = false;
      setOcupado(false);
    }
  }

  if (sesion) return <p>Sesión iniciada como {sesion.usuario.usuario}. <Link href="/">Ir a la campaña</Link>.</p>;

  return (
    <section aria-label="Acceso a Nexo">
      <button type="button" disabled={ocupado} onClick={() => {
        setRegistro(actual => !actual);
        setError("");
        setClave("");
      }}>{registro ? "Volver a ingresar" : "Crear una cuenta"}</button>
      <form className="form-rest" onSubmit={enviar}>
        <h2>{registro ? "Registro" : "Inicio de sesión"}</h2>
        <label>Alias
          <input name="usuario" autoComplete="username" required value={usuario} disabled={ocupado}
            onChange={evento => setUsuario(evento.target.value)} />
        </label>
        <label>Clave
          <input name="clave" type="password" autoComplete={registro ? "new-password" : "current-password"} required
            value={clave} disabled={ocupado} onChange={evento => setClave(evento.target.value)} />
        </label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={ocupado}>
          {ocupado ? registro ? "Registrando…" : "Ingresando…" : registro ? "Registrarme" : "Ingresar"}
        </button>
        {ocupado && <p role="status">Procesando solicitud…</p>}
      </form>
    </section>
  );
}
