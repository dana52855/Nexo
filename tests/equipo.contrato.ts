export function probarReducer(
  reducer: (estado: number[], accion: { tipo: string; id?: number }) => number[],
): boolean {
  function iguales(actual: number[], esperado: number[]): boolean {
    return Array.isArray(actual) && actual.length === esperado.length &&
      esperado.every((id, i) => actual[i] === id);
  }

  function comprobar(
    estado: number[],
    accion: { tipo: string; id?: number },
    esperado: number[],
  ): boolean {
    const original = [...estado];
    Object.freeze(estado);
    const resultado = reducer(estado, accion);
    return iguales(resultado, esperado) && iguales(estado, original);
  }

  try {
    return (
      comprobar([], { tipo: "añadir", id: 37 }, [37]) &&
      comprobar([37, 12], { tipo: "añadir", id: 92 }, [37, 12, 92]) &&
      comprobar([37, 12, 92], { tipo: "añadir", id: 8 }, [37, 12, 92, 8]) &&
      comprobar([37, 12], { tipo: "añadir", id: 37 }, [37, 12]) &&
      comprobar([37, 12, 92, 8], { tipo: "añadir", id: 55 }, [37, 12, 92, 8]) &&
      comprobar([37, 12, 92], { tipo: "retirar", id: 12 }, [37, 92]) &&
      comprobar([37], { tipo: "retirar", id: 37 }, []) &&
      comprobar([37, 12], { tipo: "retirar", id: 55 }, [37, 12]) &&
      comprobar([37, 12, 92], { tipo: "vaciar" }, []) &&
      comprobar([], { tipo: "vaciar" }, [])
    );
  } catch {
    return false;
  }
}

// Define comprobaciones del contrato de comportamiento del equipo.
