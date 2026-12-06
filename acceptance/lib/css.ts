// Análisis del CSS construido con css-tree.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as csstree from 'css-tree';
import { JSDOM } from 'jsdom';

export interface Declaracion {
  propiedad: string;
  valor: string;
  /** Selector de la regla que la contiene ("" si está en un at-rule sin regla, p. ej. @font-face). */
  selector: string;
}

/** El CSS escrito en el proyecto: las hojas .css de src/ y los <style> de sus .astro (antes de que el build lo minifique). */
export function leerCssFuente(proyecto: string): string[] {
  const hojas: string[] = [];
  const recorrer = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const completa = join(dir, e.name);
      if (e.isDirectory()) recorrer(completa);
      else if (e.name.endsWith('.css')) hojas.push(readFileSync(completa, 'utf8'));
      else if (e.name.endsWith('.astro')) {
        for (const m of readFileSync(completa, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) hojas.push(m[1]);
      }
    }
  };
  if (existsSync(join(proyecto, 'src'))) recorrer(join(proyecto, 'src'));
  return hojas;
}

/** Todo el CSS del sitio construido: las hojas de dist/ y los <style> de sus páginas. */
export function leerCss(dist: string): string[] {
  const hojas: string[] = [];
  const recorrer = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const completa = join(dir, e.name);
      if (e.isDirectory()) recorrer(completa);
      else if (e.name.endsWith('.css')) hojas.push(readFileSync(completa, 'utf8'));
      else if (e.name.endsWith('.html')) {
        for (const estilo of new JSDOM(readFileSync(completa, 'utf8')).window.document.querySelectorAll('style')) {
          hojas.push(estilo.textContent ?? '');
        }
      }
    }
  };
  if (existsSync(dist)) recorrer(dist);
  return hojas;
}

export function declaraciones(css: string[]): Declaracion[] {
  const salida: Declaracion[] = [];
  for (const hoja of css) {
    const ast = csstree.parse(hoja, { positions: false });
    csstree.walk(ast, {
      visit: 'Declaration',
      enter(this: any, nodo: csstree.Declaration) {
        const selector = this.rule ? csstree.generate(this.rule.prelude) : '';
        salida.push({ propiedad: nodo.property, valor: csstree.generate(nodo.value).trim(), selector });
      },
    });
  }
  return salida;
}

export const esRaiz = (selector: string): boolean => selector.replace(/\s+/g, '') === ':root';
