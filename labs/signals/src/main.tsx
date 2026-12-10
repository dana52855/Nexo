import { createContext, memo, Profiler, useContext, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { computed, signal } from "@preact/signals-core";
import { useSignals } from "@preact/signals-react/runtime";
import { crearPresupuesto } from "./presupuesto";
import { HEROES, LIMITE, disponibleDe, potenciaDe } from "./modelo";
import { medir } from "./mediciones";
import "./style.css";

type ControlesProps = { costes: number[]; añadir: (coste: number) => void; retirar: (indice: number) => void };
function Controles({ costes, añadir, retirar }: ControlesProps) {
  return (
    <div>
      <div className="acciones">
        {HEROES.map(heroe => (
          <button key={heroe.coste} disabled={costes.includes(heroe.coste) || costes.length >= 4}
            onClick={() => añadir(heroe.coste)}>Reclutar {heroe.nombre} ({heroe.coste})</button>
        ))}
      </div>
      <ul>
        {costes.map((coste, indice) => (
          <li key={coste}>{HEROES.find(heroe => heroe.coste === coste)?.nombre} · {coste}
            <button onClick={() => retirar(indice)}>Retirar</button>
          </li>
        ))}
      </ul>
      {!costes.length && <p>Sin integrantes.</p>}
    </div>
  );
}

const presupuesto = crearPresupuesto(LIMITE);
const potencia = computed(() => potenciaDe(presupuesto.costes.value));
const turno = signal(0);

const SaldoSignals = memo(function SaldoSignals() {
  useSignals();
  return <p>Disponible: <strong>{presupuesto.disponible.value}</strong></p>;
});
const PotenciaSignals = memo(function PotenciaSignals() {
  useSignals();
  return <p>Potencia: <strong>{potencia.value}</strong></p>;
});
const TurnoSignals = memo(function TurnoSignals() {
  useSignals();
  return <p>Turno independiente: {turno.value} <button onClick={() => turno.value++}>Cambiar turno</button></p>;
});
const EquipoSignals = memo(function EquipoSignals() {
  useSignals();
  return <Controles costes={presupuesto.costes.value} añadir={presupuesto.añadir} retirar={presupuesto.retirar} />;
});

type EstadoContexto = ControlesProps & { turno: number; avanzar: () => void };
const EquipoContexto = createContext<EstadoContexto | null>(null);
function useEquipoContexto() {
  const contexto = useContext(EquipoContexto);
  if (!contexto) throw new Error("Falta el proveedor.");
  return contexto;
}
function ProveedorReact({ children }: { children: ReactNode }) {
  const [costes, setCostes] = useState<number[]>([]);
  const [turno, setTurno] = useState(0);
  return <EquipoContexto.Provider value={{
    costes, turno, avanzar: () => setTurno(n => n + 1),
    añadir: coste => setCostes(actual => [...actual, coste]),
    retirar: indice => setCostes(actual => actual.filter((_, i) => i !== indice)),
  }}>{children}</EquipoContexto.Provider>;
}
const SaldoReact = memo(function SaldoReact() {
  const { costes } = useEquipoContexto();
  return <p>Disponible: <strong>{disponibleDe(costes)}</strong></p>;
});
const PotenciaReact = memo(function PotenciaReact() {
  const { costes } = useEquipoContexto();
  return <p>Potencia: <strong>{potenciaDe(costes)}</strong></p>;
});
const TurnoReact = memo(function TurnoReact() {
  const { turno, avanzar } = useEquipoContexto();
  return <p>Turno independiente: {turno} <button onClick={avanzar}>Cambiar turno</button></p>;
});
const EquipoReact = memo(function EquipoReact() {
  const { costes, añadir, retirar } = useEquipoContexto();
  return <Controles costes={costes} añadir={añadir} retirar={retirar} />;
});

function App() {
  return (
    <main>
      <p className="kicker">NEXO / LABORATORIO 23</p>
      <h1>Signals frente a React Context</h1>
      <p>Presupuesto de prueba: {LIMITE} créditos por panel. Recluta y retira los mismos héroes en ambos paneles y compara los contadores. Cambiar turno no afecta al presupuesto ni a la potencia.</p>
      <div className="paneles">
        <section>
          <h2>Signals</h2>
          <Profiler id="Signals · saldo" onRender={medir}><SaldoSignals /></Profiler>
          <Profiler id="Signals · potencia" onRender={medir}><PotenciaSignals /></Profiler>
          <Profiler id="Signals · equipo" onRender={medir}><EquipoSignals /></Profiler>
          <Profiler id="Signals · turno" onRender={medir}><TurnoSignals /></Profiler>
        </section>
        <section>
          <h2>React Context</h2>
          <ProveedorReact>
            <Profiler id="Context · saldo" onRender={medir}><SaldoReact /></Profiler>
            <Profiler id="Context · potencia" onRender={medir}><PotenciaReact /></Profiler>
            <Profiler id="Context · equipo" onRender={medir}><EquipoReact /></Profiler>
            <Profiler id="Context · turno" onRender={medir}><TurnoReact /></Profiler>
          </ProveedorReact>
        </section>
      </div>
      <p>Los datos son ficticios y no se envían a la API.</p>
    </main>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("No existe el contenedor root.");
createRoot(root).render(<App />);

// Muestra el laboratorio de señales de React y conecta sus controles con el estado y las mediciones.
