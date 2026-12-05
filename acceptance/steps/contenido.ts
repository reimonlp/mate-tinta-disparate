// Contenido fijo del sitio: coordinación, inscripción y pie.
import { tarjetaDeInscripcion, texto } from '../lib/consultas.mjs';
import { exigir, igual, PH, paso, type StepDefinition } from './world';
import { pagina } from './sitio';

/** R-PUB-08: la introducción de la coordinadora. */
const INTRODUCCION = 'Hola, ¿cómo estás? Me presento y te cuento: soy Agustina';

function seccion(doc: Document, id: string): Element {
  const s = doc.getElementById(id);
  exigir(s, `No hay una sección con id ${id}`);
  return s;
}

/** Elementos de la sección cuyo texto, normalizado, es exactamente `esperado`. */
const conTexto = (raiz: Element, selector: string, esperado: string): Element[] =>
  Array.from(raiz.querySelectorAll(selector)).filter((e) => texto(e) === esperado);

function enlace(doc: Document, textoEnlace: string): Element {
  const encontrados = Array.from(doc.querySelectorAll('a')).filter((a) => texto(a) === textoEnlace);
  exigir(encontrados.length > 0, `No hay un enlace con el texto ${textoEnlace}`);
  return encontrados[0];
}

export const contenidoSteps: StepDefinition[] = [
  // Coordinación
  paso(new RegExp(`^la introducción de la sección coordinacion es ${PH}$`), (w, esperado) => {
    exigir(conTexto(seccion(pagina(w), 'coordinacion'), '*', esperado).length > 0, `La sección coordinacion no tiene la introducción ${JSON.stringify(esperado)}`);
  }),
  paso(new RegExp(`^el párrafo ${PH} de la biografía es ${PH}$`), (w, posicion, esperado) => {
    // La biografía son los párrafos de la sección que no son la introducción ni la cita.
    const biografia = Array.from(seccion(pagina(w), 'coordinacion').querySelectorAll('p'))
      .filter((p) => !p.closest('blockquote') && texto(p) !== INTRODUCCION);
    const parrafo = biografia[Number(posicion) - 1];
    exigir(parrafo, `No hay un párrafo ${posicion} de la biografía`);
    igual(texto(parrafo), esperado, `Párrafo ${posicion} de la biografía`);
  }),
  paso(new RegExp(`^el texto ${PH} de la biografía está en negrita$`), (w, esperado) => {
    const negritas = Array.from(seccion(pagina(w), 'coordinacion').querySelectorAll('strong, b')).map(texto);
    exigir(negritas.includes(esperado), `${JSON.stringify(esperado)} no está en negrita; hay: ${JSON.stringify(negritas)}`);
  }),
  paso(new RegExp(`^la sección coordinacion termina con la cita ${PH}$`), (w, esperado) => {
    const citas = Array.from(seccion(pagina(w), 'coordinacion').querySelectorAll('blockquote'));
    exigir(citas.length > 0, 'La sección coordinacion no tiene una cita');
    igual(texto(citas[citas.length - 1]), esperado, 'Cita final');
  }),

  // Inscripción
  paso(new RegExp(`^la tarjeta de inscripción muestra ${PH} ${PH}$`), (w, elemento, esperado) => {
    const tarjeta = tarjetaDeInscripcion(pagina(w));
    exigir(tarjeta, 'No hay tarjeta de inscripción');
    const selector: Record<string, string> = { 'el h3': 'h3', 'el precio': '*', 'la aclaración': '*' };
    exigir(selector[elemento], `Elemento de la tarjeta desconocido: ${elemento}`);
    exigir(conTexto(tarjeta, selector[elemento], esperado).length > 0, `La tarjeta de inscripción no muestra ${elemento} ${JSON.stringify(esperado)}`);
  }),
  paso(new RegExp(`^el enlace ${PH} apunta a ${PH} en pestaña nueva$`), (w, textoEnlace, destino) => {
    const a = enlace(pagina(w), textoEnlace);
    igual(a.getAttribute('href'), destino, `Destino del enlace ${textoEnlace}`);
    igual(a.getAttribute('target'), '_blank', `Target del enlace ${textoEnlace}`);
  }),

  // Pie
  paso(new RegExp(`^el pie de página muestra ${PH}$`), (w, esperado) => {
    const pie = pagina(w).querySelector('footer');
    exigir(pie, 'No hay pie de página (footer)');
    exigir(texto(pie).includes(esperado), `El pie no muestra ${JSON.stringify(esperado)}`);
  }),
  paso(new RegExp(`^el enlace ${PH} tiene la etiqueta accesible ${PH}$`), (w, textoEnlace, etiqueta) => {
    igual(enlace(pagina(w), textoEnlace).getAttribute('aria-label'), etiqueta, `Etiqueta accesible de ${textoEnlace}`);
  }),
];
