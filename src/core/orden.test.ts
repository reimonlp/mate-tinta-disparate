import { describe, expect, it } from 'vitest';
import { ordenarPorOrden } from './orden';

const e = (nombre: string, orden?: number) => ({ nombre, data: { orden } });

describe('ordenarPorOrden (R-PUB-11, R-PUB-12)', () => {
  it('ordena de forma ascendente por orden', () => {
    expect(ordenarPorOrden([e('c', 3), e('a', 1), e('b', 2)]).map((x) => x.nombre)).toEqual(['a', 'b', 'c']);
  });

  it('trata el orden ausente como 0', () => {
    expect(ordenarPorOrden([e('b', 1), e('a')]).map((x) => x.nombre)).toEqual(['a', 'b']);
  });

  it('no muta la lista original', () => {
    const original = [e('b', 2), e('a', 1)];
    ordenarPorOrden(original);
    expect(original.map((x) => x.nombre)).toEqual(['b', 'a']);
  });

  it('con cero entradas devuelve una lista vacía', () => {
    expect(ordenarPorOrden([])).toEqual([]);
  });
});
