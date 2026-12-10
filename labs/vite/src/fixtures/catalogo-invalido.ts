import type { Heroe } from "../../../../packages/dominio/tipos.ts";

export const catalogoValido = {
  heroes: [{
    id: 1,
    nombre: "Centinela",
    rol: "Defensa",
    coste: 100,
    fuerza: 80,
    inteligencia: 60,
    velocidad: 70,
  }],
} satisfies { heroes: Heroe[] };

// Simula una respuesta externa incorrecta: coste llega como texto.
export const catalogoInvalido = {
  heroes: [{ ...catalogoValido.heroes[0], coste: "100" }],
};

// Proporciona ejemplos de catálogos válidos e inválidos para comprobar la validación.
