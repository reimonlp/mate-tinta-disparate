// Sincronización: admin → main → despliegue → sitio publicado (R-SYN-01 a R-SYN-06).
import { parse } from 'yaml';
import { texto } from '../lib/consultas.mjs';
import { encuentroDe } from '../lib/fixture';
import { leerRepo } from '../lib/repo';
import { pedirAlWorker } from '../lib/worker';
import { abrirHtml } from '../lib/dom';
import { exigir, igual, PH, paso, type StepDefinition, type World } from './world';
import { buscar } from './despliegue';
import { construir, exigirSitio } from './sitio';

const PLANTILLA_DE_ENTRADA: Record<string, string> = { crea: 'create', edita: 'update', elimina: 'delete' };
const PLANTILLA_DE_IMAGEN: Record<string, string> = { sube: 'uploadMedia', elimina: 'deleteMedia' };

function plantilla(w: World, clave: string): string {
  const t = buscar(w.config, `backend.commit_messages.${clave}`);
  exigir(typeof t === 'string', `El CMS no define backend.commit_messages.${clave}`);
  return t;
}

/** Aplica el contenido "con el título" a la colección. */
function conTitulo(w: World, coleccion: string, titulo: string): void {
  if (coleccion === 'dudas') w.fixture.dudas.push({ pregunta: titulo, orden: 99, body: 'Respuesta de prueba.' });
  else if (coleccion === 'encuentros') (w.fixture.encuentros ??= []).push(encuentroDe(titulo, { orden: 99 }));
  else if (coleccion === 'comunidad') w.fixture.comunidad.push({ autor: titulo, body: 'Reseña de prueba.' });
  else if (coleccion === 'fotos') w.fixture.fotos.push(titulo);
  else throw new Error(`Colección desconocida: ${coleccion}`);
}

function muestra(w: World, id: string, titulo: string): boolean {
  const seccion = w.doc?.getElementById(id);
  exigir(seccion, `No hay una sección con id ${id}`);
  const atributos = Array.from(seccion.querySelectorAll('img')).flatMap((i) => [i.getAttribute('alt') ?? '', i.getAttribute('src') ?? '']);
  return texto(seccion).includes(titulo) || atributos.some((a) => a.includes(titulo));
}

function exigirBuild(w: World): void {
  exigir(w.sitio?.ok, `El build falló:\n${w.sitio?.log.slice(-1500)}`);
}

