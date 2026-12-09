"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { TarjetaHeroe } from "./TarjetaHeroe";
import styles from "./CatalogoCliente.module.css";

type Props = {
  heroes: Heroe[];
  encabezado?: boolean;
  ids?: number[];
  presupuestoDisponible?: number;
  onReclutar?: (id: number) => void;
};

export function CatalogoCliente({ heroes, ids = [], presupuestoDisponible, onReclutar, encabezado = false }: Props) {
  const ruta = usePathname();
  const parametros = useSearchParams();
  const nombre = parametros.get("nombre") ?? parametros.get("q") ?? "";
  const rol = parametros.get("rol") ?? "";
  const roles = [...new Set(heroes.map((heroe) => heroe.rol))];
  const [orden, setOrden] = useState("nombre");
  const [dentro, setDentro] = useState(false);
  const potencia = (h: Heroe) => (h.fuerza + h.inteligencia + h.velocidad) / 3;
  const filtrados = filtrarHeroes(heroes, nombre).filter(
    heroe => (rol === "" || heroe.rol === rol) && (!dentro || presupuestoDisponible === undefined || ids.includes(heroe.id) || heroe.coste <= presupuestoDisponible)
  ).sort((a,b) => orden === "potencia" ? potencia(b) - potencia(a) : orden === "coste" ? a.coste - b.coste : a.nombre.localeCompare(b.nombre,"es"));

  function cambiar(nuevoNombre: string, nuevoRol: string) {
    const consulta = new URLSearchParams(parametros.toString());
    consulta.delete("q");
    for (const [clave, valor] of new URLSearchParams(serializarFiltros(nuevoNombre, nuevoRol))) {
      if (valor === "") consulta.delete(clave);
      else consulta.set(clave, valor);
    }
    const texto = consulta.toString();
    window.history.replaceState(null, "", ruta + (texto ? "?" + texto : "") + window.location.hash);
  }

  return (
    <section aria-label="Héroes disponibles">
      <div className={styles.titulo}>
        {encabezado && <div><p className="kicker">02 / EL ESCUADRÓN</p><h2 id="titulo-planificador">Arsenal de héroes</h2></div>}
        <p role="status" className={styles.conteo}>{filtrados.length} / {heroes.length} agentes</p>
      </div>
      <form className={styles.filtros} onSubmit={(evento) => evento.preventDefault()}>
        <label>Buscar agente
          <input placeholder="Buscar por nombre…" type="search" value={nombre} onChange={(evento) => cambiar(evento.target.value, rol)} />
        </label>
        <label>Ordenar por
          <select value={orden} onChange={evento => setOrden(evento.target.value)}>
            <option value="nombre">Nombre A–Z</option><option value="potencia">Mayor potencia</option><option value="coste">Menor coste</option>
          </select>
        </label>
        <label>Especialidad
          <select value={rol} onChange={(evento) => cambiar(nombre, evento.target.value)}>
            <option value="">Todos los roles</option>
            {rol && !roles.includes(rol) && <option value={rol}>{rol} (no disponible)</option>}
            {roles.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </form>
      <div className={styles.barra}>
        <div className={styles.roles} aria-label="Filtrar especialidad">
          {["", ...roles].map(item => <button type="button" key={item} aria-pressed={rol === item} onClick={() => cambiar(nombre,item)}>{item || "Todos"}</button>)}
        </div>
        {presupuestoDisponible !== undefined && <label><input type="checkbox" checked={dentro} onChange={evento => setDentro(evento.target.checked)} /> Dentro del presupuesto</label>}
      </div>
      {(nombre || rol || dentro || orden !== "nombre") && <button type="button" className={styles.limpiar} onClick={() => { cambiar("", ""); setDentro(false); setOrden("nombre"); }}>Limpiar filtros</button>}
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
