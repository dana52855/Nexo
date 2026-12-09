"use client";

import { usePathname, useSearchParams } from "next/navigation";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { TarjetaHeroe } from "./TarjetaHeroe";
import styles from "./CatalogoCliente.module.css";

type Props = {
  heroes: Heroe[];
  ids?: number[];
  onReclutar?: (id: number) => void;
};

export function CatalogoCliente({ heroes, ids = [], onReclutar }: Props) {
  const ruta = usePathname();
  const parametros = useSearchParams();
  const nombre = parametros.get("nombre") ?? parametros.get("q") ?? "";
  const rol = parametros.get("rol") ?? "";
  const roles = [...new Set(heroes.map((heroe) => heroe.rol))];
  const filtrados = filtrarHeroes(heroes, nombre).filter(
    (heroe) => rol === "" || heroe.rol === rol,
  );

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
      <form className={styles.filtros} onSubmit={(evento) => evento.preventDefault()}>
        <label>Buscar por nombre
          <input type="search" value={nombre} onChange={(evento) => cambiar(evento.target.value, rol)} />
        </label>
        <label>Rol
          <select value={rol} onChange={(evento) => cambiar(nombre, evento.target.value)}>
            <option value="">Todos los roles</option>
            {rol && !roles.includes(rol) && <option value={rol}>{rol} (no disponible)</option>}
            {roles.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => cambiar("", "")}>Limpiar filtros</button>
      </form>
      <p role="status">{filtrados.length} de {heroes.length} héroes</p>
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
