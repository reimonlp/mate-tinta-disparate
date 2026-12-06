// Rediseño (R-VIS-01 a R-VIS-07): paleta, contraste, tipografía, espaciado y medida.
import { declaraciones, esRaiz, leerCssFuente, type Declaracion } from '../lib/css';
import { hexARgb, PALETA, variableDe } from '../oracle';
import { exigir, igual, PH, paso, type StepDefinition, type World } from './world';
import { exigirSitio } from './sitio';
import { sonda } from './navegador';
import { pendienteDeUi } from '../lib/pendiente-de-ui';

const COLORES_NOMBRADOS = new Set(
  ('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen').split(' '),
);

const PROPIEDADES_DE_COLOR = /^(color|background|background-color|background-image|border(-[a-z]+)*|outline(-color)?|box-shadow|text-shadow|fill|stroke|caret-color|accent-color|text-decoration(-color)?|column-rule(-color)?|filter|backdrop-filter)$/;

const RGB_DE_PALETA = Object.values(PALETA).map((hex) => hexARgb(hex).join(','));

const esColorDePaleta = (rgb: string): boolean => RGB_DE_PALETA.includes(rgb);

/** Sin url(...) ni var(...): lo que queda de un valor para buscar literales de color. */
const sinReferencias = (valor: string): string => valor.replace(/url\([^)]*\)/g, '').replace(/var\([^)]*\)/g, '');

/** Literales de color que R-VIS-01 no permite en un valor (vacío si es válido). */
function coloresInvalidos(valor: string): string[] {
  const malos: string[] = [];
  const limpio = sinReferencias(valor);
  for (const m of limpio.matchAll(/#([0-9a-fA-F]{3,8})\b/g)) {
    const hex = m[1];
    const completo = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
    const rgb = hexARgb(completo.slice(0, 6)).join(',');
    const opaco = completo.length === 6;
    const conAlfa = completo.length === 8;
    if (!(esColorDePaleta(rgb) && (opaco || conAlfa))) malos.push(m[0]);
  }
  for (const m of limpio.matchAll(/\brgba?\(([^)]*)\)/gi)) {
    const [r, g, b, a] = m[1].split(/[\s,/]+/).filter(Boolean);
    const rgb = [r, g, b].map(Number).join(',');
    const alfa = a === undefined ? 1 : a.endsWith('%') ? Number(a.slice(0, -1)) / 100 : Number(a);
    const negroConAlfa = rgb === '0,0,0' && alfa < 1;
    if (!(esColorDePaleta(rgb) || negroConAlfa)) malos.push(m[0]);
  }
  for (const m of limpio.matchAll(/\b(?:hsla?|hwb|lab|lch|oklab|oklch|color)\([^)]*\)/gi)) malos.push(m[0]);
  for (const m of valor.matchAll(/color-mix\(([^()]*(?:\([^()]*\)[^()]*)*)\)/gi)) {
    const dentro = m[1];
    const operandos = Array.from(dentro.matchAll(/var\((--[\w-]+)\)|transparent|currentcolor/gi)).map((o) => o[0]);
    const variables = Array.from(dentro.matchAll(/var\((--[\w-]+)\)/g)).map((o) => o[1]);
    const todasDePaleta = variables.length > 0 && variables.every((v) => Object.keys(PALETA).map(variableDe).includes(v));
    if (!(todasDePaleta && /transparent/i.test(dentro)) || operandos.length === 0) malos.push(m[0]);
  }
  const palabras = limpio.replace(/color-mix\([^)]*\)/gi, '').toLowerCase().split(/[^a-z]+/).filter(Boolean);
  for (const palabra of palabras) if (COLORES_NOMBRADOS.has(palabra)) malos.push(palabra);
  return malos;
}

/** Lista de hallazgos acotada, para que el mensaje de error sea legible. */
function listar(items: string[], max = 25): string {
  const unicos = [...new Set(items)];
  return unicos.slice(0, max).join('\n  ') + (unicos.length > max ? `\n  … y ${unicos.length - max} más` : '');
}

