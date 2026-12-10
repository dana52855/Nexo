export function normalizarIds(valor: unknown): number[] {
  if (!Array.isArray(valor)) {
    return [];
  }

  const ids = valor.filter(
    (id): id is number =>
      typeof id === "number" &&
      Number.isInteger(id) &&
      id > 0
  );

  return [...new Set(ids)];
}

// Normaliza los identificadores de los héroes de una selección.
