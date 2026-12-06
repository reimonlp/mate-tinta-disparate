import { describe, expect, it } from 'vitest';
import { altDeFoto, fotosDeGaleria } from './galeria';

describe('fotosDeGaleria (R-PUB-09)', () => {
  it('lista solo imágenes, sin distinguir mayúsculas, en orden descendente por nombre', () => {
    expect(fotosDeGaleria(['a.jpg', 'notas.txt', 'c.WEBP', 'b.png', 'd.gif', 'e.jpeg', 'f.svg'])).toEqual([
      'e.jpeg',
      'd.gif',
      'c.WEBP',
      'b.png',
      'a.jpg',
    ]);
  });

  it('sin fotos devuelve una lista vacía', () => {
    expect(fotosDeGaleria([])).toEqual([]);
    expect(fotosDeGaleria(['.gitkeep'])).toEqual([]);
  });
});

describe('altDeFoto (R-PUB-09)', () => {
  it('antepone el texto fijo al nombre de archivo', () => {
    expect(altDeFoto('a.jpg')).toBe('Registro fotográfico - a.jpg');
  });
});
