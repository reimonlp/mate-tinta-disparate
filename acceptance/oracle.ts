// Oráculo: las reglas del spec (docs/spec.md) reescritas, sin mirar el core ni el
// HTML construido. Lo usa el filtro de mutaciones equivalentes (equivalence.ts)
// y los pasos que necesitan el valor esperado de una regla.

/** R-VIS-01: la paleta, exactamente. */
export const PALETA: Readonly<Record<string, string>> = {
  crema: '#F0EBD8',
  verde: '#2D4A2D',
  mostaza: '#C9922A',
  'crema oscura': '#E8E0C8',
  'texto oscuro': '#1A2E1A',
  blanco: '#FFFFFF',
};

export function hexARgb(hex: string): [number, number, number] {
  const limpio = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(limpio.slice(i, i + 2), 16)) as [number, number, number];
}

/** R-VIS-01: nombre de la variable CSS de un color de la paleta ("crema oscura" → "--crema-oscura"). */
export const variableDe = (nombre: string): string => `--${nombre.replace(/\s+/g, '-')}`;

/** R-PUB-09: un archivo de public/photos entra en la galería si es .jpg, .jpeg, .png, .webp o .gif (sin distinguir mayúsculas). */
export function esFotoDeGaleria(archivo: string): boolean {
  return /\.(jpg|jpeg|png|webp|gif)$/i.test(archivo);
}

/** R-PUB-09: la galería lista las fotos en orden descendente por nombre de archivo. */
export function galeriaEsperada(archivos: readonly string[]): string[] {
  return archivos.filter(esFotoDeGaleria).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
}

/** R-VIS-04: luminancia relativa y razón de contraste WCAG. */
export function contraste(a: readonly number[], b: readonly number[]): number {
  const luminancia = (c: readonly number[]) => {
    const [r, g, bl] = c.map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const x = luminancia(a);
  const y = luminancia(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
