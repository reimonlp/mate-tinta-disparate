export function texto(el: Element): string;
export function hojasConTexto(raiz: Element | Document, textos: string[]): Element[];
export function etiquetaDeSeccion(seccion: Element): Element | null;
export function tarjetasDeResenas(raiz: Element, autores: string[]): Element[];
export function regionDeResenas(doc: Document): Element | null;
export function heroDe(doc: Document): Element | null;
export function tarjetaDeInscripcion(doc: Document): Element | null;
export function tarjetasDeSede(doc: Document): { h3: Element; tarjeta: Element }[];
export function enlacesDelMenu(doc: Document): Element[];
