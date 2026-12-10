import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const css = (await readFile(new URL("../packages/estilos/escalas.css", import.meta.url), "utf8")).replace(/\/\*[\s\S]*?\*\//g, "").trim();
const regla = /^:root\s*\{([^{}]*)\}$/.exec(css);
const entradas = (regla?.[1] ?? "").split(";").map(linea => linea.trim()).filter(Boolean).map(linea => linea.split(":").map(campo => campo.trim()));
const tokens = new Map(entradas);

test("una regla con 31 declaraciones únicas no vacías", () => {
  assert.ok(regla);
  assert.equal(entradas.length, 31);
  assert.equal(tokens.size, 31);
  assert.ok([...tokens.values()].every(Boolean));
});
test("texto en rem: equivalencia exacta a los px del enunciado", () => {
  for (const [nombre, px] of Object.entries({ xs: 11, sm: 13, base: 16, lg: 24 })) assert.equal(tokens.get("--texto-" + nombre), `${px / 16}rem`);
});
test("títulos fluidos con los límites y preferidos indicados", () => {
  assert.equal(tokens.get("--texto-titulo"), "clamp(1.875rem, 3vw, 2.625rem)");
  assert.equal(tokens.get("--texto-display"), "clamp(3.25rem, 6vw, 5.25rem)");
});
test("nueve espacios en rem y escalado matemático al cambiar la raíz", () => {
  [4, 8, 12, 16, 24, 32, 48, 64, 80].forEach((px, i) => {
    assert.equal(tokens.get("--espacio-" + (i + 1)), `${px / 16}rem`);
  });
  assert.equal(parseFloat(tokens.get("--texto-base")) * 20, 20);
  assert.equal(parseFloat(tokens.get("--espacio-5")) * 20, 30);
});
test("sombra y curva coinciden con la pista", () => {
  assert.equal(tokens.get("--sombra-elevada"), "0 12px 28px #0004");
  assert.equal(tokens.get("--curva-nexo"), "cubic-bezier(0.22, 1, 0.36, 1)");
});
test("valores provisionales tienen unidades apropiadas y duraciones crecientes", () => {
  for (const nombre of ["altura-linea", "altura-linea-titulo"]) assert.match(tokens.get("--" + nombre), /^\d+(\.\d+)?$/);
  for (const nombre of ["interletra-titulo", "interletra-etiqueta"]) assert.match(tokens.get("--" + nombre), /^-?\d+(\.\d+)?em$/);
  for (const nombre of ["sm", "md", "lg", "pildora"]) assert.match(tokens.get("--radio-" + nombre), /^\d+px$/);
  const tiempos = ["rapida", "media", "lenta"].map(nombre => tokens.get("--duracion-" + nombre));
  tiempos.forEach(tiempo => assert.match(tiempo, /^\d+ms$/));
  assert.ok(parseFloat(tiempos[0]) < parseFloat(tiempos[1]) && parseFloat(tiempos[1]) < parseFloat(tiempos[2]));
  assert.match(tokens.get("--ancho-maximo"), /^\d+(px|rem)$/);
  assert.match(tokens.get("--margen-pagina"), /^\d+(%|rem)$/);
  assert.match(tokens.get("--sombra-dialogo"), /^0 \d+px \d+px #[0-9a-f]{4}$/);
});

test("valores confirmados por el comprobador docente", () => {
  assert.equal(tokens.get("--interletra-etiqueta"), "0.2em");
  assert.equal(tokens.get("--radio-lg"), "14px");
  assert.equal(tokens.get("--sombra-dialogo"), "0 30px 100px #0008");
  assert.equal(tokens.get("--duracion-rapida"), "180ms");
  assert.equal(tokens.get("--duracion-lenta"), "450ms");
});

// Comprueba las escalas de diseño compartidas y sus valores.
