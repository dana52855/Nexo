export type Evidencia = {
  paso: number;
  ruta: string;
  simbolo: string;
  prueba: string;
};

export function revisarEntrega(
  evidencias: Evidencia[]
): { lista: boolean; faltantes: number[] } {
  const porPaso = new Map<number, Evidencia[]>();
  for (const evidencia of evidencias) {
    const paso = evidencia.paso;
    if (!Number.isInteger(paso) || paso < 1 || paso > 29) continue;
    const existentes = porPaso.get(paso) ?? [];
    porPaso.set(paso, [...existentes, evidencia]);
  }
  const pasos = Array.from({ length: 29 }, (_, i) => i + 1);
  const faltantes = pasos.filter(paso => {
    const registros = porPaso.get(paso) ?? [];
    if (registros.length !== 1) return true;
    const { ruta, simbolo, prueba } = registros[0];
    return ![ruta, simbolo, prueba].every(campo => campo.trim().length > 0);
  });
  return { lista: faltantes.length === 0, faltantes };
}

// Comprueba que los 29 pasos de la entrega tengan una evidencia única y completa e identifica los faltantes.
