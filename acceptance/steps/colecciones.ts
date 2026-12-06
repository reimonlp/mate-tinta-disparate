// Galería, dudas, encuentros y comunidad: lo que muestra el HTML construido
// a partir del contenido de prueba (R-PUB-09, R-PUB-11, R-PUB-12, R-PUB-14).
import { hojasConTexto, regionDeResenas, tarjetasDeResenas, tarjetasDeSede, texto } from '../lib/consultas.mjs';
import { encuentroDe } from '../lib/fixture';
import { exigir, igual, PH, paso, type StepDefinition, type World } from './world';
import { pagina } from './sitio';

const entero = (valor: string, que: string): number => {
  const n = Number(valor);
  exigir(Number.isInteger(n), `${que} no es un entero: ${valor}`);
  return n;
};

function seccion(w: World, id: string): Element {
  const s = pagina(w).getElementById(id);
  exigir(s, `No hay una sección con id ${id}`);
  return s;
}

const nombreDeArchivo = (img: Element): string => decodeURIComponent((img.getAttribute('src') ?? '').split('/').pop() ?? '');

const fotos = (w: World): Element[] => Array.from(seccion(w, 'registros').querySelectorAll('img'));

const autoresDe = (w: World): string[] => w.fixture.comunidad.map((r) => r.autor);

function regionResenas(w: World): Element {
  const region = regionDeResenas(pagina(w));
  exigir(region, 'No hay una región de reseñas con aria-live');
  return region;
}

