import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../packages/dominio/resumir.ts";

// Busca una formación válida de 2 a 4 agentes. Conserva tantos seleccionados
// como sea posible, después minimiza el coste y favorece la mayor potencia.
export function proponerEquipo(heroes: Heroe[], ids: number[], mision: Mision): number[] | null {
  const seleccion = new Set(ids);
  const disponibles = heroes.filter(h => h.coste >= 0 && h.coste <= mision.presupuesto);
  let mejor: number[] | null = null;
  let conservados = -1;
  let costeMejor = Infinity;
  let potenciaMejor = -Infinity;
  function explorar(inicio: number, grupo: Heroe[], coste: number) {
    if (grupo.length >= 2) {
      const resumen = resumirEquipo(grupo);
      if (resumen.potencia >= mision.objetivo && mision.rolesRequeridos.every(rol => resumen.roles.includes(rol))) {
        const cantidad = grupo.filter(h => seleccion.has(h.id)).length;
        if (cantidad > conservados || cantidad === conservados && (coste < costeMejor || coste === costeMejor && resumen.potencia > potenciaMejor)) {
          mejor = grupo.map(h => h.id);
          conservados = cantidad;
          costeMejor = coste;
          potenciaMejor = resumen.potencia;
        }
      }
    }
    if (grupo.length === 4) return;
    for (let i = inicio; i < disponibles.length; i++) {
      const heroe = disponibles[i];
      if (coste + heroe.coste <= mision.presupuesto) explorar(i + 1, [...grupo, heroe], coste + heroe.coste);
    }
  }
  explorar(0, [], 0);
  return mejor;
}
