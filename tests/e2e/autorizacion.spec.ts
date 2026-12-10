import { expect, test } from "@playwright/test";

// Se ejecuta contra la futura aplicación Next.js (API v2), sin sesión previa.
// No requiere credenciales ni modifica equipos de otras personas.
test("una persona sin sesión no puede abrir Mis equipos", async ({ page }) => {
  await page.goto("/equipos");
  await expect(page).toHaveURL(/\/ingresar(?:[/?#]|$)/);
  await expect(page.getByRole("button", { name: /^ingresar$/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /guardar equipo|eliminar equipo/i })).toHaveCount(0);
});

// Comprueba desde el navegador las restricciones de acceso a las vistas protegidas.
