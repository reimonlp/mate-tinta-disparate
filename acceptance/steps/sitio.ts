// Pasos comunes: construir el sitio y abrir la página principal.
import { abrirHtml } from '../lib/dom';
import { construirSitio } from '../lib/site';
import { exigir, paso, type StepDefinition, type World } from './world';

export function construir(w: World): void {
  w.sitio = construirSitio(w.fixture);
  if (w.sitio.ok) w.doc = abrirHtml(`${w.sitio.dist}/index.html`);
}

export function exigirSitio(w: World): asserts w is World & { sitio: NonNullable<World['sitio']> } {
  exigir(w.sitio, 'Falta construir el sitio');
  exigir(w.sitio.ok, `El build falló:\n${w.sitio.log.slice(-1500)}`);
}

export function pagina(w: World): Document {
  exigir(w.doc, 'No hay una página abierta');
  return w.doc;
}

export const sitioSteps: StepDefinition[] = [
  paso(/^el sitio construido$/, (w) => {
    construir(w);
    exigirSitio(w);
  }),
  paso(/^se construye el sitio$/, (w) => {
    construir(w);
  }),
  paso(/^se abre la página principal$/, (w) => {
    exigirSitio(w);
    w.doc = abrirHtml(`${w.sitio.dist}/index.html`);
    w.ops = [];
    w.viewport = { width: 1280, height: 800 };
  }),
  paso(/^se abre la página principal con un viewport de (\S+) px$/, (w, ancho) => {
    exigirSitio(w);
    const n = Number(ancho);
    exigir(Number.isInteger(n) && n > 0, `Ancho de viewport inválido: ${ancho}`);
    w.doc = abrirHtml(`${w.sitio.dist}/index.html`);
    w.ops = [];
    w.viewport = { width: n, height: 800 };
  }),
];
