import fc from 'fast-check';
import { describe, it } from 'vitest';
import { altDeFoto, esFotoDeGaleria, fotosDeGaleria } from './galeria';

const extensiones = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'txt', 'md', 'heic', ''];
const mayusculas = (s: string) => s.split('').map((c, i) => (i % 2 ? c.toUpperCase() : c)).join('');
const nombres = fc
  .tuple(fc.string({ maxLength: 12 }), fc.constantFrom(...extensiones), fc.boolean())
  .map(([base, ext, may]) => (ext ? `${base}.${may ? mayusculas(ext) : ext}` : base));
const listas = fc.array(nombres, { maxLength: 40 });

describe('fotosDeGaleria (R-PUB-09)', () => {
  it('solo deja archivos con extensión de imagen admitida, sin distinguir mayúsculas', () => {
    fc.assert(fc.property(listas, (xs) => fotosDeGaleria(xs).every(esFotoDeGaleria)));
    fc.assert(
      fc.property(fc.string({ maxLength: 12 }), fc.constantFrom('jpg', 'jpeg', 'png', 'webp', 'gif'), (base, ext) =>
        esFotoDeGaleria(`${base}.${ext}`) && esFotoDeGaleria(`${base}.${ext.toUpperCase()}`),
      ),
    );
  });

  it('no pierde ni inventa fotos: cuenta igual que las admitidas de la entrada', () => {
    fc.assert(fc.property(listas, (xs) => fotosDeGaleria(xs).length === xs.filter(esFotoDeGaleria).length));
  });

  it('queda en orden descendente por nombre de archivo', () => {
    fc.assert(
      fc.property(listas, (xs) => {
        const r = fotosDeGaleria(xs);
        return r.every((n, i) => i === 0 || r[i - 1].localeCompare(n) >= 0);
      }),
    );
  });

  it('es idempotente y no depende del orden de entrada', () => {
    fc.assert(fc.property(listas, (xs) => {
      const una = fotosDeGaleria(xs);
      const inversa = fotosDeGaleria([...xs].reverse());
      return fotosDeGaleria(una).every((n, i) => n === una[i]) && inversa.every((n, i) => n === una[i]);
    }));
  });

  it('no muta la entrada', () => {
    fc.assert(
      fc.property(listas, (xs) => {
        const copia = [...xs];
        fotosDeGaleria(xs);
        return xs.every((n, i) => n === copia[i]);
      }),
    );
  });
});

describe('altDeFoto (R-PUB-09)', () => {
  it('es el prefijo fijo seguido del nombre de archivo', () => {
    fc.assert(fc.property(fc.string(), (n) => altDeFoto(n) === `Registro fotográfico - ${n}`));
  });
});
