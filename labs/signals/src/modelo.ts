// Datos de prueba del laboratorio, no catálogo de la API.
// En esta demostración cada héroe tiene un coste único, para que costes sea
// la única fuente de verdad. En el proyecto real se usan IDs de héroes.
export const LIMITE = 100;
export const HEROES = [
  { nombre: "Raíz", coste: 25, fuerza: 30, inteligencia: 15, velocidad: 15 },
  { nombre: "Órbita", coste: 30, fuerza: 15, inteligencia: 45, velocidad: 30 },
  { nombre: "Eco", coste: 15, fuerza: 15, inteligencia: 15, velocidad: 30 },
  { nombre: "Brújula", coste: 20, fuerza: 30, inteligencia: 30, velocidad: 15 },
];

export function potenciaDe(costes: number[]): number {
  const suma = costes.reduce((total, coste) => {
    const heroe = HEROES.find(item => item.coste === coste);
    return total + (heroe ? heroe.fuerza + heroe.inteligencia + heroe.velocidad : 0);
  }, 0);
  return Math.round(suma / 3);
}

export function disponibleDe(costes: number[]): number {
  return LIMITE - costes.reduce((total, coste) => total + coste, 0);
}

// Define el estado y los valores derivados del modelo de señales del laboratorio.
