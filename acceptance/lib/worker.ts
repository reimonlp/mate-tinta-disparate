// Puente síncrono hacia el Worker de OAuth.
import { spawnSync } from 'node:child_process';
import { JSDOM } from 'jsdom';
import { REPO, repoPath } from './repo';

export type Intercambio = { tipo: 'json'; cuerpo: unknown; estado?: number } | { tipo: 'excepcion'; mensaje: string } | null;

export interface RespuestaWorker {
  estado: number;
  cabeceras: [string, string][];
  cookies: string[];
  cuerpo: string;
  llamadas: { url: string; metodo: string; cabeceras: Record<string, string>; cuerpo: string | null }[];
}

export const cabecera = (r: RespuestaWorker, nombre: string): string | undefined =>
  r.cabeceras.find(([k]) => k === nombre.toLowerCase())?.[1];

export function pedirAlWorker(entrada: {
  origen: string;
  ruta: string;
  cookie?: string;
  env: Record<string, string>;
  github: Intercambio;
}): RespuestaWorker {
  const r = spawnSync(process.execPath, [repoPath('acceptance', 'lib', 'worker-runner.mjs')], {
    cwd: REPO,
    input: JSON.stringify({ raiz: REPO, ...entrada }),
    encoding: 'utf8',
    timeout: 60_000,
  });
  if (r.status !== 0) throw new Error(`El Worker no respondió: ${r.stderr}`);
  return JSON.parse(r.stdout) as RespuestaWorker;
}

export interface Opener {
  mensajes: { mensaje: string; origenDestino: string }[];
  postMessage(mensaje: string, origenDestino: string): void;
}

export interface PaginaDeResultado {
  ventana: any;
  opener: Opener;
}

/** Abre el HTML de la página de resultado con un `window.opener` simulado. */
export function abrirPaginaConOpener(html: string): PaginaDeResultado {
  const opener: Opener = {
    mensajes: [],
    postMessage(mensaje, origenDestino) {
      this.mensajes.push({ mensaje, origenDestino });
    },
  };
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    url: 'https://mate-tinta-disparate-cms-auth.reimon87.workers.dev/callback',
    beforeParse(window) {
      Object.defineProperty(window, 'opener', { value: opener, configurable: true });
    },
  });
  return { ventana: dom.window, opener };
}

/** Una ventana (`origen`, `ventana`) le envía un mensaje a la página. */
export function enviarMensaje(pagina: PaginaDeResultado, origen: string, ventana: object): void {
  const evento = new pagina.ventana.Event('message');
  Object.defineProperties(evento, {
    source: { value: ventana },
    origin: { value: origen },
    data: { value: '' },
  });
  pagina.ventana.dispatchEvent(evento);
}