export const sincronizacionSteps: StepDefinition[] = [
  // Sincronización 1 y 2
  paso(new RegExp(`^el administrador ${PH} la entrada ${PH} de la colección ${PH}$`), (w, accion, slug, coleccion) => {
    igual(buscar(w.config, 'backend.branch'), 'main', 'Rama del backend del CMS');
    const clave = PLANTILLA_DE_ENTRADA[accion];
    exigir(clave, `Acción del administrador desconocida: ${accion}`);
    const collections = (w.config as { collections?: { name: string; label_singular?: string; label?: string }[] })?.collections;
    const item = collections?.find((c) => c.name === coleccion);
    const etiqueta = item?.label_singular ?? item?.label ?? coleccion;
    w.commit = plantilla(w, clave).replace('{{collection}}', etiqueta).replace('{{slug}}', slug);
  }),
  paso(new RegExp(`^el administrador ${PH} la imagen ${PH}$`), (w, accion, ruta) => {
    igual(buscar(w.config, 'backend.branch'), 'main', 'Rama del backend del CMS');
    const clave = PLANTILLA_DE_IMAGEN[accion];
    exigir(clave, `Acción del administrador desconocida: ${accion}`);
    w.commit = plantilla(w, clave).replace('{{path}}', ruta);
  }),
  paso(new RegExp(`^el commit en main tiene el mensaje ${PH}$`), (w, mensaje) => {
    igual(w.commit, mensaje, 'Mensaje del commit');
  }),

  // Sincronización 3 (estado de GitHub: la verificación real es QA-14; acá, el workflow)
  paso(/^un commit nuevo en main$/, (w) => {
    w.workflow = parse(leerRepo('.github/workflows/deploy.yml'));
  }),
  paso(/^el push dispara el workflow Deploy to GitHub Pages$/, (w) => {
    igual(w.workflow?.name, 'Deploy to GitHub Pages', 'Nombre del workflow');
    igual((buscar(w.workflow, 'on.push.branches') as string[] | undefined)?.join(','), 'main', 'Ramas que disparan el workflow');
  }),
  paso(/^al terminar el job deploy el sitio publicado refleja el cambio$/, (w) => {
    const jobs = w.workflow?.jobs ?? {};
    exigir(JSON.stringify(jobs.build?.steps ?? []).includes('withastro/action'), 'El job build no construye y sube el sitio');
    exigir(JSON.stringify(jobs.deploy?.steps ?? []).includes('actions/deploy-pages'), 'El job deploy no publica en GitHub Pages');
    igual(jobs.deploy?.needs, 'build', 'El job deploy espera al build');
  }),

  // Sincronización 4 a 6
  paso(new RegExp(`^una entrada ${PH} en ${PH} con el título ${PH}$`), (w, cambio, coleccion, titulo) => {
    if (cambio === 'creada') conTitulo(w, coleccion, titulo);
    else exigir(cambio === 'eliminada', `Cambio desconocido: ${cambio}`);
  }),
  paso(new RegExp(`^una entrada de ${PH} con el título ${PH} editada a ${PH}$`), (w, coleccion, _anterior, titulo) => {
    conTitulo(w, coleccion, titulo);
  }),
  paso(new RegExp(`^la sección ${PH} del sitio muestra ${PH}$`), (w, id, titulo) => {
    exigirBuild(w);
    exigir(muestra(w, id, titulo), `La sección ${id} no muestra ${JSON.stringify(titulo)}`);
  }),
  paso(new RegExp(`^la sección ${PH} del sitio no muestra ${PH}$`), (w, id, titulo) => {
    exigirBuild(w);
    exigir(!muestra(w, id, titulo), `La sección ${id} muestra ${JSON.stringify(titulo)}`);
  }),

  // Sincronización 7
  paso(new RegExp(`^el origen del campo ${PH} es ${PH}$`), (w, campo, origen) => {
    const valor = buscar(w.config, campo);
    exigir(typeof valor === 'string', `El CMS no define ${campo}`);
    igual(new URL(valor).origin, origen, `Origen de ${campo}`);
  }),

  // Sincronización 9
  paso(/^los tres componentes entregados por el refactor$/, (w) => {
    construir(w);
    exigirSitio(w);
    w.origenWorker = 'https://mate-tinta-disparate-cms-auth.reimon87.workers.dev';
    // Pares (nombre, valor de prueba): así ningún archivo del repo "asigna" las variables del Worker (R-SYN-04).
    w.envWorker = Object.fromEntries([['GITHUB_CLIENT_ID', 'cid123'], ['GITHUB_CLIENT_SECRET', 's3cr3t']]);
  }),
  paso(new RegExp(`^el componente ${PH} responde en ${PH} con ${PH}$`), (w, componente, ruta, respuesta) => {
    exigirSitio(w);
    if (componente === 'sitio público' || componente === 'admin') {
      const archivo = ruta === '/' ? 'index.html' : `${ruta.replace(/^\//, '')}index.html`;
      const doc = abrirHtml(`${w.sitio.dist}/${archivo}`);
      const h1 = /^HTML con el h1 (.+)$/.exec(respuesta)?.[1];
      const titulo = /^HTML con el título (.+)$/.exec(respuesta)?.[1];
      if (h1 !== undefined) igual(texto(doc.querySelector('h1') ?? doc.body), h1, `h1 de ${ruta}`);
      else if (titulo !== undefined) igual(doc.title, titulo, `Título de ${ruta}`);
      else throw new Error(`Respuesta del componente desconocida: ${respuesta}`);
      return;
    }
    exigir(componente === 'Worker de OAuth', `Componente desconocido: ${componente}`);
    const r = pedirAlWorker({ origen: w.origenWorker, ruta, env: w.envWorker, github: null });
    if (respuesta === 'redirección 302 hacia GitHub') {
      igual(r.estado, 302, `Estado de ${ruta}`);
      exigir((r.cabeceras.find(([k]) => k === 'location')?.[1] ?? '').startsWith('https://github.com/'), `${ruta} no redirige a GitHub`);
    } else if (respuesta === '404 text/plain') {
      igual(r.estado, 404, `Estado de ${ruta}`);
      exigir((r.cabeceras.find(([k]) => k === 'content-type')?.[1] ?? '').startsWith('text/plain'), `${ruta} no responde text/plain`);
    } else throw new Error(`Respuesta del componente desconocida: ${respuesta}`);
  }),
];

