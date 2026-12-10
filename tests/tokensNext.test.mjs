import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const leer = ruta => readFile(new URL("../" + ruta, import.meta.url), "utf8");
const global = (await leer("apps/web/app/globals.css")).replace(/\/\*[\s\S]*?\*\//g, "").trim();
const layout = await leer("apps/web/app/layout.tsx");
const config = await leer("apps/web/next.config.ts");
test("cuatro importaciones compartidas antes de root y en orden", () => {
  const esperado = ["primitivos", "escalas", "semanticos", "base"];
  const imports = [...global.matchAll(/@import "\.\.\/\.\.\/\.\.\/packages\/estilos\/(\w+)\.css";/g)];
  assert.deepEqual(imports.map(m => m[1]), esperado);
  assert.ok(imports.every(m => m.index < global.indexOf(":root")));
});
test("root redefine únicamente dos fuentes con respaldo", () => {
  const regla = /:root\s*\{([^{}]*)\}\s*$/.exec(global);
  assert.ok(regla);
  const declaraciones = Object.fromEntries(regla[1].split(";").map(s => s.trim()).filter(Boolean).map(s => s.split(":").map(v => v.trim())));
  assert.deepEqual(declaraciones, {
    "--nexo-fuente-texto": "var(--fuente-dm-sans), system-ui, sans-serif",
    "--nexo-fuente-titulo": "var(--fuente-space-grotesk), system-ui, sans-serif",
  });
  assert.doesNotMatch(global, /#[0-9a-f]{3,8}\b|--color-/i);
});
test("layout carga ambas fuentes y registra sus variables en html", () => {
  assert.match(layout, /import\s*\{\s*DM_Sans,\s*Space_Grotesk\s*\}\s*from "next\/font\/google"/);
  assert.match(layout, /DM_Sans\(\{[^}]*variable: "--fuente-dm-sans"/);
  assert.match(layout, /Space_Grotesk\(\{[^}]*variable: "--fuente-space-grotesk"/);
  assert.match(layout, /<html[^>]*dmSans\.variable[^>]*spaceGrotesk\.variable/);
  assert.match(layout, /import "\.\/globals\.css"/);
});
test("Next conserva acceso al monorepo y estilos locales sin colores duplicados", async () => {
  assert.match(config, /root:\s*path\.join\(__dirname,\s*"\.\.\/\.\."\)/);
  const fuentes = await Promise.all(["primitivos", "escalas", "semanticos"].map(n => leer("packages/estilos/" + n + ".css")));
  const tokens = new Set(fuentes.flatMap(css => [...css.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1])));
  for (const ruta of ["apps/web/app/componentes.css", "apps/web/app/esqueleto.css"]) {
    const css = await leer(ruta);
    assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|\brgba?\(/i);
    for (const [, token] of css.matchAll(/var\((--[\w-]+)\)/g)) assert.ok(tokens.has(token), token);
  }
});

// Comprueba la integración de los tokens de diseño en la aplicación Next.js.
