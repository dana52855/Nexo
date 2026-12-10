export type Heroe = {
  id: number;
  nombre: string;
  rol: string;
  poder?: string;
  faccion?: string | { nombre: string };
  coste: number;
  fuerza: number;
  inteligencia: number;
  velocidad: number;
  arte?: { retrato: string; cuerpoCompleto?: string; columna: number; fila: number; columnas: number; filas: number };
};

export type Mision = {
  id: number;
  nombre: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};

// Define los tipos de datos compartidos por la lógica de dominio.
