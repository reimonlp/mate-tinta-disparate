// R-PUB-11 y R-PUB-12: las entradas de dudas y encuentros se ordenan de forma ascendente por `orden`.

interface ConOrden {
  data: { orden?: number };
}

/** R-PUB-11, R-PUB-12: un `orden` ausente cuenta como 0. */
function ordenDe(entrada: ConOrden): number {
  return entrada.data.orden || 0;
}

/** R-PUB-11, R-PUB-12: devuelve una copia ordenada de forma ascendente por `orden`; es estable y no muta la entrada. */
export function ordenarPorOrden<T extends ConOrden>(entradas: readonly T[]): T[] {
  return [...entradas].sort((a, b) => ordenDe(a) - ordenDe(b));
}
