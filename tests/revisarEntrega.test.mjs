import { test } from "node:test";
import assert from "node:assert/strict";
import { revisarEntrega } from "../packages/dominio/revisarEntrega.ts";
const evidencia = paso => ({ paso, ruta: "archivo.ts", simbolo: "funcion", prueba: "test" });
const completas = () => Array.from({ length: 29 }, (_, i) => evidencia(i + 1));
test("29 evidencias válidas", () => assert.deepEqual(revisarEntrega(completas()), { lista: true, faltantes: [] }));
test("falta paso 19", () => assert.deepEqual(revisarEntrega(completas().filter(e => e.paso !== 19)), { lista: false, faltantes: [19] }));
test("entrada vacía", () => assert.deepEqual(revisarEntrega([]), { lista: false, faltantes: completas().map(e => e.paso) }));
test("cada campo vacío o de espacios invalida", () => {
  for (const campo of ["ruta", "simbolo", "prueba"]) for (const valor of ["", " \t\n "]) {
    const datos = completas(); datos[5][campo] = valor;
    assert.deepEqual(revisarEntrega(datos), { lista: false, faltantes: [6] });
  }
});
test("duplicados válidos o inválidos cuentan como pendientes", () => {
  assert.deepEqual(revisarEntrega([...completas(), evidencia(29), { ...evidencia(2), prueba: "" }]), { lista: false, faltantes: [2, 29] });
});
test("ignora pasos fuera de rango, decimales y NaN", () => {
  assert.deepEqual(revisarEntrega([...completas(), ...[-1,0,30,1.5,NaN,Infinity].map(evidencia)]), { lista: true, faltantes: [] });
});
test("orden ascendente aunque la entrada esté invertida", () => assert.deepEqual(revisarEntrega(completas().filter(e => ![3,12,28].includes(e.paso)).reverse()), { lista: false, faltantes: [3,12,28] }));
test("acepta espacios externos y no muta la entrada", () => {
  const datos = Object.freeze(completas().map(e => Object.freeze({ ...e, ruta: "  archivo.ts  " })));
  assert.equal(revisarEntrega(datos).lista, true);
  assert.equal(datos[0].ruta, "  archivo.ts  ");
});

// Comprueba la detección de evidencias faltantes o incorrectas en la entrega.
