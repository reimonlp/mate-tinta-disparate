// R-PUB-09: qué archivos de public/photos entran en la galería y en qué orden.

const EXTENSION_DE_IMAGEN = /\.(jpg|jpeg|png|webp|gif)$/i;

/** R-PUB-09: solo `.jpg`, `.jpeg`, `.png`, `.webp` y `.gif`, sin distinguir mayúsculas. */
export function esFotoDeGaleria(nombre: string): boolean {
  return EXTENSION_DE_IMAGEN.test(nombre);
}

/** R-PUB-09: las fotos de la galería en orden descendente por nombre de archivo. */
export function fotosDeGaleria(nombres: readonly string[]): string[] {
  return nombres.filter(esFotoDeGaleria).sort((a, b) => b.localeCompare(a));
}

/** R-PUB-09: el texto alternativo de una foto de la galería. */
export function altDeFoto(nombre: string): string {
  return `Registro fotográfico - ${nombre}`;
}
