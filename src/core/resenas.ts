// R-VIS-08: lógica del bucle de reseñas, válida para cualquier cantidad de tarjetas.

/** R-VIS-08: la pista muestra el juego completo dos veces para que el bucle no tenga salto. */
export function duplicarParaBucle<T>(resenas: readonly T[]): T[] {
  return [...resenas, ...resenas];
}

/** R-VIS-08: px que avanza la pista por ciclo = ancho de un juego completo de tarjetas con su separación. */
export function avanceDeCiclo(cantidad: number, anchoTarjeta: number, separacion: number): number {
  return cantidad * (anchoTarjeta + separacion);
}
