import { expect, test } from "vitest";
import { serializarFiltros } from "@dominio/filtros";

test("el alias de dominio resuelve funciones reales", () => {
  expect(serializarFiltros("Raíz", "Defensa")).toBe("nombre=Ra%C3%ADz&rol=Defensa");
});
