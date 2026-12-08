"use client";

import { useState } from "react";
import Link from "next/link";
import { crearEquipo, listarEquipos } from "../lib/operaciones";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import { EditorEquipo, type DatosEquipo } from "./EditorEquipo";

export function FormularioEquipo() {
  const { sesion, gestionarErrorPrivado } = useSesion();
  const { ids, despachar } = useEquipo();
  const [resultado, setResultado] = useState("");
  const [aviso, setAviso] = useState("");

  async function guardar(datos: DatosEquipo) {
    if (!sesion) throw new Error("Debes ingresar para guardar el equipo.");
    setResultado("");
    setAviso("");
    try {
      const respuesta = await crearEquipo(sesion.token, datos);
      despachar({ tipo: "vaciar" });
      datos.integrantes.forEach(id => despachar({ tipo: "añadir", id }));
      const id = respuesta && typeof respuesta === "object" && "id" in respuesta &&
        typeof respuesta.id === "number" ? respuesta.id : null;
      setResultado(`Equipo guardado: ${datos.nombre}${id === null ? "" : ` (ID ${id})`}`);
      try {
        const lista: unknown = await listarEquipos(sesion.token);
        if (!Array.isArray(lista)) throw new Error("Lista inválida");
        setResultado(`Equipo guardado: ${datos.nombre}. ${lista.length} equipos en tu cuenta.`);
      } catch (fallo) {
        gestionarErrorPrivado(fallo, sesion.token);
        setAviso("El equipo fue creado, pero no se pudo actualizar la lista. Consulta Mis equipos antes de repetir.");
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
      {resultado && <p role="status">{resultado}</p>}
      {aviso && <p role="alert">{aviso}</p>}
    </section>
  );
}
