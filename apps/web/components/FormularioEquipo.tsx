"use client";

import { useState } from "react";
import Link from "next/link";
import { guardarEquipoTipado, listarEquiposTipados } from "../lib/clienteEquipos";
import type { Equipo } from "../lib/respuestaEquipo";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import { EditorEquipo, type DatosEquipo } from "./EditorEquipo";

export function FormularioEquipo({ onGuardado }: { onGuardado?: () => void } = {}) {
  const { sesion, gestionarErrorPrivado } = useSesion();
  const { ids, despachar } = useEquipo();
  const [resultado, setResultado] = useState<Equipo | null>(null);
  const [cantidad, setCantidad] = useState<number | null>(null);
  const [aviso, setAviso] = useState("");

  async function guardar(datos: DatosEquipo) {
    if (!sesion) throw new Error("Debes ingresar para guardar el equipo.");
    setResultado(null);
    setCantidad(null);
    setAviso("");
    try {
      // guardarEquipoTipado llama crearEquipo y valida su JSON con interpretarEquipo.
      const equipo = await guardarEquipoTipado(sesion.token, datos);
      setResultado(equipo);
      onGuardado?.();
      if (equipo.integrantes.length <= 4 && new Set(equipo.integrantes).size === equipo.integrantes.length) {
        despachar({ tipo: "vaciar" });
        equipo.integrantes.forEach(id => despachar({ tipo: "añadir", id }));
      } else {
        setAviso("El equipo guardado no cabe en el planificador local; consulta Mis equipos.");
      }
      try {
        const lista = await listarEquiposTipados(sesion.token);
        setCantidad(lista.length);
      } catch (fallo) {
        gestionarErrorPrivado(fallo, sesion.token);
        setAviso(actual => [actual, "El equipo fue confirmado, pero no se pudo validar la lista actualizada. Consulta Mis equipos antes de repetir."].filter(Boolean).join(" "));
      }
    } catch (fallo) {
      gestionarErrorPrivado(fallo, sesion.token);
      throw fallo;
    }
  }

  if (!sesion) return <p>Para guardar en la API debes <Link href="/ingresar">ingresar</Link>.</p>;

  return (
    <section>
      <p>Los puestos del planificador se cargan en el formulario. Puedes ajustar los IDs antes de guardar.</p>
      <EditorEquipo key={sesion.token} integrantesExternos={ids} onGuardar={guardar} />
      {resultado && (
        <section aria-label="Equipo confirmado por la API">
          <p role="status">Equipo guardado: {resultado.nombre} (ID {resultado.id}).{cantidad !== null && ` ${cantidad} equipos en tu cuenta.`}</p>
          <dl>
            <dt>Integrantes</dt><dd>{resultado.integrantes.join(", ")}</dd>
            <dt>Coste</dt><dd>{resultado.coste}</dd>
            <dt>Potencia</dt><dd>{resultado.potencia}</dd>
            <dt>Roles</dt><dd>{resultado.roles.join(", ") || "Sin roles"}</dd>
          </dl>
        </section>
      )}
      {aviso && <p role="alert">{aviso}</p>}
    </section>
  );
}

// Permite guardar un equipo de héroes mediante un formulario y comunica el resultado de la operación.
