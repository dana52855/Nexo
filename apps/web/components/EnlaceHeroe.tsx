import React from "react";

export function rutaHeroe(id: number): string {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("El ID debe ser un entero positivo");
  }

  return `/heroes/${id}`;
}

export function EnlaceHeroe({ heroe }: { heroe: { id: number; nombre: string } }) {
  return <a href={rutaHeroe(heroe.id)}>{heroe.nombre}</a>;
}

// Construye la ruta del expediente de un héroe y muestra un enlace para acceder a ella.
