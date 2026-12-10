import type { Heroe } from "./tipos";

export const filtrarHeroes = (heroes: Heroe[], texto: string): Heroe[] => {
  const busqueda = texto.trim().toLocaleLowerCase();
  return heroes.filter(heroe =>
    heroe.nombre.toLocaleLowerCase().includes(busqueda)
  );
};

// Filtra los héroes del catálogo según los criterios indicados.
