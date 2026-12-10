"use client";

import { useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { Heroe } from "../../../packages/dominio/tipos";
import { puntuarEquipo } from "../../../packages/dominio/resumir";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { TarjetaHeroe } from "./TarjetaHeroe";
import styles from "./CatalogoCliente.module.css";

type Props = {
  heroes: Heroe[];
  ids?: number[];
  presupuestoDisponible?: number;
  onReclutar?: (id: number) => void;
};

export function CatalogoCliente({ heroes, ids = [], onReclutar, presupuestoDisponible }: Props) {
  const [aviso, setAviso] = useState("");
  const [dentroPresupuesto, setDentroPresupuesto] = useState(false);
  const ruta = usePathname();
  const parametros = useSearchParams();
  const nombre = parametros.get("nombre") ?? parametros.get("q") ?? "";
  const rol = parametros.get("rol") ?? "";
  const orden = parametros.get("orden") ?? "nombre";
  const roles = [...new Set(heroes.map((heroe) => heroe.rol))].sort((a, b) => ["Vanguardia", "Control", "Soporte"].indexOf(a) - ["Vanguardia", "Control", "Soporte"].indexOf(b));
  const consultaNombre = nombre.trim().toLocaleLowerCase();
  const filtrados = heroes.filter(heroe => (!dentroPresupuesto || presupuestoDisponible === undefined || ids.includes(heroe.id) || heroe.coste <= presupuestoDisponible) && (rol === "" || heroe.rol === rol) &&
    [heroe.nombre, heroe.poder, typeof heroe.faccion === "string" ? heroe.faccion : heroe.faccion?.nombre].some(texto => texto?.toLocaleLowerCase().includes(consultaNombre))
  ).sort((a, b) => orden === "potencia" ? puntuarEquipo([b]) - puntuarEquipo([a]) : orden === "coste" ? a.coste - b.coste : a.nombre.localeCompare(b.nombre, "es"));

  function cambiar(nuevoNombre: string, nuevoRol: string, nuevoOrden = orden) {
    const consulta = new URLSearchParams(parametros.toString());
    consulta.delete("q");
    for (const [clave, valor] of new URLSearchParams(serializarFiltros(nuevoNombre, nuevoRol))) {
      if (valor === "") consulta.delete(clave);
      else consulta.set(clave, valor);
    }
    if (nuevoOrden === "nombre") consulta.delete("orden");
    else consulta.set("orden", nuevoOrden);
    const texto = consulta.toString();
    window.history.replaceState(null, "", ruta + (texto ? "?" + texto : "") + window.location.hash);
  }

  return (
    <section aria-label="Héroes disponibles">
      <form className={styles.filtros} onSubmit={(evento) => evento.preventDefault()}>
        <label>Buscar agente
          <input type="search" placeholder="Buscar por nombre o poder…" value={nombre} onChange={(evento) => cambiar(evento.target.value, rol)} />
        </label>
        <label>Ordenar por
          <select value={orden} onChange={(evento) => cambiar(nombre, rol, evento.target.value)}>
            <option value="nombre">Nombre A–Z</option>
            <option value="potencia">Mayor potencia</option>
            <option value="coste">Menor coste</option>
          </select>
        </label>
      </form>
      <div className={styles.barra}>
        <div className={styles.roles} aria-label="Filtrar especialidad">
          {["", ...roles, ...(rol && !roles.includes(rol) ? [rol] : [])].map(item => <button key={item} type="button" aria-pressed={rol === item} onClick={() => cambiar(nombre, item)}>{item || "Todos"}</button>)}
        </div>
        <div className={styles.conteo}>
          <span role="status">{filtrados.length} / {heroes.length} agentes</span>
          {presupuestoDisponible !== undefined ? <label className={styles.presupuesto}><input type="checkbox" checked={dentroPresupuesto} onChange={e => setDentroPresupuesto(e.target.checked)} /> Dentro del presupuesto</label> : <button type="button" onClick={async () => {
            try { await navigator.clipboard.writeText(window.location.href); setAviso("Enlace copiado."); }
            catch { setAviso("Copia la dirección del navegador."); }
          }}>Compartir filtros</button>}
        </div>
      </div>
      {aviso && <p role="status">{aviso}</p>}
      {filtrados.length === 0 ? <p>Sin héroes</p> : (
        <ul className={styles.lista}>
          {filtrados.map((heroe) => (
            <TarjetaHeroe key={heroe.id} heroe={heroe}
              seleccionada={ids.includes(heroe.id)}
              equipoCompleto={ids.length >= 4}
              onReclutar={onReclutar} />
          ))}
        </ul>
      )}
    </section>
  );
}

// Muestra los héroes del catálogo y permite buscarlos, filtrarlos y seleccionarlos para el equipo.
