// Comportamiento en pantalla (navegador real): navegación, visor de la galería,
// acordeón de dudas y pista de reseñas (R-PUB-05 a R-PUB-14, R-VIS-08).
import { consultar, type Operacion, type Viewport } from '../lib/navegador';
import { exigir, igual, PH, paso, type StepDefinition, type World } from './world';
import { exigirSitio } from './sitio';
import { pendienteDeUi } from '../lib/pendiente-de-ui';

export function sonda<T = any>(w: World, probe: string, args: unknown = {}, extra: Operacion[] = [], viewport?: Viewport): T {
  exigirSitio(w);
  return consultar<T>(w.sitio.dist, viewport ?? w.viewport, [...w.ops, ...extra], probe, args);
}

const agregar = (w: World, ...ops: Operacion[]): void => {
  w.ops.push(...ops);
};

const autoresDe = (w: World): string[] => w.fixture.comunidad.map((r) => r.autor);

const PRECISION_PX = 0.5;

const todosLosPasos: StepDefinition[] = [
  // --- Navegación ---
  paso(/^se desplaza hasta que queda visible el (\S+) % del hero original$/, (w, porcentaje) => {
    const n = Number(porcentaje);
    exigir(Number.isFinite(n) && n >= 0 && n <= 100, `Porcentaje inválido: ${porcentaje}`);
    agregar(w, { op: 'scrollHeroVisible', percent: n });
  }),
  paso(/^se vuelve al tope de la página$/, (w) => agregar(w, { op: 'scrollTop' })),
  paso(/^el hero tiene la clase compacto$/, (w) => {
    exigir(sonda(w, 'hero').compacto, 'El hero no tiene la clase compacto');
  }),
  paso(/^el hero no tiene la clase compacto$/, (w) => {
    exigir(!sonda(w, 'hero').compacto, 'El hero tiene la clase compacto');
  }),
  paso(new RegExp(`^el hero ${PH} la clase compacto$`), (w, efecto) => {
    exigir(efecto === 'tiene' || efecto === 'no tiene', `Efecto desconocido: ${efecto}`);
    igual(sonda(w, 'hero').compacto, efecto === 'tiene', 'El hero tiene la clase compacto');
  }),
  paso(new RegExp(`^la barra fija en el borde superior muestra ${PH}$`), (w, elementos) => {
    const h = sonda(w, 'hero');
    igual(h.posicion, 'fixed', 'Posición de la barra compacta');
    exigir(Math.abs(h.arriba) < 1, `La barra no está en el borde superior (top ${h.arriba})`);
    exigir(h.logo && h.titulo, `La barra no muestra logo y título: ${JSON.stringify(h)}`);
    if (elementos === 'logo, título y navegación') {
      igual(h.enlacesVisibles, 5, 'Enlaces del menú visibles en la barra');
      igual(h.botonDeMenu, false, 'Botón de menú visible en la barra');
    } else if (elementos === 'logo, título y botón de menú') {
      igual(h.botonDeMenu, true, 'Botón de menú visible en la barra');
      igual(h.enlacesVisibles, 0, 'Enlaces del menú visibles en la barra');
    } else throw new Error(`Elementos de la barra desconocidos: ${elementos}`);
  }),
  paso(/^se muestra el hero completo$/, (w) => {
    const h = sonda(w, 'hero');
    exigir(h.posicion !== 'fixed', `El hero sigue fijo como barra: ${h.posicion}`);
    exigir(h.alto >= h.altoInicial - 1, `El hero no recuperó su alto completo (${h.alto} de ${h.altoInicial})`);
    exigir(h.logo && h.titulo, 'El hero completo no muestra logo y título');
  }),
  paso(/^el visitante toca el botón Abrir menú de navegación$/, (w) => agregar(w, { op: 'clickMenuButton' })),
  paso(/^se abre un panel lateral con los cinco enlaces del menú$/, (w) => {
    const p = sonda(w, 'panel');
    exigir(p.visible && p.lateral, `No hay un panel lateral visible: ${JSON.stringify(p)}`);
    igual(p.enlacesVisibles, 5, 'Enlaces visibles del panel');
  }),
  paso(/^aparece un velo sobre la página$/, (w) => {
    exigir(sonda(w, 'panel').velo, 'No hay un velo sobre la página');
  }),
  paso(/^el panel lateral se cierra$/, (w) => {
    exigir(!sonda(w, 'panel').visible, 'El panel lateral sigue abierto');
  }),
  paso(/^el velo desaparece$/, (w) => {
    exigir(!sonda(w, 'panel').velo, 'El velo sigue sobre la página');
  }),
  paso(/^el botón Abrir menú de navegación no se muestra$/, (w) => {
    exigir(!sonda(w, 'botonDeMenu').visible, 'El botón Abrir menú de navegación se muestra');
  }),
  paso(new RegExp(`^se desplaza hasta que la sección ${PH} cruza la franja central del viewport$`), (w, id) => agregar(w, { op: 'scrollSection', id })),
  paso(new RegExp(`^el hash de la URL es #${PH}$`), (w, id) => {
    igual(sonda(w, 'seccion').hash, `#${id}`, 'Hash de la URL');
  }),
  paso(new RegExp(`^solo el enlace ${PH} del menú tiene la clase active$`), (w, enlace) => {
    igual(JSON.stringify(sonda(w, 'seccion').activos), JSON.stringify([enlace]), 'Enlaces con la clase active');
  }),
  paso(/^el historial del navegador no gana entradas$/, (w) => {
    const s = sonda(w, 'seccion');
    igual(s.historial, s.historialInicial, 'Entradas del historial');
  }),

  // --- Gestos compartidos: `el visitante <gesto>` ---
  paso(new RegExp(`^el visitante ${PH}$`), (w, gesto) => {
    const enlace = /^elige el enlace (.+)$/.exec(gesto)?.[1];
    if (enlace !== undefined) agregar(w, { op: 'clickNavLink', texto: enlace });
    else if (gesto === 'toca el velo') agregar(w, { op: 'clickOverlay' });
    else if (gesto === 'toca fuera de la imagen') agregar(w, { op: 'clickOutsideImage' });
    else if (gesto === 'toca el botón × con el título Cerrar') agregar(w, { op: 'clickDialogClose' });
    else if (gesto === 'pulsa la tecla Escape') agregar(w, { op: 'press', key: 'Escape' });
    else throw new Error(`Gesto desconocido: ${gesto}`);
  }),

  // --- Galería: visor ---
  paso(/^el visitante toca la foto (\S+)$/, (w, archivo) => agregar(w, { op: 'clickPhoto', archivo })),
  paso(/^el visitante toca una foto sin texto alternativo$/, (w) => agregar(w, { op: 'clickPhotoWithoutAlt' })),
  paso(/^el visitante toca la imagen ampliada$/, (w) => agregar(w, { op: 'clickDialogImage' })),
  paso(/^se abre un visor modal con role dialog, aria-modal true y etiqueta Visualizador de imagen$/, (w) => {
    const v = sonda(w, 'visor');
    exigir(v.existe && v.visible, 'El visor modal no está abierto');
    igual(v.modal, 'true', 'aria-modal del visor');
    igual(v.etiqueta, 'Visualizador de imagen', 'aria-label del visor');
  }),
  paso(new RegExp(`^el visor muestra la imagen ampliada de ${PH} con el texto alternativo Registro fotográfico - ${PH}$`), (w, archivo, otro) => {
    const v = sonda(w, 'visor');
    exigir(v.existe && v.visible, 'El visor modal no está abierto');
    exigir(decodeURIComponent(v.src ?? '').endsWith(`/photos/${archivo}`), `El visor no muestra ${archivo}: ${v.src}`);
    igual(v.alt, `Registro fotográfico - ${otro}`, 'Texto alternativo del visor');
  }),
  paso(/^el visor muestra el texto alternativo Momento de encuentro$/, (w) => {
    igual(sonda(w, 'visor').alt, 'Momento de encuentro', 'Texto alternativo del visor');
  }),
  paso(/^el desplazamiento de la página está bloqueado$/, (w) => {
    exigir(sonda(w, 'visor').bloqueado, 'El desplazamiento de la página no está bloqueado');
  }),
  paso(/^el visor se cierra$/, (w) => {
    exigir(!sonda(w, 'visor').visible, 'El visor sigue abierto');
  }),
  paso(/^el desplazamiento de la página se restituye$/, (w) => {
    exigir(!sonda(w, 'visor').bloqueado, 'El desplazamiento de la página sigue bloqueado');
  }),
  paso(/^el visor sigue abierto$/, (w) => {
    exigir(sonda(w, 'visor').visible, 'El visor se cerró');
  }),

  // --- Dudas: acordeón ---
  paso(new RegExp(`^el visitante abre la duda ${PH}$`), (w, pregunta) => agregar(w, { op: 'clickFaq', pregunta })),
  paso(new RegExp(`^la duda ${PH} queda cerrada$`), (w, pregunta) => {
    const d = sonda<{ pregunta: string; abierta: boolean }[]>(w, 'dudas').find((x) => x.pregunta === pregunta);
    exigir(d, `No hay una duda ${pregunta}`);
    exigir(!d.abierta, `La duda ${pregunta} quedó abierta`);
  }),
  paso(new RegExp(`^la duda ${PH} queda abierta$`), (w, pregunta) => {
    const d = sonda<{ pregunta: string; abierta: boolean }[]>(w, 'dudas').find((x) => x.pregunta === pregunta);
    exigir(d, `No hay una duda ${pregunta}`);
    exigir(d.abierta, `La duda ${pregunta} quedó cerrada`);
  }),

  // --- Comunidad: pista de reseñas ---
  paso(new RegExp(`^pasan ${PH} segundos$`), (w, segundos) => {
    agregar(w, { op: 'elapse', segundos: Number(segundos), autores: autoresDe(w) });
  }),
  paso(/^el puntero está sobre la pista de reseñas$/, (w) => agregar(w, { op: 'hoverTrack', autores: autoresDe(w) })),
  paso(/^la pista se desplazó hacia la izquierda$/, (w) => {
    const p = sonda(w, 'pista');
    exigir(p.animaciones > 0, 'La pista no tiene una animación continua');
    exigir(p.despues < p.antes - PRECISION_PX, `La pista no se desplazó hacia la izquierda (de ${p.antes} a ${p.despues})`);
  }),
  paso(/^la pista no se mueve$/, (w) => {
    const p = sonda(w, 'pista');
    exigir(p.animaciones > 0, 'La pista no tiene una animación continua');
    igual(p.pausadas, p.animaciones, 'Animaciones de la pista en pausa');
    exigir(Math.abs(p.despues - p.antes) <= PRECISION_PX, `La pista se movió (de ${p.antes} a ${p.despues})`);
  }),
  paso(/^se completa un ciclo de la animación de la pista$/, () => {
    // El ciclo se mide al final de la animación en la sonda `ciclo`.
  }),
  paso(new RegExp(`^el avance del ciclo es el ancho de un juego completo de ${PH} tarjetas con sus separaciones$`), (w, cantidad) => {
    const n = Number(cantidad);
    const c = sonda(w, 'ciclo', { autores: autoresDe(w) });
    exigir(c.animaciones > 0 && c.tarjetas === 2 * n, `La pista debe animarse y mostrar ${2 * n} tarjetas: ${JSON.stringify({ animaciones: c.animaciones, tarjetas: c.tarjetas })}`);
    const avance = c.inicio[0] - c.fin[0];
    const esperado = n * (c.ancho + c.separacion);
    exigir(Math.abs(avance - esperado) <= PRECISION_PX, `El ciclo avanza ${avance}px y un juego de ${n} tarjetas mide ${esperado}px`);
  }),
  paso(/^al reiniciar el ciclo la pista queda en la misma posición visual sin salto$/, (w) => {
    const c = sonda(w, 'ciclo', { autores: autoresDe(w) });
    const n = autoresDe(w).length;
    exigir(c.animaciones > 0 && c.tarjetas === 2 * n, 'La pista debe animarse y repetir el juego completo');
    // Al terminar el ciclo la primera tarjeta de la copia ocupa donde empezó la primera tarjeta.
    exigir(Math.abs(c.fin[n] - c.inicio[0]) <= PRECISION_PX, `Al reiniciar hay un salto de ${c.fin[n] - c.inicio[0]}px`);
  }),
];

/** Pasos cuyo resultado depende del rediseño de ui (ver lib/pendiente-de-ui.ts). */
const PENDIENTES_DE_UI = [
  'se abre un panel lateral',
  'aparece un velo',
  'el panel lateral se cierra',
  'el velo desaparece',
  'el avance del ciclo',
  'al reiniciar el ciclo',
];

export const navegadorSteps: StepDefinition[] = todosLosPasos.map((definicion) =>
  PENDIENTES_DE_UI.some((marca) => definicion.pattern.source.includes(marca)) ? pendienteDeUi(definicion) : definicion,
);
