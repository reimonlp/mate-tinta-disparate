import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { listarFotos } from '../../src/adapters/fotos';

// Endurecimiento por mutación del adapter de fotos (R-PUB-09): el adapter debe
// devolver exactamente lo que el core decide, leído de la carpeta real.
describe('listarFotos (R-PUB-09)', () => {
  const temporales: string[] = [];

  function carpetaCon(...archivos: string[]): string {
    const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'fotos-'));
    temporales.push(carpeta);
    for (const nombre of archivos) fs.writeFileSync(path.join(carpeta, nombre), '');
    return carpeta;
  }

  afterEach(() => {
    for (const carpeta of temporales.splice(0)) fs.rmSync(carpeta, { recursive: true, force: true });
  });

  it('devuelve solo las imágenes de la carpeta, en orden descendente por nombre', () => {
    const carpeta = carpetaCon('a.jpg', 'notas.txt', 'c.WEBP', 'b.png');
    expect(listarFotos(carpeta)).toEqual(['c.WEBP', 'b.png', 'a.jpg']);
  });

  it('devuelve una lista vacía si la carpeta existe sin imágenes', () => {
    expect(listarFotos(carpetaCon('.gitkeep'))).toEqual([]);
  });

  it('devuelve una lista vacía si la carpeta no existe', () => {
    const inexistente = path.join(os.tmpdir(), 'no-existe-fotos-hardening');
    expect(listarFotos(inexistente)).toEqual([]);
  });
});
