// Adaptador de IO: lista public/photos y delega en el core qué entra en la galería.
import fs from 'node:fs';
import path from 'node:path';
import { fotosDeGaleria } from '../core/galeria';

/** Nombres de las fotos de la galería, o una lista vacía si la carpeta no existe. */
export function listarFotos(carpeta = path.join(process.cwd(), 'public/photos')): string[] {
  if (!fs.existsSync(carpeta)) return [];
  return fotosDeGaleria(fs.readdirSync(carpeta));
}
