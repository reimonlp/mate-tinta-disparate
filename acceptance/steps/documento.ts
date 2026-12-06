// Documento y estructura de la página (también sirve para /admin/).
import { enlacesDelMenu, etiquetaDeSeccion, texto } from '../lib/consultas.mjs';
import { exigir, igual, PH, paso, type StepDefinition } from './world';
import { pagina } from './sitio';

function propiedadDelDocumento(doc: Document, propiedad: string): string | null {
  switch (propiedad) {
    case 'lang':
      return doc.documentElement.getAttribute('lang');
    case 'título':
      return doc.title;
    case 'descripción':
      return doc.querySelector('meta[name="description"]')?.getAttribute('content') ?? null;
    case 'ícono':
      return doc.querySelector('link[rel="icon"]')?.getAttribute('href') ?? null;
    case 'viewport':
      return doc.querySelector('meta[name="viewport"]')?.getAttribute('content') ?? null;
    case 'robots':
      return doc.querySelector('meta[name="robots"]')?.getAttribute('content') ?? null;
    case 'cms-config-url':
      return doc.querySelector('link[rel="cms-config-url"]')?.getAttribute('href') ?? null;
    case 'script':
      return doc.querySelector('script[src]')?.getAttribute('src') ?? null;
    default:
      throw new Error(`Propiedad de documento desconocida: ${propiedad}`);
  }
}

/** Segmentos de texto de un elemento separados por <br>. */
function lineas(el: Element): string[] {
  const salida: string[] = [''];
  const recorrer = (nodo: Node) => {
    for (const hijo of Array.from(nodo.childNodes)) {
      if (hijo.nodeType === 3) salida[salida.length - 1] += hijo.textContent ?? '';
      else if ((hijo as Element).tagName === 'BR') salida.push('');
      else recorrer(hijo);
    }
  };
  recorrer(el);
  return salida.map((l) => l.replace(/\s+/g, ' ').trim());
}

export const documentoSteps: StepDefinition[] = [
  paso(new RegExp(`^el documento declara ${PH} igual a ${PH}$`), (w, propiedad, valor) => {
    igual(propiedadDelDocumento(pagina(w), propiedad), valor, `El documento declara ${propiedad}`);
  }),

  paso(/^la página tiene un único h1$/, (w) => {
    igual(pagina(w).querySelectorAll('h1').length, 1, 'Cantidad de h1');
  }),
  paso(new RegExp(`^el texto del h1 es ${PH} y ${PH} separadas por un salto de línea$`), (w, linea1, linea2) => {
    const h1 = pagina(w).querySelector('h1');
    exigir(h1, 'No hay h1');
    const partes = lineas(h1);
    exigir(partes.length === 2, `El h1 debe tener exactamente un salto de línea (<br>): ${JSON.stringify(partes)}`);
    igual(partes[0], linea1, 'Primera línea del h1');
    igual(partes[1], linea2, 'Segunda línea del h1');
  }),
  paso(new RegExp(`^la imagen ${PH} tiene el texto alternativo ${PH}$`), (w, ruta, alt) => {
    const img = pagina(w).querySelector(`img[src="${ruta}"]`);
    exigir(img, `No hay una imagen con src ${ruta}`);
    igual(img.getAttribute('alt'), alt, `Texto alternativo de ${ruta}`);
  }),
  paso(new RegExp(`^la sección número ${PH} tiene el id ${PH}, la etiqueta ${PH} y el h2 ${PH}$`), (w, posicion, id, etiqueta, h2) => {
    const secciones = Array.from(pagina(w).querySelectorAll('section[id]'));
    const seccion = secciones[Number(posicion) - 1];
    exigir(seccion, `No hay una sección número ${posicion}`);
    igual(seccion.id, id, `Id de la sección ${posicion}`);
    const marca = etiquetaDeSeccion(seccion);
    exigir(marca, `La sección ${id} no tiene etiqueta`);
    igual(texto(marca), etiqueta, `Etiqueta de la sección ${id}`);
    const titulos = Array.from(seccion.querySelectorAll('h2'));
    if (h2 === 'ninguno') igual(titulos.length, 0, `Cantidad de h2 en ${id}`);
    else {
      igual(titulos.length, 1, `Cantidad de h2 en ${id}`);
      igual(texto(titulos[0]), h2, `h2 de ${id}`);
    }
  }),
  paso(new RegExp(`^el enlace número ${PH} del menú principal es ${PH} hacia ${PH}$`), (w, posicion, textoEnlace, destino) => {
    const enlace = enlacesDelMenu(pagina(w))[Number(posicion) - 1] as Element | undefined;
    exigir(enlace, `No hay un enlace número ${posicion} en el menú principal`);
    igual(texto(enlace), textoEnlace, `Texto del enlace ${posicion}`);
    igual(enlace.getAttribute('href'), destino, `Destino del enlace ${posicion}`);
  }),
  paso(/^el menú principal contiene exactamente cinco enlaces$/, (w) => {
    igual(enlacesDelMenu(pagina(w)).length, 5, 'Cantidad de enlaces del menú principal');
  }),
];
