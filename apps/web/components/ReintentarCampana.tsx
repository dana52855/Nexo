"use client";

import { useRouter } from "next/navigation";

export function ReintentarCampana() {
  const router = useRouter();
  return <button type="button" className="boton-primario" onClick={() => router.refresh()}>Reintentar</button>;
}
