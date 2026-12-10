import { expect, test } from "@playwright/test";
import { iniciarSesion, cerrarSesion } from "../../apps/web/lib/autenticacion";
import { listarEquipos } from "../../apps/web/lib/operaciones";

const usuario = process.env.NEXO_ALIAS;
const clave = process.env.NEXO_CLAVE;
test.skip(!usuario || !clave, "Usa una cuenta de prueba propia mediante variables de entorno.");

test("API real: logout revoca el token para consultar equipos", async () => {
  const sesion = await iniciarSesion({ usuario: usuario!, clave: clave! });
  let cerrada = false;
  try {
    const equipos: unknown = await listarEquipos(sesion.token);
    expect(Array.isArray(equipos)).toBe(true);
    await cerrarSesion(sesion.token);
    cerrada = true;
    await expect(listarEquipos(sesion.token)).rejects.toMatchObject({ status: 401 });
  } finally {
    if (!cerrada) await cerrarSesion(sesion.token).catch(() => {});
  }
});

// Comprueba desde el navegador el comportamiento ante una sesión revocada.
