import { expect, test } from "vitest";

// Experimento negativo aislado: nunca fusionar esta rama.
test("CI detiene el build cuando una prueba falla", () => {
  expect(1).toBe(2);
});
