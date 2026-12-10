import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { luminancia, contraste, cumpleAA } from "../packages/estilos/contraste";

const leer = (archivo: string) => readFileSync(new URL("../packages/estilos/" + archivo + ".css", import.meta.url), "utf8");
const primitivos = new Map([...leer("primitivos").matchAll(/(--nexo-[\w-]+):\s*(#[0-9a-f]{6});/gi)].map(m => [m[1], m[2]]));
const semanticos = leer("semanticos");
function resolver(nombre: string, tema = false): string {
  const root = /:root\s*\{([^}]+)\}/.exec(semanticos)?.[1] ?? "";
  const formacion = /\.tema-formacion\s*\{([^}]+)\}/.exec(semanticos)?.[1] ?? "";
  const buscar = (css: string) => new Map([...css.matchAll(/(--color-[\w-]+):\s*var\((--nexo-[\w-]+)\);/g)].map(m => [m[1], m[2]])).get(nombre);
  const ref = (tema ? buscar(formacion) : undefined) ?? buscar(root);
  const color = ref ? primitivos.get(ref) : undefined;
  if (!color) throw new Error("Token sin color: " + nombre);
  return color;
}

describe("contraste WCAG", () => {
  test("negro y blanco, simetría y colores idénticos", () => {
    expect(luminancia("#000000")).toBe(0);
    expect(luminancia("#FFFFFF")).toBe(1);
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
    expect(contraste("#c9ee85", "#C9EE85")).toBe(1);
  });
  test("linealiza ambos tramos de sRGB", () => {
    expect(luminancia("#0a0a0a")).toBeCloseTo((10 / 255) / 12.92, 12);
    expect(luminancia("#0b0b0b")).toBeCloseTo(((11 / 255 + 0.055) / 1.055) ** 2.4, 12);
  });
  test.each(["#abc", "123456", "#1234567", "#zzzzzz", " #ffffff", "#ffffff\n", ""])("rechaza hexadecimal inválido %j", hex => {
    expect(() => luminancia(hex)).toThrow(Error);
    expect(() => contraste("#ffffff", hex)).toThrow(Error);
    expect(() => cumpleAA(hex, "#ffffff")).toThrow(Error);
  });
  test("distingue texto normal y grande", () => {
    expect(contraste("#777777", "#ffffff")).toBe(4.48);
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
    expect(cumpleAA("#767676", "#ffffff")).toBe(true);
  });
});

const pares = [
  ["--color-texto", "--color-superficie", false, 14.03],
  ["--color-texto-suave", "--color-superficie", false, 9.98],
  ["--color-texto-tenue", "--color-superficie", false, 7.51],
  ["--color-acento", "--color-fondo", false, 13.82],
  ["--color-acento", "--color-fondo", true, 10.68],
  ["--color-sobre-acento", "--color-acento", false, 12.43],
  ["--color-sobre-acento", "--color-acento", true, 9.61],
] as const;

describe("paleta real de NEXO", () => {
  test.each(pares)("%s sobre %s (formación=%s)", (texto, fondo, tema, esperado) => {
    const a = resolver(texto, tema), b = resolver(fondo, tema);
    expect(contraste(a, b)).toBe(esperado);
    expect(cumpleAA(a, b)).toBe(true);
  });
  test("borde decorativo insuficiente; borde fuerte supera 3:1", () => {
    expect(contraste(resolver("--color-borde"), resolver("--color-fondo"))).toBe(1.71);
    for (const fondo of ["--color-fondo", "--color-superficie", "--color-superficie-elevada"]) {
      expect(contraste(resolver("--color-borde-fuerte"), resolver(fondo))).toBeGreaterThanOrEqual(3);
    }
  });
});

// Comprueba los cálculos de contraste y los criterios de accesibilidad de colores.
