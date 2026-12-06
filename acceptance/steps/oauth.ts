// Proxy OAuth (oauth-worker/): /auth, /callback y la página de resultado (R-OAU-01 a R-OAU-08).
import { archivosVersionados, leerRepo, REPO } from '../lib/repo';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  abrirPaginaConOpener, cabecera, enviarMensaje, pedirAlWorker, type Intercambio, type RespuestaWorker,
} from '../lib/worker';
import { exigir, igual, PH, paso, type StepDefinition, type World } from './world';

const COOKIE_DE_ESTADO = 'decap_oauth_state';

function pedir(w: World, ruta: string): RespuestaWorker {
  const r = pedirAlWorker({ origen: w.origenWorker, ruta, cookie: w.cookie, env: w.envWorker, github: w.github });
  w.respuestas.push(r);
  w.pagina = undefined;
  return r;
}

const ultima = (w: World): RespuestaWorker => {
  const r = w.respuestas[w.respuestas.length - 1];
  exigir(r, 'No se pidió ninguna ruta');
  return r;
};

/** Lo que una página de resultado comunica al opener cuando éste le escribe desde `origen`. */
function mensajeComunicado(cuerpo: string, origen = 'https://disparate.com.ar'): string {
  const pagina = abrirPaginaConOpener(cuerpo);
  enviarMensaje(pagina, origen, pagina.opener);
  const respuesta = pagina.opener.mensajes[1];
  exigir(respuesta, 'La página no respondió al mensaje del opener');
  return respuesta.mensaje;
}

function parametros(location: string): URLSearchParams {
  return new URL(location).searchParams;
}

function intercambio(texto: string): Intercambio {
  const excepcion = /^una excepción con el mensaje (.+)$/.exec(texto);
  if (excepcion) return { tipo: 'excepcion', mensaje: excepcion[1] };
  return { tipo: 'json', cuerpo: JSON.parse(texto) };
}

function setCookie(r: RespuestaWorker): string {
  const c = r.cookies.find((x) => x.startsWith(`${COOKIE_DE_ESTADO}=`));
  exigir(c, `La respuesta no fija la cookie ${COOKIE_DE_ESTADO}: ${JSON.stringify(r.cookies)}`);
  return c;
}

/** R-SYN-04: ¿el archivo asigna un valor a la variable? (a diferencia de leerla, nombrarla o declararla). */
export function asignaVariable(contenido: string, variable: string): boolean {
  const nombre = variable.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const asignacion = new RegExp(`\\b${nombre}\\b["']?\\s*=(?!=)\\s*\\S`);
  const literal = new RegExp(`\\b${nombre}\\b["']?\\s*:\\s*["'\`0-9]`);
  return asignacion.test(contenido) || literal.test(contenido);
}

