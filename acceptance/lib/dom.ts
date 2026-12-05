import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

export function abrirHtml(ruta: string): Document {
  return new JSDOM(readFileSync(ruta, 'utf8')).window.document;
}

export function abrirTexto(html: string): Document {
  return new JSDOM(html).window.document;
}

/** Fuente de consultas.mjs lista para evaluarse dentro de una página. */
export function fuenteDeConsultas(): string {
  const fuente = readFileSync(new URL('./consultas.mjs', import.meta.url), 'utf8').replace(/^export /gm, '');
  const nombres = [...fuente.matchAll(/^function (\w+)/gm)].map((m) => m[1]);
  return `${fuente}\nreturn { ${nombres.join(', ')} };`;
}
