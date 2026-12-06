import fc from 'fast-check';
import { describe, it } from 'vitest';
import { avanceDeCiclo, cantidadDeResenas, duplicarParaBucle } from './resenas';

const listas = fc.array(fc.string(), { maxLength: 50 });
const medida = fc.integer({ min: 0, max: 5000 });

describe('duplicarParaBucle (R-VIS-08)', () => {
  it('tiene el doble de elementos y repite el juego completo en el mismo orden', () => {
    fc.assert(
      fc.property(listas, (xs) => {
        const bucle = duplicarParaBucle(xs);
        return (
          bucle.length === 2 * xs.length &&
          bucle.slice(0, xs.length).every((x, i) => x === xs[i]) &&
          bucle.slice(xs.length).every((x, i) => x === xs[i])
        );
      }),
    );
  });

  it('no muta la lista original', () => {
    fc.assert(
      fc.property(listas, (xs) => {
        const copia = [...xs];
        duplicarParaBucle(xs);
        return xs.length === copia.length && xs.every((x, i) => x === copia[i]);
      }),
    );
  });
});

describe('avanceDeCiclo (R-VIS-08)', () => {
  it('es cantidad * (ancho + separación) para cualquier cantidad', () => {
    fc.assert(
      fc.property(fc.nat(200), medida, medida, (n, ancho, sep) => avanceDeCiclo(n, ancho, sep) === n * (ancho + sep)),
    );
  });

  it('es aditivo: dos juegos avanzan lo que avanza cada uno', () => {
    fc.assert(
      fc.property(
        fc.nat(100),
        fc.nat(100),
        medida,
        medida,
        (a, b, ancho, sep) => avanceDeCiclo(a + b, ancho, sep) === avanceDeCiclo(a, ancho, sep) + avanceDeCiclo(b, ancho, sep),
      ),
    );
  });

  it('es monótono en la cantidad', () => {
    fc.assert(
      fc.property(fc.nat(200), medida, medida, (n, ancho, sep) => avanceDeCiclo(n + 1, ancho, sep) >= avanceDeCiclo(n, ancho, sep)),
    );
  });
});

describe('cantidadDeResenas (R-VIS-08)', () => {
  it('es la inversa de duplicarParaBucle sobre la cantidad de tarjetas', () => {
    fc.assert(fc.property(listas, (xs) => cantidadDeResenas(duplicarParaBucle(xs).length) === xs.length));
  });
});
