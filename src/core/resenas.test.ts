import { describe, expect, it } from 'vitest';
import { avanceDeCiclo, cantidadDeResenas, duplicarParaBucle } from './resenas';

describe('duplicarParaBucle (R-VIS-08)', () => {
  it('repite el juego completo una vez, en el mismo orden', () => {
    expect(duplicarParaBucle(['a', 'b', 'c'])).toEqual(['a', 'b', 'c', 'a', 'b', 'c']);
  });

  it('funciona con una sola reseña', () => {
    expect(duplicarParaBucle(['a'])).toEqual(['a', 'a']);
  });

  it('no muta la lista original', () => {
    const original = ['a', 'b'];
    duplicarParaBucle(original);
    expect(original).toEqual(['a', 'b']);
  });
});

describe('avanceDeCiclo (R-VIS-08)', () => {
  it.each([1, 3, 5, 8])(
    'avanza el ancho de un juego de %i tarjetas con la separación tras cada una',
    (cantidad) => {
      // Cada tarjeta se corre ancho + separación: tras el juego completo la
      // primera copia queda exactamente donde estaba la segunda.
      expect(avanceDeCiclo(cantidad, 350, 32)).toBe(cantidad * 382);
    },
  );

  it('crece linealmente con la cantidad, sin constantes para tres tarjetas', () => {
    expect(avanceDeCiclo(4, 200, 10) - avanceDeCiclo(3, 200, 10)).toBe(210);
  });

  it('es cero sin reseñas', () => {
    expect(avanceDeCiclo(0, 350, 32)).toBe(0);
  });
});

describe('cantidadDeResenas (R-VIS-08)', () => {
  it('es la mitad de las tarjetas de una pista duplicada', () => {
    expect(cantidadDeResenas(duplicarParaBucle(['a', 'b', 'c']).length)).toBe(3);
    expect(cantidadDeResenas(0)).toBe(0);
  });
});
