export function luminancia(hex: string): number {
  if (hex.length !== 7 || !/^#[0-9a-f]{6}$/i.test(hex)) {
    throw new Error("Color hexadecimal inválido");
  }

  function linealizar(valor: number): number {
    const c = valor / 255;

    return c <= 0.04045
      ? c / 12.92
      : ((c + 0.055) / 1.055) ** 2.4;
  }

  const r = linealizar(parseInt(hex.slice(1, 3), 16));
  const g = linealizar(parseInt(hex.slice(3, 5), 16));
  const b = linealizar(parseInt(hex.slice(5, 7), 16));

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function razonContraste(a: string, b: string): number {
  const l1 = luminancia(a);
  const l2 = luminancia(b);

  return (Math.max(l1, l2) + 0.05) /
         (Math.min(l1, l2) + 0.05);
}

export function contraste(a: string, b: string): number {
  return Math.round(razonContraste(a, b) * 100) / 100;
}

export function cumpleAA(
  texto: string,
  fondo: string,
  grande = false
): boolean {
  return razonContraste(texto, fondo) >= (grande ? 3 : 4.5);
}

// Calcula el contraste entre colores para comprobar su accesibilidad visual.