function exigirCss(w: World): Declaracion[] {
  exigir(w.css, 'Falta leer el CSS del sitio');
  return declaraciones(w.css);
}

/** Variables del :root con su valor (en el orden del CSS). */
const variablesDeRaiz = (decls: Declaracion[]): Declaracion[] => decls.filter((d) => esRaiz(d.selector) && d.propiedad.startsWith('--'));

const ESCALA = /^--(espacio|espaciado|space|spacing|sp|s)(-[\w-]+)?$/;

/** Lo que queda de un valor de espaciado una vez sacadas las variables de la escala: no puede quedar ninguna medida. */
function medidasFueraDeLaEscala(valor: string): string[] {
  const sinEscala = valor.replace(/var\((--[\w-]+)\)/g, (_m, nombre: string) => (ESCALA.test(nombre) ? ' ' : ` ${nombre} `));
  const restos: string[] = [];
  for (const m of sinEscala.matchAll(/(-?\d*\.?\d+)([a-z%]*)/g)) {
    if (Number(m[1]) !== 0) restos.push(m[0]);
  }
  for (const m of sinEscala.matchAll(/--[\w-]+/g)) restos.push(m[0]);
  return restos;
}

const PROPIEDADES_DE_ESPACIADO = /^(margin|padding)(-(top|right|bottom|left|block|inline)(-(start|end))?)?$|^(gap|row-gap|column-gap)$/;

const RGB_DE = (nombre: string): number[] => {
  const hex = PALETA[nombre];
  exigir(hex, `Color de la paleta desconocido: ${nombre}`);
  return hexARgb(hex);
};

const ELEMENTOS_DE_COLOR: Record<string, string> = {
  'la página': 'pagina',
  'el hero': 'hero',
  'la barra compacta': 'hero',
  'el panel móvil': 'panel',
  'el enlace activo del menú': 'enlaceActivo',
  'el texto principal': 'texto',
};

