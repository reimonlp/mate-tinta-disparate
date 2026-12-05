// Consultas sobre el DOM que no dependen de nombres de clase CSS (el contrato del
// sitio son los textos, los id, los roles ARIA y los elementos semánticos).
// Este archivo corre tal cual en Node (sobre jsdom) y dentro del navegador:
// cada función es autocontenida o usa solo las de este archivo.

/** Texto con los espacios normalizados. */
export function texto(el) {
  const copia = el.cloneNode(true);
  for (const br of copia.querySelectorAll('br')) br.replaceWith(' ');
  return (copia.textContent || '').replace(/\s+/g, ' ').trim();
}

/** Elementos hoja (sin hijos elemento) cuyo texto es exactamente uno de `textos`, en orden de documento. */
export function hojasConTexto(raiz, textos) {
  const salida = [];
  for (const el of raiz.querySelectorAll('*')) {
    if (el.children.length === 0 && textos.includes(texto(el))) salida.push(el);
  }
  return salida;
}

/** Etiqueta de sección: el primer elemento hoja con texto "NN · Nombre". */
export function etiquetaDeSeccion(seccion) {
  for (const el of seccion.querySelectorAll('*')) {
    if (el.children.length === 0 && /^\d{2} · /.test(texto(el))) return el;
  }
  return null;
}

/** Tarjetas de reseña: el ancestro más grande de cada autor que no contiene otro autor. */
export function tarjetasDeResenas(raiz, autores) {
  const hojas = hojasConTexto(raiz, autores);
  const cuenta = (padre) => hojasConTexto(padre, autores).length;
  return hojas.map((hoja) => {
    let tarjeta = hoja;
    while (tarjeta.parentElement && tarjeta.parentElement !== raiz && cuenta(tarjeta.parentElement) === 1) {
      tarjeta = tarjeta.parentElement;
    }
    return tarjeta;
  });
}

/** Región de reseñas: la región aria-live="polite" de la sección comunidad. */
export function regionDeResenas(doc) {
  const seccion = doc.getElementById('comunidad');
  return seccion ? seccion.querySelector('[aria-live="polite"]') : null;
}

/** El hero: el ancestro más chico del h1 que contiene el menú principal. */
export function heroDe(doc) {
  const h1 = doc.querySelector('h1');
  const nav = doc.querySelector('nav[aria-label="Menú principal"]');
  if (!h1 || !nav) return null;
  let el = h1;
  while (el && !el.contains(nav)) el = el.parentElement;
  return el;
}

/** Tarjeta de inscripción: el ancestro más chico del h3 "Inscripción y Aranceles" que contiene el formulario. */
export function tarjetaDeInscripcion(doc) {
  const h3 = [...doc.querySelectorAll('h3')].find((h) => texto(h) === 'Inscripción y Aranceles');
  if (!h3) return null;
  let el = h3;
  while (el && !el.querySelector('a[href^="https://forms.gle/"]')) el = el.parentElement;
  return el;
}

/** Tarjetas de sede: el ancestro más chico de cada h3 de la sección encuentros (menos la inscripción) que contiene un iframe. */
export function tarjetasDeSede(doc) {
  const seccion = doc.getElementById('encuentros');
  if (!seccion) return [];
  const salida = [];
  for (const h3 of seccion.querySelectorAll('h3')) {
    if (texto(h3) === 'Inscripción y Aranceles') continue;
    let el = h3;
    while (el && el !== seccion && !el.querySelector('iframe')) el = el.parentElement;
    salida.push({ h3, tarjeta: el === seccion ? h3.parentElement : el });
  }
  return salida;
}

/** Los enlaces del menú principal. */
export function enlacesDelMenu(doc) {
  const nav = doc.querySelector('nav[aria-label="Menú principal"]');
  return nav ? [...nav.querySelectorAll('a')] : [];
}
