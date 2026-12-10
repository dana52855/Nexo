export function crearCacheCatalogo<T>(
  cargar: () => Promise<T>
): { obtener: () => Promise<T>; invalidar: () => void } {
  let actual: Promise<T> | undefined;

  function obtener(): Promise<T> {
    if (actual !== undefined) {
      return actual;
    }
    try {
      const nueva = Promise.resolve(cargar()).catch(error => {
        if (actual === nueva) {
          actual = undefined;
        }
        throw error;
      });
      actual = nueva;
      return nueva;
    } catch (error) {
      return Promise.reject(error);
    }
  }

  function invalidar(): void {
    actual = undefined;
  }

  return { obtener, invalidar };
}

// Gestiona la caché del catálogo para reutilizar los datos y evitar consultas innecesarias.