const todosLosPasos: StepDefinition[] = [
  paso(/^se lee el CSS del sitio$/, (w) => {
    exigirSitio(w);
    w.css = leerCssFuente(w.sitio.dir);
    exigir(w.css.length > 0, 'El sitio no tiene CSS');
  }),
  paso(new RegExp(`^la paleta declara ${PH} como ${PH}$`), (w, nombre, hex) => {
    const variable = variableDe(nombre);
    const declarada = variablesDeRaiz(exigirCss(w)).find((d) => d.propiedad === variable);
    exigir(declarada, `El :root no declara ${variable}`);
    igual(declarada.valor.toUpperCase(), hex.toUpperCase(), `Valor de ${variable}`);
  }),
  paso(/^cada color del CSS es uno de los seis de la paleta, una variante con transparencia de ellos o negro con transparencia en sombras y velos$/, (w) => {
    const malos = exigirCss(w)
      .filter((d) => PROPIEDADES_DE_COLOR.test(d.propiedad) || d.propiedad.startsWith('--'))
      .flatMap((d) => coloresInvalidos(d.valor).map((c) => `${d.selector || '@'} { ${d.propiedad}: ${c} }`));
    exigir(malos.length === 0, `Colores fuera de la paleta:\n  ${listar(malos)}`);
  }),
  paso(/^los seis colores se declaran una sola vez como variables en :root$/, (w) => {
    const raiz = variablesDeRaiz(exigirCss(w));
    for (const [nombre, hex] of Object.entries(PALETA)) {
      const veces = raiz.filter((d) => d.valor.toUpperCase() === hex.toUpperCase());
      igual(veces.length, 1, `Declaraciones de ${nombre} (${hex}) en :root`);
      igual(veces[0].propiedad, variableDe(nombre), `Variable de ${nombre}`);
    }
  }),
  paso(/^no hay literales hexadecimales fuera de :root$/, (w) => {
    const fuera = exigirCss(w)
      .filter((d) => !esRaiz(d.selector))
      .filter((d) => /#[0-9a-fA-F]{3,8}\b/.test(sinReferencias(d.valor)))
      .map((d) => `${d.selector || '@'} { ${d.propiedad}: ${d.valor} }`);
    exigir(fuera.length === 0, `Literales hexadecimales fuera de :root:\n  ${listar(fuera)}`);
  }),
  paso(new RegExp(`^${PH} usa ${PH} ${PH}$`), (w, elemento, propiedad, color) => {
    const quien = ELEMENTOS_DE_COLOR[elemento];
    exigir(quien, `Elemento desconocido: ${elemento}`);
    exigir(propiedad === 'fondo' || propiedad === 'color de texto', `Propiedad desconocida: ${propiedad}`);
    const extra = [];
    let viewport;
    if (elemento === 'la barra compacta') extra.push({ op: 'scrollBottom' });
    if (elemento === 'el panel móvil') {
      viewport = { width: 360, height: 800 };
      extra.push({ op: 'clickMenuButton' });
    }
    if (elemento === 'el enlace activo del menú') extra.push({ op: 'scrollSection', id: 'registros' });
    const c = sonda(w, 'color', { elemento: quien, propiedad: propiedad === 'fondo' ? 'fondo' : 'texto' }, extra, viewport);
    exigir(c.existe, `No se encontró ${elemento}`);
    igual(c.rgb.join(','), RGB_DE(color).join(','), `${propiedad} de ${elemento}`);
  }),
  paso(new RegExp(`^todo texto de tamaño ${PH} tiene un contraste de al menos ${PH}:1 con su fondo$`), (w, tamano, minimo) => {
    const grupo = tamano.startsWith('normal') ? 'normal' : tamano.startsWith('grande en negrita') ? 'grandeNegrita' : tamano.startsWith('grande') ? 'grande' : '';
    exigir(grupo, `Tamaño de texto desconocido: ${tamano}`);
    const piso = Number(minimo);
    exigir(Number.isFinite(piso), `Contraste mínimo inválido: ${minimo}`);
    // Se mira la página arriba y con el hero compactado (barra fija).
    const arriba = sonda(w, 'contraste');
    const abajo = sonda(w, 'contraste', {}, [{ op: 'scrollBottom' }]);
    const malos = [...arriba.grupos[grupo], ...abajo.grupos[grupo]].filter((t: { contraste: number }) => t.contraste < piso);
    exigir(malos.length === 0, `Textos ${tamano} con contraste menor que ${piso}:1:\n  ${listar(malos.map((t: any) => `${t.contraste}:1 ${JSON.stringify(t.texto)} (${t.tamano}px, ${t.color})`))}`);
  }),
  paso(/^la etiqueta de sección de la sección (\S+) usa un color de la paleta con un contraste de al menos 4\.5:1 con su fondo$/, (w, id) => {
    const e = sonda(w, 'etiqueta', { id });
    exigir(e.existe, `La sección ${id} no tiene etiqueta`);
    exigir(e.alfa === 1 && esColorDePaleta(e.rgb.join(',')), `La etiqueta de ${id} no usa un color de la paleta: rgb(${e.rgb.join(', ')})`);
    exigir(e.contraste >= 4.5, `La etiqueta de ${id} tiene contraste ${e.contraste.toFixed(2)}:1 (rgb(${e.rgb.join(', ')}) sobre rgb(${e.fondo.join(', ')}))`);
  }),
  paso(/^la tipografía usa como máximo tres familias$/, (w) => {
    const t = sonda(w, 'tipografia');
    exigir(t.familias.length <= 3, `La tipografía usa ${t.familias.length} familias: ${t.familias.join(', ')}`);
  }),
  paso(/^el texto corrido y las respuestas miden 16 px o más$/, (w) => {
    const t = sonda(w, 'tipografia');
    exigir(t.corridos > 0, 'No se encontró texto corrido');
    exigir(t.chicosCorridos.length === 0, `Texto corrido menor que 16 px: ${JSON.stringify(t.chicosCorridos)}`);
  }),
  paso(/^ningún texto visible mide menos de 12 px$/, (w) => {
    const t = sonda(w, 'tipografia');
    exigir(t.chicos.length === 0, `Texto visible menor que 12 px: ${JSON.stringify(t.chicos)}`);
  }),
  paso(/^los tamaños de h1, h2, h3 y cuerpo son estrictamente decrecientes en ese orden$/, (w) => {
    const t = sonda(w, 'tipografia');
    for (const nivel of ['h1', 'h2', 'h3'] as const) exigir(t[nivel].length > 0, `No hay ${nivel} visible`);
    const minimo = (xs: number[]) => Math.min(...xs);
    const maximo = (xs: number[]) => Math.max(...xs);
    exigir(minimo(t.h1) > maximo(t.h2), `h1 (${minimo(t.h1)}px) no es mayor que h2 (${maximo(t.h2)}px)`);
    exigir(minimo(t.h2) > maximo(t.h3), `h2 (${minimo(t.h2)}px) no es mayor que h3 (${maximo(t.h3)}px)`);
    exigir(minimo(t.h3) > t.cuerpo, `h3 (${minimo(t.h3)}px) no es mayor que el cuerpo (${t.cuerpo}px)`);
  }),
  paso(/^todo margin, padding y gap del CSS sale de una variable de la escala de espaciado, de cero o de auto$/, (w) => {
    const malos = exigirCss(w)
      .filter((d) => PROPIEDADES_DE_ESPACIADO.test(d.propiedad))
      .flatMap((d) => medidasFueraDeLaEscala(d.valor).map((m) => `${d.selector || '@'} { ${d.propiedad}: ${d.valor} }  <- ${m}`));
    exigir(malos.length === 0, `Espaciados fuera de la escala (se esperan variables --espacio-*, 0 o auto):\n  ${listar(malos)}`);
  }),
  paso(/^las cinco secciones tienen el mismo espaciado vertical$/, (w) => {
    const e = sonda(w, 'espaciado');
    const [primera, ...otras] = e.secciones;
    for (const s of otras) igual(JSON.stringify(s), JSON.stringify(primera), 'Espaciado vertical de las secciones');
  }),
  paso(/^la página no tiene desplazamiento horizontal$/, (w) => {
    const e = sonda(w, 'espaciado');
    exigir(e.ancho <= e.anchoVentana && e.anchoCuerpo <= e.anchoVentana, `La página tiene desplazamiento horizontal: scrollWidth ${e.ancho} (cuerpo ${e.anchoCuerpo}) en ${e.anchoVentana}px`);
  }),
  paso(new RegExp(`^el párrafo largo de ${PH} tiene un max-width de 75ch o menos$`), (w, cual) => {
    const claves: Record<string, string> = {
      'la biografía de coordinación': 'biografia',
      'la respuesta de una duda': 'respuesta',
      'la reseña de la comunidad': 'resena',
      'la tarjeta de inscripción': 'inscripcion',
    };
    exigir(claves[cual], `Párrafo desconocido: ${cual}`);
    const p = sonda(w, 'parrafo', { cual: claves[cual] });
    exigir(p.cantidad > 0, `No se encontró ${cual}`);
    for (const m of p.medidas) {
      exigir(m.limite !== null && m.limite <= 75.5, `${cual}: el párrafo ${JSON.stringify(m.texto)} no tiene un max-width de 75ch o menos (max-width ${m.limite === null ? 'none' : `${m.limite.toFixed(1)}ch`})`);
      exigir(m.ancho <= 75.5, `${cual}: el párrafo ${JSON.stringify(m.texto)} mide ${m.ancho.toFixed(1)}ch`);
    }
  }),
];


/** Pasos cuyo resultado depende del rediseño de ui (ver lib/pendiente-de-ui.ts). */
const PENDIENTES_DE_UI = [
  'cada color del CSS',
  'no hay literales hexadecimales',
  ' usa ',
  'todo texto de tamaño',
  'la etiqueta de sección',
  'los tamaños de h1',
  'todo margin, padding',
  'el párrafo largo',
];

export const disenoSteps: StepDefinition[] = todosLosPasos.map((definicion) =>
  PENDIENTES_DE_UI.some((marca) => definicion.pattern.source.includes(marca)) ? pendienteDeUi(definicion) : definicion,
);
