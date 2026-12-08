import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { validarCatalogo } from "../../../packages/dominio/catalogo";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { TarjetaHeroe } from "./TarjetaHeroe";

export function App() {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [heroeSeleccionado, setHeroeSeleccionado] = useState<Heroe | null>(null);
  const [intento, setIntento] = useState(0);
  const [texto, setTexto] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setCarga({ estado: "cargando" });

    async function cargarCatalogo() {
      try {
        let datos: unknown;

        if (import.meta.env.DEV && new URLSearchParams(window.location.search).get("fixture") === "catalogo-invalido") {
          const { catalogoInvalido } = await import("./fixtures/catalogo-invalido");
          datos = catalogoInvalido;
        } else {
          const respuesta = await fetch(
            (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo",
            { signal: controller.signal }
          );
          if (!respuesta.ok) throw new Error("No pudimos cargar los héroes");
          datos = await respuesta.json();
        }

        const resultado = validarCatalogo(datos);
        if (!controller.signal.aborted) setCarga(resultado);
      } catch (error: unknown) {
        if (!controller.signal.aborted) {
          setCarga({
            estado: "error",
            mensaje: error instanceof Error ? error.message : "No pudimos cargar los héroes",
          });
        }
      }
    }

    void cargarCatalogo();
    return () => controller.abort();
  }, [intento]);

  const heroesFiltrados = carga.estado === "listo"
    ? filtrarHeroes(carga.datos, texto)
    : [];

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO · Reclutamiento</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>

      <p role="status">
        {heroeSeleccionado
          ? `Héroe seleccionado: ${heroeSeleccionado.nombre}`
          : "Ningún héroe seleccionado"}
      </p>

      {carga.estado === "cargando" ? (
        <p role="status">Buscando héroes…</p>
      ) : carga.estado === "error" ? (
        <div role="alert">
          <p>{carga.mensaje}</p>
          <button type="button" onClick={() => setIntento(n => n + 1)}>
            Reintentar
          </button>
        </div>
      ) : (
        <>
          <h2>{carga.datos.length} héroes disponibles</h2>
          <div className="buscador">
            <label htmlFor="buscar-heroe">Buscar héroe por nombre</label>
            <input
              id="buscar-heroe"
              type="search"
              value={texto}
              placeholder="Ej. Bruma"
              onChange={evento => setTexto(evento.target.value)}
            />
          </div>
          <p role="status">{heroesFiltrados.length} de {carga.datos.length} héroes</p>
          {heroesFiltrados.length === 0 ? (
            <p>No se encontraron héroes.</p>
          ) : (
            <div className="catalogo">
              {heroesFiltrados.map(heroe => (
                <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={setHeroeSeleccionado} />
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
