import type { ProfilerOnRenderCallback } from "react";

const contadores = new Map<string, number>();

function mostrar() {
  const destino = document.getElementById("mediciones");
  if (destino) {
    destino.textContent = [...contadores].map(([id, n]) => `${id}: ${n} actualizaciones`).join("\n") || "Sin mediciones todavía.";
  }
}

export const medir: ProfilerOnRenderCallback = (id, fase) => {
  if (!contadores.has(id)) contadores.set(id, 0);
  if (fase !== "mount") contadores.set(id, (contadores.get(id) ?? 0) + 1);
  mostrar();
};

document.getElementById("reiniciar-mediciones")?.addEventListener("click", () => {
  for (const id of contadores.keys()) contadores.set(id, 0);
  mostrar();
});

// Registra las mediciones utilizadas para comparar el comportamiento del laboratorio de señales.
