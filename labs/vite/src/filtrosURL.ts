import { serializarFiltros } from "../../../packages/dominio/filtros.ts";

export type Filtros = { nombre: string; rol: string };

export function leerFiltros(url: string): Filtros {
  const params = new URL(url).searchParams;
  return { nombre: params.get("nombre") ?? params.get("q") ?? "", rol: params.get("rol") ?? "" };
}

export function escribirFiltros(url: string, { nombre, rol }: Filtros): string {
  const destino = new URL(url);
  destino.searchParams.delete("q");
  const filtros = new URLSearchParams(serializarFiltros(nombre, rol));
  for (const [clave, valor] of filtros) {
    if (valor === "") destino.searchParams.delete(clave);
    else destino.searchParams.set(clave, valor);
  }
  return destino.href;
}

export function leerFormularioFiltros(datos: FormData): Filtros {
  const nombre = datos.getAll("nombre");
  const rol = datos.getAll("rol");
  if (nombre.length !== 1 || typeof nombre[0] !== "string" || rol.length !== 1 || typeof rol[0] !== "string") {
    throw new Error("Los filtros deben contener un nombre y un rol de texto.");
  }
  return { nombre: nombre[0], rol: rol[0] };
}

// Convierte los filtros del catálogo entre su representación en la URL y los valores de la aplicación.
