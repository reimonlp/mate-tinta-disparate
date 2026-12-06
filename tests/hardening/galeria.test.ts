import { describe, expect, it } from 'vitest';
import { esFotoDeGaleria } from '../../src/core/galeria';

// Endurecimiento de la regla de extensiones (R-PUB-09): el mutador por tokens no toca
// la expresión regular, así que cada borde se afirma acá.
describe('esFotoDeGaleria (R-PUB-09)', () => {
  it.each(['a.jpg', 'a.jpeg', 'a.png', 'a.webp', 'a.gif', 'A.JPG', 'A.JpEg', 'A.PNG', 'A.WebP', 'A.GIF'])(
    'acepta %s',
    (nombre) => {
      expect(esFotoDeGaleria(nombre)).toBe(true);
    },
  );

  it.each(['a.jpg.txt', 'a.txt.jpg.bak', 'jpg', 'ajpg', 'a.svg', 'a.bmp', 'a.jpgx', 'a.jp', '', '.gitkeep'])(
    'rechaza %j',
    (nombre) => {
      expect(esFotoDeGaleria(nombre)).toBe(false);
    },
  );

  it('exige el punto antes de la extensión y que sea el final del nombre', () => {
    expect(esFotoDeGaleria('foto-png')).toBe(false);
    expect(esFotoDeGaleria('foto.png.zip')).toBe(false);
    expect(esFotoDeGaleria('.png')).toBe(true);
  });
});