export const coleccionesSteps: StepDefinition[] = [
  // --- Galería ---
  paso(new RegExp(`^el directorio de fotos contiene ${PH}$`), (w, archivos) => {
    w.fixture.fotos = archivos.split(',').map((a) => a.trim()).filter(Boolean);
  }),
  paso(/^el directorio de fotos sin imágenes$/, (w) => {
    w.fixture.fotos = [];
  }),
  paso(new RegExp(`^la galería lista exactamente ${PH} en ese orden$`), (w, resultado) => {
    exigir(w.sitio?.ok, `El build falló:\n${w.sitio?.log.slice(-1500)}`);
    igual(fotos(w).map(nombreDeArchivo).join(','), resultado, 'Fotos de la galería');
  }),
  paso(new RegExp(`^la foto ${PH} tiene carga diferida y el texto alternativo Registro fotográfico - ${PH}$`), (w, archivo, otro) => {
    exigir(w.sitio?.ok, `El build falló:\n${w.sitio?.log.slice(-1500)}`);
    const img = fotos(w).find((i) => nombreDeArchivo(i) === archivo);
    exigir(img, `La galería no lista ${archivo}`);
    igual(img.getAttribute('loading'), 'lazy', `Carga de ${archivo}`);
    igual(img.getAttribute('alt'), `Registro fotográfico - ${otro}`, `Texto alternativo de ${archivo}`);
  }),
  paso(/^la galería muestra cuatro imágenes de respaldo de Unsplash$/, (w) => {
    exigir(w.sitio?.ok, `El build falló:\n${w.sitio?.log.slice(-1500)}`);
    const imagenes = fotos(w);
    igual(imagenes.length, 4, 'Cantidad de imágenes de respaldo');
    for (const img of imagenes) {
      exigir((img.getAttribute('src') ?? '').startsWith('https://images.unsplash.com/'), `La imagen ${img.getAttribute('src')} no es de Unsplash`);
    }
  }),
  paso(new RegExp(`^la imagen de respaldo número ${PH} tiene el texto alternativo ${PH}$`), (w, posicion, alt) => {
    const img = fotos(w)[entero(posicion, 'La posición') - 1];
    exigir(img, `No hay imagen de respaldo número ${posicion}`);
    igual(img.getAttribute('alt'), alt, `Texto alternativo de la imagen ${posicion}`);
  }),

  // --- Dudas ---
  paso(new RegExp(`^la duda ${PH} con orden ${PH} y la duda ${PH} con orden ${PH}$`), (w, a, ordenA, b, ordenB) => {
    w.fixture.dudas = [
      { pregunta: a, orden: entero(ordenA, 'El orden'), body: `Respuesta de ${a}.` },
      { pregunta: b, orden: entero(ordenB, 'El orden'), body: `Respuesta de ${b}.` },
    ];
  }),
  paso(new RegExp(`^la duda ${PH} con la respuesta Markdown ${PH}$`), (w, pregunta, markdown) => {
    w.fixture.dudas = [{ pregunta, orden: 1, body: markdown }];
    w.ultimaDuda = pregunta;
  }),
  paso(new RegExp(`^la primera duda del sitio es ${PH}$`), (w, primera) => {
    exigir(w.sitio?.ok, `El build falló:\n${w.sitio?.log.slice(-1500)}`);
    const primero = seccion(w, 'preguntas').querySelector('details > summary');
    exigir(primero, 'No hay dudas en el sitio');
    igual(texto(primero), primera, 'Primera duda');
  }),
  paso(new RegExp(`^la duda ${PH} es un details cuyo summary es ${PH}$`), (w, pregunta, resumen) => {
    exigir(w.sitio?.ok, `El build falló:\n${w.sitio?.log.slice(-1500)}`);
    const detalles = Array.from(seccion(w, 'preguntas').querySelectorAll('details'));
    const d = detalles.find((x) => texto(x.querySelector('summary') ?? x) === resumen);
    exigir(d, `No hay un details con summary ${JSON.stringify(resumen)} (pregunta ${pregunta})`);
    igual(resumen, pregunta, 'Summary de la duda');
    w.ultimaDuda = pregunta;
  }),
  paso(new RegExp(`^su respuesta muestra ${PH} en negrita$`), (w, esperado) => {
    exigir(w.ultimaDuda, 'Falta una duda');
    const d = Array.from(seccion(w, 'preguntas').querySelectorAll('details')).find((x) => texto(x.querySelector('summary') ?? x) === w.ultimaDuda);
    exigir(d, `No se encontró la duda ${w.ultimaDuda}`);
    const negritas = Array.from(d.querySelectorAll('strong, b')).map(texto);
    exigir(negritas.includes(esperado), `La respuesta no tiene ${JSON.stringify(esperado)} en negrita; hay: ${JSON.stringify(negritas)}`);
  }),
  paso(/^todas las dudas empiezan cerradas y comparten name faq$/, (w) => {
    exigir(w.sitio?.ok, `El build falló:\n${w.sitio?.log.slice(-1500)}`);
    const detalles = Array.from(seccion(w, 'preguntas').querySelectorAll('details'));
    exigir(detalles.length > 0, 'No hay dudas');
    for (const d of detalles) {
      exigir(!d.hasAttribute('open'), `La duda ${texto(d.querySelector('summary') ?? d)} empieza abierta`);
      igual(d.getAttribute('name'), 'faq', `name de la duda ${texto(d.querySelector('summary') ?? d)}`);
    }
  }),

  // --- Encuentros ---
  paso(new RegExp(`^el encuentro ${PH} con día ${PH}, horario ${PH}, dirección ${PH}, Instagram ${PH} en ${PH} y mapa ${PH}$`), (w, nombre, dia, horario, direccion, usuario, url, mapa) => {
    w.fixture.encuentros = [encuentroDe(nombre, { dia, horario, direccion, instagram_user: usuario, instagram_url: url, map_iframe: mapa, orden: 1 })];
    w.ultimoEncuentro = nombre;
  }),
  paso(new RegExp(`^el encuentro ${PH} con orden ${PH} y el encuentro ${PH} con orden ${PH}$`), (w, a, ordenA, b, ordenB) => {
    w.fixture.encuentros = [encuentroDe(a, { orden: entero(ordenA, 'El orden') }), encuentroDe(b, { orden: entero(ordenB, 'El orden') })];
  }),
  paso(/^ninguna entrada de encuentros$/, (w) => {
    w.fixture.encuentros = [];
  }),
  paso(new RegExp(`^la sección encuentros muestra una tarjeta con el h3 ${PH}$`), (w, nombre) => {
    exigir(w.sitio?.ok, `El build falló:\n${w.sitio?.log.slice(-1500)}`);
    const tarjetas = tarjetasDeSede(pagina(w));
    exigir(tarjetas.some((t) => texto(t.h3) === nombre), `No hay una tarjeta de sede con h3 ${JSON.stringify(nombre)}; hay: ${JSON.stringify(tarjetas.map((t) => texto(t.h3)))}`);
  }),
  paso(new RegExp(`^la tarjeta de ${PH} incluye un mapa embebido con src ${PH} y carga diferida$`), (w, nombre, mapa) => {
    const t = tarjetasDeSede(pagina(w)).find((x) => texto(x.h3) === nombre);
    exigir(t, `No hay una tarjeta de ${nombre}`);
    const mapaEmbebido = t.tarjeta.querySelector('iframe');
    exigir(mapaEmbebido, `La tarjeta de ${nombre} no tiene mapa embebido`);
    igual(mapaEmbebido.getAttribute('src'), mapa, `src del mapa de ${nombre}`);
    igual(mapaEmbebido.getAttribute('loading'), 'lazy', `Carga del mapa de ${nombre}`);
  }),
  paso(new RegExp(`^la lista Información de ${PH} contiene ${PH}, ${PH} y ${PH}$`), (w, nombre, dia, horario, direccion) => {
    const lista = pagina(w).querySelector(`[aria-label="Información de ${nombre}"]`);
    exigir(lista, `No hay una lista con aria-label "Información de ${nombre}"`);
    const items = Array.from(lista.querySelectorAll('li')).map(texto);
    for (const dato of [dia, horario, direccion]) exigir(items.includes(dato), `La lista de ${nombre} no contiene ${JSON.stringify(dato)}; tiene: ${JSON.stringify(items)}`);
  }),
  paso(new RegExp(`^la primera tarjeta de sede es ${PH}$`), (w, primera) => {
    exigir(w.sitio?.ok, `El build falló:\n${w.sitio?.log.slice(-1500)}`);
    const tarjetas = tarjetasDeSede(pagina(w));
    exigir(tarjetas.length > 0, 'No hay tarjetas de sede');
    igual(texto(tarjetas[0].h3), primera, 'Primera tarjeta de sede');
  }),
  paso(/^(?:no hay tarjetas de sede|la sección encuentros no tiene tarjetas de sede)$/, (w) => {
    exigir(w.sitio?.ok, `El build falló:\n${w.sitio?.log.slice(-1500)}`);
    igual(tarjetasDeSede(pagina(w)).length, 0, 'Cantidad de tarjetas de sede');
    igual(seccion(w, 'encuentros').querySelectorAll('iframe').length, 0, 'Cantidad de mapas');
  }),
  paso(/^la sección encuentros muestra la etiqueta 04 · Encuentros, el h2 Dónde nos juntamos y la tarjeta de inscripción$/, (w) => {
    const s = seccion(w, 'encuentros');
    exigir(texto(s).includes('04 · Encuentros'), 'Falta la etiqueta 04 · Encuentros');
    igual(Array.from(s.querySelectorAll('h2')).map(texto).join('|'), 'Dónde nos juntamos', 'h2 de encuentros');
    exigir(Array.from(s.querySelectorAll('h3')).map(texto).includes('Inscripción y Aranceles'), 'Falta la tarjeta de inscripción');
  }),

  // --- Comunidad ---
  paso(new RegExp(`^las reseñas de ${PH}$`), (w, autores) => {
    w.fixture.comunidad = autores.split('; ').map((autor) => ({ autor, body: 'Una reseña de prueba.' }));
  }),
  paso(new RegExp(`^la reseña de ${PH} con el texto ${PH}$`), (w, autor, textoResena) => {
    w.fixture.comunidad = [{ autor, body: textoResena }];
  }),
  paso(new RegExp(`^${PH} reseñas de comunidad$`), (w, cantidad) => {
    w.fixture.comunidad = Array.from({ length: entero(cantidad, 'La cantidad') }, (_, i) => ({ autor: `Autor ${i + 1}`, body: `Reseña número ${i + 1}.` }));
  }),
  paso(new RegExp(`^la pista muestra los autores ${PH}$`), (w, secuencia) => {
    exigir(w.sitio?.ok, `El build falló:\n${w.sitio?.log.slice(-1500)}`);
    const autores = autoresDe(w);
    const mostrados = hojasConTexto(regionResenas(w), autores).map(texto);
    igual(mostrados.join('; '), secuencia, 'Autores de la pista');
  }),
  paso(new RegExp(`^la reseña muestra ${PH} y ${PH}$`), (w, textoResena, autor) => {
    exigir(w.sitio?.ok, `El build falló:\n${w.sitio?.log.slice(-1500)}`);
    const tarjetas = tarjetasDeResenas(regionResenas(w), [autor]);
    exigir(tarjetas.length > 0, `No hay una reseña de ${autor}`);
    for (const t of tarjetas) {
      exigir(texto(t).includes(textoResena), `La reseña de ${autor} no muestra ${JSON.stringify(textoResena)}: ${JSON.stringify(texto(t))}`);
    }
  }),
  paso(/^la región de reseñas tiene aria-live polite$/, (w) => {
    igual(regionResenas(w).getAttribute('aria-live'), 'polite', 'aria-live de la región de reseñas');
  }),
];
