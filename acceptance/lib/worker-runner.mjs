// Ejecuta una petición contra el Worker de OAuth (oauth-worker/src/index.js) con
// un `env` y un `fetch` global simulados. Entrada por stdin (JSON):
// { raiz, origen, ruta, cookie, env, github }. Salida: la respuesta y las
// llamadas que el Worker hizo a GitHub.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { raiz, origen, ruta, cookie, env, github } = JSON.parse(readFileSync(0, 'utf8'));
const llamadas = [];

globalThis.fetch = async (url, init = {}) => {
  llamadas.push({ url: String(url), metodo: init.method ?? 'GET', cabeceras: Object.fromEntries(Object.entries(init.headers ?? {}).map(([k, v]) => [k.toLowerCase(), v])), cuerpo: init.body ?? null });
  if (!github) throw new Error('fetch no simulado');
  if (github.tipo === 'excepcion') throw new Error(github.mensaje);
  return new Response(JSON.stringify(github.cuerpo), { status: github.estado ?? 200, headers: { 'content-type': 'application/json' } });
};

const worker = (await import(pathToFileURL(join(raiz, 'oauth-worker', 'src', 'index.js')).href)).default;
const cabeceras = new Headers();
if (cookie) cabeceras.set('Cookie', cookie);
const respuesta = await worker.fetch(new Request(`${origen}${ruta}`, { headers: cabeceras }), env);
process.stdout.write(JSON.stringify({
  estado: respuesta.status,
  cabeceras: [...respuesta.headers].map(([k, v]) => [k.toLowerCase(), v]),
  cookies: respuesta.headers.getSetCookie(),
  cuerpo: await respuesta.text(),
  llamadas,
}));
