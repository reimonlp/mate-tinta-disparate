import fc from 'fast-check';
import { describe, it } from 'vitest';
import { ordenarPorOrden } from './orden';

const orden = fc.option(fc.integer({ min: -1000, max: 1000 }), { nil: undefined });
// Cada entrada lleva su posición original como `id`, único, para verificar permutación y estabilidad.
const entradas = fc
  .array(fc.record({ orden }), { maxLength: 40 })
  .map((datas) => datas.map((data, id) => ({ id, data })));
const clave = (e: { data: { orden?: number } }) => e.data.orden || 0;

describe('ordenarPorOrden (R-PUB-11, R-PUB-12)', () => {
  it('queda ascendente por orden, con orden ausente como 0', () => {
    fc.assert(
      fc.property(entradas, (xs) => {
        const r = ordenarPorOrden(xs);
        return r.every((e, i) => i === 0 || clave(r[i - 1]) <= clave(e));
      }),
    );
  });

  it('es una permutación: conserva exactamente las mismas entradas', () => {
    fc.assert(
      fc.property(entradas, (xs) => {
        const ids = ordenarPorOrden(xs).map((e) => e.id).sort((a, b) => a - b);
        return ids.length === xs.length && ids.every((id, i) => id === i);
      }),
    );
  });

  it('es estable: con el mismo orden respeta el orden original', () => {
    fc.assert(
      fc.property(entradas, (xs) => {
        const r = ordenarPorOrden(xs);
        return r.every((e, i) => i === 0 || clave(r[i - 1]) !== clave(e) || r[i - 1].id < e.id);
      }),
    );
  });

  it('es idempotente', () => {
    fc.assert(
      fc.property(entradas, (xs) => {
        const una = ordenarPorOrden(xs);
        const dos = ordenarPorOrden(una);
        return dos.every((e, i) => e === una[i]);
      }),
    );
  });

  it('no muta la entrada', () => {
    fc.assert(
      fc.property(entradas, (xs) => {
        const ids = xs.map((e) => e.id);
        ordenarPorOrden(xs);
        return xs.every((e, i) => e.id === ids[i]);
      }),
    );
  });
});
