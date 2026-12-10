import { readFile } from "node:fs/promises";
import { revisarEntrega } from "../packages/dominio/revisarEntrega.ts";

const texto = await readFile(new URL("../docs/evidencias.md", import.meta.url), "utf8");
const evidencias = texto.split("\n").filter(linea => /^\|\s*\d+\s*\|/.test(linea)).map(linea => {
  const [, paso, , ruta, simbolo, prueba] = linea.split("|").map(campo => campo.trim());
  return { paso: Number(paso), ruta, simbolo, prueba };
});
const resultado = revisarEntrega(evidencias);
console.log(JSON.stringify(resultado, null, 2));
if (!resultado.lista) process.exitCode = 1;

// Comprueba las evidencias y los pasos requeridos para la entrega.
