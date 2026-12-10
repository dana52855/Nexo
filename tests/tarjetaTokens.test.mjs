import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const leer = ruta => readFile(new URL("../" + ruta, import.meta.url), "utf8");
const componentes = ["TarjetaHeroe", "CatalogoCliente", "RetratoHeroe", "Cabecera", "Pendiente", "GestionRecursos"];
const css = await leer("apps/web/components/TarjetaHeroe.module.css");
const reglas = new Map([...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => [m[1].trim(), Object.fromEntries(m[2].split(";").map(s => s.trim()).filter(Boolean).map(s => s.split(":").map(v => v.trim().replace(/\s+/g, " "))))]));
const regla = nombre => { assert.ok(reglas.has(nombre), nombre); return reglas.get(nombre); };

test("tarjeta usa superficie borde radio y transición por tokens", () => {
  const r = regla(".tarjeta");
  assert.equal(r.background, "var(--color-superficie)");
  assert.equal(r.border, "1px solid var(--color-borde)");
  assert.equal(r["border-radius"], "var(--radio-lg)");
  assert.equal(r.overflow, "hidden");
  for (const propiedad of ["border-color", "transform", "box-shadow"]) assert.ok(r.transition.includes(propiedad + " var(--duracion-media) var(--curva-nexo)"));
});
test("hover y selección conservan sus colores semánticos", () => {
  assert.equal(regla(".seleccionada")["border-color"], "var(--color-acento)");
  assert.equal(regla(".seleccionada").background, "var(--color-superficie-activa)");
  assert.equal(regla(".tarjeta.seleccionada:hover")["border-color"], "var(--color-acento)");
  assert.match(css, /\.tarjeta:hover\s*\{\s*border-color: var\(--color-borde-fuerte\);\s*transform: translateY\(-3px\);\s*box-shadow: var\(--sombra-elevada\);/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.tarjeta:hover\s*\{\s*transform: none;/);
});
test("cuerpo rol y nombre usan escalas", () => {
  assert.equal(regla(".cuerpo").padding, "var(--espacio-5)");
  assert.equal(regla(".cuerpo").gap, "var(--espacio-2)");
  assert.equal(regla(".rol")["font-size"], "var(--texto-xs)");
  assert.equal(regla(".rol").color, "var(--color-texto-suave)");
  assert.equal(regla(".nombre")["font-family"], "var(--fuente-titulo)");
  assert.equal(regla(".nombre")["font-size"], "var(--texto-lg)");
  assert.equal(regla(".nombre").margin, "var(--espacio-1) 0 var(--espacio-4)");
});
test("los seis módulos consumen tokens existentes y ningún color literal", async () => {
  const fuentes = await Promise.all(["primitivos", "escalas", "semanticos"].map(n => leer("packages/estilos/" + n + ".css")));
  const tokens = new Set(fuentes.flatMap(s => [...s.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1])));
  for (const componente of componentes) {
    const estilo = await leer("apps/web/components/" + componente + ".module.css");
    const tsx = await leer("apps/web/components/" + componente + ".tsx");
    assert.ok(tsx.includes('import styles from "./' + componente + '.module.css"'));
    assert.doesNotMatch(estilo, /#[0-9a-f]{3,8}\b|\brgba?\(/i);
    assert.doesNotMatch(estilo, /(?:padding|margin|gap|font-size)\s*:[^;{}]*\dpx/);
    for (const [, token] of estilo.matchAll(/var\((--[\w-]+)\)/g)) assert.ok(tokens.has(token), token);
  }
});
test("catálogo mantiene selección y reclutamiento y usa clase global de botón", async () => {
  const tarjeta = await leer("apps/web/components/TarjetaHeroe.tsx");
  const catalogo = await leer("apps/web/components/CatalogoCliente.tsx");
  assert.match(tarjeta, /styles\.tarjeta.*seleccionada \? styles\.seleccionada/);
  assert.match(tarjeta, /className="boton-primario" disabled=\{seleccionada \|\| equipoCompleto\}/);
  assert.match(tarjeta, /onReclutar\(heroe\.id\)/);
  assert.match(catalogo, /seleccionada=\{ids\.includes\(heroe\.id\)\}/);
  assert.match(catalogo, /equipoCompleto=\{ids\.length >= 4\}/);
  const global = await leer("apps/web/app/componentes.css");
  assert.doesNotMatch(global, /\.lista-rendering|\.filtros-rendering|\.retrato-optimizado|\.gestor-recursos/);
});

// Comprueba que la tarjeta de héroe usa los tokens de diseño y los estilos correspondientes.