export const oauthSteps: StepDefinition[] = [
  // Entorno
  paso(/^el Worker de OAuth atendido en (\S+)$/, (w, origen) => {
    w.origenWorker = origen;
  }),
  paso(/^el entorno del Worker define (\S+) como (\S+) y (\S+) como (\S+)$/, (w, v1, x1, v2, x2) => {
    w.envWorker = { [v1]: x1, [v2]: x2 };
  }),
  paso(/^el entorno del Worker no define (\S+)$/, (w, variable) => {
    exigir(variable in w.envWorker, `El entorno del Worker no define ${variable} (o no es una variable conocida)`);
    delete w.envWorker[variable];
  }),
  paso(/^el navegador envía la cookie decap_oauth_state con el valor (\S+)$/, (w, valor) => {
    w.cookie = `${COOKIE_DE_ESTADO}=${valor}`;
  }),
  paso(/^el navegador no envía la cookie decap_oauth_state$/, (w) => {
    w.cookie = undefined;
  }),
  paso(/^GitHub responde al intercambio (.+)$/, (w, respuesta) => {
    w.github = intercambio(respuesta);
  }),

  // Peticiones
  paso(/^se pide (\S+)$/, (w, ruta) => {
    pedir(w, ruta);
  }),
  paso(/^se pide (\S+) dos veces$/, (w, ruta) => {
    pedir(w, ruta);
    pedir(w, ruta);
  }),

  // Respuestas de /auth y rutas desconocidas
  paso(/^responde (\S+) en text\/plain con el cuerpo (.+)$/, (w, estado, cuerpo) => {
    const r = ultima(w);
    igual(String(r.estado), estado, 'Estado de la respuesta');
    exigir((cabecera(r, 'content-type') ?? '').startsWith('text/plain'), `Content-Type no es text/plain: ${cabecera(r, 'content-type')}`);
    igual(r.cuerpo, cuerpo, 'Cuerpo de la respuesta');
  }),
  paso(/^la respuesta lleva Cache-Control no-store$/, (w) => {
    igual(cabecera(ultima(w), 'cache-control'), 'no-store', 'Cache-Control');
  }),
  paso(/^responde 302 hacia (\S+) con client_id (\S+), redirect_uri (\S+) y scope (\S+)$/, (w, destino, cliente, redireccion, scope) => {
    const r = ultima(w);
    igual(r.estado, 302, 'Estado de la respuesta');
    const location = cabecera(r, 'location');
    exigir(location, 'La respuesta no tiene Location');
    const url = new URL(location);
    igual(`${url.origin}${url.pathname}`, destino, 'Destino de la redirección');
    igual(url.searchParams.get('client_id'), cliente, 'client_id');
    igual(url.searchParams.get('redirect_uri'), redireccion, 'redirect_uri');
    igual(url.searchParams.get('scope'), scope, 'scope');
  }),
  paso(/^el state tiene 48 caracteres hexadecimales$/, (w) => {
    const state = parametros(cabecera(ultima(w), 'location') ?? '').get('state') ?? '';
    exigir(/^[0-9a-f]{48}$/.test(state), `El state no tiene 48 caracteres hexadecimales: ${JSON.stringify(state)}`);
  }),
  paso(/^la cookie decap_oauth_state vale ese state con (.+)$/, (w, atributos) => {
    const r = ultima(w);
    const state = parametros(cabecera(r, 'location') ?? '').get('state');
    igual(setCookie(r), `${COOKIE_DE_ESTADO}=${state}; ${atributos}`, 'Cookie de estado');
  }),
  paso(/^los dos state son distintos$/, (w) => {
    const [a, b] = w.respuestas.slice(-2).map((r) => parametros(cabecera(r, 'location') ?? '').get('state'));
    exigir(a && b && a !== b, `Los dos state son iguales o faltan: ${a} / ${b}`);
  }),

  // Respuestas de /callback
  paso(/^responde (\S+) con una página que comunica (.+)$/, (w, estado, mensaje) => {
    const r = ultima(w);
    igual(String(r.estado), estado, 'Estado de la respuesta');
    exigir((cabecera(r, 'content-type') ?? '').startsWith('text/html'), `Content-Type no es text/html: ${cabecera(r, 'content-type')}`);
    igual(mensajeComunicado(r.cuerpo), mensaje, 'Mensaje que comunica la página');
  }),
  paso(/^borra la cookie decap_oauth_state con Max-Age=0$/, (w) => {
    const c = setCookie(ultima(w));
    exigir(c.startsWith(`${COOKIE_DE_ESTADO}=;`), `La cookie no se vacía: ${c}`);
    exigir(/;\s*Path=\/callback(;|$)/.test(c), `La cookie no usa Path=/callback: ${c}`);
    exigir(/;\s*Max-Age=0(;|$)/.test(c), `La cookie no tiene Max-Age=0: ${c}`);
  }),
  paso(/^el Worker envía un POST JSON a (\S+) con client_id (\S+), client_secret (\S+), code (\S+), redirect_uri (\S+) y user-agent (\S+)$/, (w, url, cliente, secreto, codigo, redireccion, agente) => {
    const llamadas = ultima(w).llamadas;
    igual(llamadas.length, 1, 'Cantidad de llamadas a GitHub');
    const [l] = llamadas;
    igual(l.url, url, 'URL del intercambio');
    igual(l.metodo, 'POST', 'Método del intercambio');
    igual(l.cabeceras['content-type'], 'application/json', 'content-type del intercambio');
    igual(l.cabeceras['user-agent'], agente, 'user-agent del intercambio');
    const cuerpo = JSON.parse(l.cuerpo ?? '{}');
    igual(cuerpo.client_id, cliente, 'client_id enviado');
    igual(cuerpo.client_secret, secreto, 'client_secret enviado');
    igual(cuerpo.code, codigo, 'code enviado');
    igual(cuerpo.redirect_uri, redireccion, 'redirect_uri enviado');
  }),
  paso(/^el cuerpo contiene (.+) y no contiene (.+)$/, (w, esperado, prohibido) => {
    const r = ultima(w);
    exigir(mensajeComunicado(r.cuerpo).includes(esperado), `La página no comunica ${JSON.stringify(esperado)}`);
    exigir(!r.cuerpo.includes(prohibido), `El cuerpo contiene ${JSON.stringify(prohibido)} sin escapar`);
  }),
  paso(/^ni el cuerpo ni los encabezados de la respuesta contienen (\S+)$/, (w, secreto) => {
    igual(secreto, w.envWorker.GITHUB_CLIENT_SECRET, 'El secreto buscado es el del entorno');
    const r = ultima(w);
    exigir(!r.cuerpo.includes(secreto), 'El cuerpo contiene el secreto');
    exigir(!JSON.stringify(r.cabeceras).includes(secreto), 'Los encabezados contienen el secreto');
  }),

  // Página de resultado con opener
  paso(/^se abre la página de resultado de (\S+) con un opener$/, (w, ruta) => {
    const r = pedir(w, ruta);
    w.pagina = abrirPaginaConOpener(r.cuerpo);
  }),
  paso(/^la página envía authorizing:github al opener$/, (w) => {
    exigir(w.pagina, 'No hay página de resultado abierta');
    const primero = w.pagina.opener.mensajes[0];
    exigir(primero, 'La página no le escribió al opener');
    igual(primero.mensaje, 'authorizing:github', 'Primer mensaje al opener');
  }),
  paso(/^el opener envía un mensaje desde el origen (\S+)$/, (w, origen) => {
    exigir(w.pagina, 'No hay página de resultado abierta');
    enviarMensaje(w.pagina, origen, w.pagina.opener);
  }),
  paso(/^una ventana distinta del opener envía un mensaje$/, (w) => {
    exigir(w.pagina, 'No hay página de resultado abierta');
    enviarMensaje(w.pagina, 'https://otro.example', {});
  }),
  paso(/^la página responde (.+) al origen (\S+)$/, (w, mensaje, origen) => {
    exigir(w.pagina, 'No hay página de resultado abierta');
    const respuesta = w.pagina.opener.mensajes[1];
    exigir(respuesta, 'La página no respondió al opener');
    igual(respuesta.mensaje, mensaje, 'Mensaje de respuesta');
    igual(respuesta.origenDestino, origen, 'Origen de destino de la respuesta');
  }),
  paso(/^la página muestra (.+)$/, (w, mostrado) => {
    exigir(w.pagina, 'No hay página de resultado abierta');
    exigir((w.pagina.ventana.document.body.textContent ?? '').includes(mostrado), `La página no muestra ${JSON.stringify(mostrado)}`);
  }),
  paso(/^la página no responde$/, (w) => {
    exigir(w.pagina, 'No hay página de resultado abierta');
    igual(w.pagina.opener.mensajes.length, 1, 'Mensajes que la página le envió al opener');
  }),

  // R-SYN-04: ningún archivo versionado asigna un valor a las variables del Worker
  paso(/^los archivos versionados del repositorio$/, () => {
    exigir(archivosVersionados().length > 0, 'No hay archivos versionados');
  }),
  paso(new RegExp(`^ningún archivo asigna un valor a ${PH}$`), (_w, variable) => {
    exigir(leerRepo('oauth-worker/src/index.js').includes(variable), `El Worker no usa la variable ${variable}`);
    const culpables = archivosVersionados().filter((archivo) => {
      let contenido: string;
      try {
        contenido = readFileSync(join(REPO, archivo), 'utf8');
      } catch {
        return false;
      }
      return asignaVariable(contenido, variable);
    });
    exigir(culpables.length === 0, `Archivos que asignan un valor a ${variable}: ${culpables.join(', ')}`);
  }),

  // R-SYN-02 / Sincronización 8
  paso(/^la respuesta no incluye encabezados CORS$/, (w) => {
    const cors = ultima(w).cabeceras.filter(([k]) => k.startsWith('access-control-'));
    exigir(cors.length === 0, `La respuesta incluye encabezados CORS: ${JSON.stringify(cors)}`);
  }),
];

