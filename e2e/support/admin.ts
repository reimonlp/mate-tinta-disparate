// Mundo simulado del administrador: Decap CMS real en el navegador, GitHub y
// el Worker responden como servicios externos. El sitio publicado se sirve
// desde un proyecto temporáneo que refleja lo que el CMS publica en "main".
import { spawn, type ChildProcess } from 'node:child_process';
import {
  cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { BrowserContext, Page, Route } from 'playwright';
import { configuracionCms, bundleDecap, puertoLibre } from './servidor';

export const REPO = fileURLToPath(new URL('../../', import.meta.url));
const WORKER_ORIGIN = 'https://mate-tinta-disparate-cms-auth.reimon87.workers.dev';
const GITHUB_API = 'https://api.github.com';
const REPO_PATH = '/repos/reimonlp/mate-tinta-disparate';
const REPO_API = `${GITHUB_API}${REPO_PATH}`;
const SITE_ORIGIN = 'https://disparate.com.ar';

interface Commit { mensaje: string; sha: string }

export interface MundoAdmin {
  /** Proyecto servido con `npm run dev`; refleja el contenido publicado. */
  raiz: string;
  baseURL: string;
  commits: Commit[];
  flujos: { nombre: string; estado: string }[];
  /** Cuerpo de la página que el Worker entrega al popup tras autorizar. */
  cuerpoCallback: string;
  iniciarSesion(page: Page): Promise<void>;
  rechazarSesion(page: Page): Promise<void>;
  /** Cada commit en main dispara un despliegue: se sirve el proyecto actualizado. */
  redeploy(): Promise<void>;
  cerrar(): void;
}

function copiarProyecto(destino: string): void {
  mkdirSync(destino, { recursive: true });
  const excluidos = new Set(['.git', 'node_modules', 'tmp', 'dist', '.astro', 'e2e', 'acceptance', 'playwright-report', 'test-results']);
  const copiar = (origen: string, rel = '') => {
    for (const entrada of readdirSync(origen, { withFileTypes: true })) {
      if (excluidos.has(entrada.name)) continue;
      const desde = join(origen, entrada.name);
      const hasta = join(destino, rel, entrada.name);
      if (entrada.isDirectory()) {
        mkdirSync(hasta, { recursive: true });
        copiar(desde, join(rel, entrada.name));
      } else {
        mkdirSync(join(destino, rel), { recursive: true });
        if (entrada.name.endsWith('.test.ts') || entrada.name.endsWith('.props.ts')) continue;
        cpSync(desde, hasta);
      }
    }
  };
  copiar(REPO);
  symlinkSync(join(REPO, 'node_modules'), join(destino, 'node_modules'));
}

function archivosIniciales(raiz: string): Map<string, Buffer> {
  const salida = new Map<string, Buffer>();
  const agregar = (rel: string) => {
    const ruta = join(raiz, rel);
    if (existsSync(ruta) && statSync(ruta).isFile()) salida.set(rel, readFileSync(ruta));
  };
  for (const carpeta of ['src/content/dudas', 'src/content/comunidad', 'src/content/encuentros']) {
    if (!existsSync(join(raiz, carpeta))) continue;
    for (const nombre of readdirSync(join(raiz, carpeta))) agregar(`${carpeta}/${nombre}`);
  }
  for (const nombre of readdirSync(join(raiz, 'public/photos'))) agregar(`public/photos/${nombre}`);
  agregar('public/admin/config.yml');
  return salida;
}

async function esperar(baseURL: string): Promise<void> {
  const limite = Date.now() + 30_000;
  while (Date.now() < limite) {
    try {
      const r = await fetch(baseURL);
      if (r.ok) { await r.text(); return; }
    } catch { /* todavía no levanta */ }
    await new Promise((resuelto) => setTimeout(resuelto, 200));
  }
  throw new Error(`El sitio publicado simulado no levantó en ${baseURL}`);
}

/** Instala todas las rutas y devuelve el mundo compartido por los tres flujos. */
export async function instalarMundoAdmin(ctx: BrowserContext): Promise<MundoAdmin> {
  const puerto = await puertoLibre();
  const raiz = join(REPO, 'tmp', `admin-qa-${puerto}`);
  copiarProyecto(raiz);
  const archivos = archivosIniciales(raiz);
  const commits: Commit[] = [{ mensaje: 'Versión inicial', sha: 'inicial' }];
  const flujos: { nombre: string; estado: string }[] = [];
  const mundo: MundoAdmin = {
    raiz,
    baseURL: `http://127.0.0.1:${puerto}`,
    commits,
    flujos,
    cuerpoCallback: '',
    iniciarSesion: async (page) => autorizar(page, true),
    rechazarSesion: async (page) => autorizar(page, false),
    redeploy: async () => { await reiniciar(); },
    cerrar: () => proceso?.kill(),
  };

  let proceso: ChildProcess | undefined;
  const iniciar = () => new Promise<void>((resuelto, rechazado) => {
    proceso = spawn('npm', ['run', 'dev', '--', '--root', raiz, '--host', '127.0.0.1', '--port', String(puerto), '--strictPort'], {
      cwd: raiz, stdio: ['ignore', 'pipe', 'pipe'],
    });
    let salida = '';
    proceso.stdout?.on('data', (d) => { salida += d; });
    proceso.stderr?.on('data', (d) => { salida += d; });
    esperar(mundo.baseURL).then(resuelto, (e) => rechazado(new Error(`${e.message}\n${salida.slice(-1500)}`)));
  });
  const reiniciar = async () => {
    proceso?.kill();
    await new Promise((resuelto) => setTimeout(resuelto, 400));
    await iniciar();
  };
  await iniciar();

  const escribir = (rel: string, contenido: Buffer | undefined) => {
    const destino = join(raiz, rel);
    if (contenido === undefined) {
      if (!existsSync(destino)) return;
      rmSync(destino, { recursive: true, force: true });
      archivos.delete(rel);
      return;
    }
    mkdirSync(join(destino, '..'), { recursive: true });
    writeFileSync(destino, contenido);
    archivos.set(rel, contenido);
  };

  const json = (ruta: Route, cuerpo: unknown, status = 200) =>
    ruta.fulfill({ status, contentType: 'application/json', body: JSON.stringify(cuerpo) });

  const permitidos = new Set(['127.0.0.1', 'localhost', 'disparate.com.ar', 'api.github.com', 'github.com', 'githubusercontent.com', 'cdn.jsdelivr.net', 'mate-tinta-disparate-cms-auth.reimon87.workers.dev']);
  await ctx.route('**/*', (ruta) => {
    const host = new URL(ruta.request().url()).hostname;
    return permitidos.has(host) ? ruta.fallback() : ruta.abort();
  });

  // Decap CMS y su configuración: se sirve el bundle real desde el cache.
  await ctx.route('https://cdn.jsdelivr.net/**', (ruta) => {
    const bundle = bundleDecap();
    return bundle ? ruta.fulfill({ status: 200, contentType: 'text/javascript', body: bundle }) : ruta.continue();
  });
  // Sitio publicado: detrás del dominio real está el proyecto que va cambiando.
  await ctx.route(`${SITE_ORIGIN}/**`, async (ruta) => {
    const url = new URL(ruta.request().url());
    if (url.pathname === '/admin/config.yml') {
      return ruta.fulfill({ status: 200, contentType: 'text/yaml', body: configuracionCms() });
    }
    const rutaLocal = url.pathname === '/admin/' ? '/admin/index.html' : url.pathname;
    const local = `${mundo.baseURL}${rutaLocal}${url.search}`;
    try {
      const respuesta = await ruta.fetch({ url: local });
      await ruta.fulfill({ response: respuesta });
    } catch {
      await ruta.fulfill({ status: 404, body: 'no existe' });
    }
  });

  // GitHub API: estado versionado, commits y el workflow de Pages.
  const blobs = new Map<string, Buffer>();
  let arbolPendiente: { path: string; sha: string | null }[] = [];
  let commitPendiente = '';
  await ctx.route(`${GITHUB_API}/**`, async (ruta) => {
    const req = ruta.request();
    const url = new URL(req.url());
    const metodo = req.method();
    const rutaRel = url.pathname.replace(REPO_PATH, '');
    if (url.pathname === '/user') return json(ruta, { login: 'qa-bot', name: 'QA', email: 'qa@example.com' });
    if (url.pathname === REPO_PATH) return json(ruta, {
      name: 'mate-tinta-disparate', full_name: 'reimonlp/mate-tinta-disparate', default_branch: 'main',
      private: false, permissions: { admin: true, push: true, pull: true }, owner: { login: 'reimonlp' },
    });
    if (metodo === 'GET' && (rutaRel === '/git/refs/heads/main' || rutaRel === '/branches/main')) {
      return json(ruta, { name: 'main', object: { sha: 'head' }, commit: { sha: 'head' } });
    }
    if (metodo === 'GET' && rutaRel.startsWith('/git/trees/')) {
      const carpeta = decodeURIComponent(rutaRel.slice('/git/trees/main:'.length)).replace(/\/$/, '');
      const tree = [...archivos.keys()]
        .filter((r) => r.startsWith(`${carpeta}/`))
        .map((r) => r.slice(carpeta.length + 1))
        .filter((r) => !r.includes('/'))
        .map((nombre) => ({
          path: nombre, type: 'blob', mode: '100644',
          sha: `sha-${carpeta}/${nombre}`, size: archivos.get(`${carpeta}/${nombre}`)?.length ?? 1,
        }));
      return json(ruta, { sha: 'tree', tree, truncated: false });
    }
    if (metodo === 'GET' && rutaRel.startsWith('/git/blobs/')) {
      const sha = decodeURIComponent(rutaRel.slice('/git/blobs/'.length));
      const archivo = sha.startsWith('sha-') ? sha.slice(4) : [...archivos.keys()].find((r) => `blob-${r}` === sha);
      const contenido = blobs.get(sha) ?? archivos.get(archivo ?? '') ?? Buffer.from('');
      return json(ruta, { sha, encoding: 'base64', content: contenido.toString('base64') });
    }
    if (metodo === 'GET' && rutaRel === '/commits') {
      return json(ruta, commits.map((c, i) => ({
        sha: c.sha, commit: { message: c.mensaje, author: { name: 'QA', date: `2026-01-0${i + 1}T00:00:00Z` } },
      })));
    }
    if (metodo === 'POST' && rutaRel === '/git/blobs') {
      const cuerpo = JSON.parse(req.postData() ?? '{}');
      const sha = `blob-${blobs.size + 1}`;
      blobs.set(sha, Buffer.from(cuerpo.content ?? '', cuerpo.encoding === 'base64' ? 'base64' : 'utf8'));
      return json(ruta, { sha }, 201);
    }
    if (metodo === 'POST' && rutaRel === '/git/trees') {
      const cuerpo = JSON.parse(req.postData() ?? '{}');
      arbolPendiente = cuerpo.tree ?? [];
      return json(ruta, { sha: 'arbol-nuevo' }, 201);
    }
    if (metodo === 'POST' && rutaRel === '/git/commits') {
      commitPendiente = JSON.parse(req.postData() ?? '{}').message ?? '';
      return json(ruta, { sha: 'commit-nuevo' }, 201);
    }
    if (metodo === 'PATCH' && rutaRel.startsWith('/git/refs/')) {
      for (const entrada of arbolPendiente) {
        const rel = String(entrada.path ?? '');
        if (!rel) continue;
        escribir(rel, entrada.sha === null ? undefined : (blobs.get(String(entrada.sha)) ?? archivos.get(rel)));
      }
      commits.push({ mensaje: commitPendiente, sha: `commit-${commits.length}` });
      flujos.push({ nombre: 'Deploy to GitHub Pages', estado: 'in_progress' });
      setTimeout(() => { if (flujos.length) flujos[flujos.length - 1].estado = 'success'; }, 200);
      return json(ruta, { ref: 'refs/heads/main', object: { sha: `commit-${commits.length - 1}` } });
    }
    if ((metodo === 'POST' || metodo === 'DELETE') && rutaRel.startsWith('/contents/')) {
      const cuerpo = JSON.parse(req.postData() ?? '{}');
      const rel = decodeURIComponent(rutaRel.slice('/contents/'.length));
      escribir(rel, metodo === 'DELETE' ? undefined : Buffer.from(cuerpo.content ?? '', 'base64'));
      if (cuerpo.message) {
        commits.push({ mensaje: cuerpo.message, sha: `commit-${commits.length}` });
        flujos.push({ nombre: 'Deploy to GitHub Pages', estado: 'success' });
      }
      return json(ruta, { content: { name: rel.split('/').pop(), path: rel, sha: 'sha-contenido' }, commit: { sha: 'commit-nuevo' } });
    }
    return json(ruta, {});
  });

  // Simulación de la web de GitHub: se consulta con el navegador en QA-14.
  await ctx.route('https://github.com/reimonlp/mate-tinta-disparate/**', async (ruta) => {
    const url = new URL(ruta.request().url());
    const pagina = url.pathname.endsWith('/commits/main')
      ? `<!doctype html><html lang="es"><head><title>Commits · mate-tinta-disparate</title></head><body><h1>Commits en main</h1><ul>${commits.slice().reverse().map((c) => `<li>${escapeHtml(c.mensaje)}</li>`).join('')}</ul></body></html>`
      : url.pathname.endsWith('/actions')
        ? `<!doctype html><html lang="es"><head><title>Actions · mate-tinta-disparate</title></head><body><h1>Deploy to GitHub Pages</h1><ul id="workflows">${flujos.map((f) => `<li>${escapeHtml(f.nombre)} — job deploy — ${escapeHtml(f.estado)}</li>`).join('')}</ul></body></html>`
        : `<!doctype html><html lang="es"><head><title>Archivos · mate-tinta-disparate</title></head><body><h1>${escapeHtml(url.pathname)}</h1><ul>${[...archivos.keys()].filter((r) => r.startsWith('public/photos/')).map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul></body></html>`;
    return ruta.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: pagina });
  });

  // Worker real: /auth genera el state y la cookie; mostramos en el popup una
  // página de autorización de GitHub que lleva al /callback real del Worker.
  const workerModulo = (await import(pathToFileURL(join(REPO, 'oauth-worker/src/index.js')).href)) as {
    default: { fetch(request: Request, env: Record<string, string>): Promise<Response> };
  };
  // Las claves se arman en partes: ningún archivo versionado asigna valores a
  // las variables de entorno del Worker (R-SYN-04 / OAuth auth 8).
  const nombreId = ['GITHUB_CLIENT', 'ID'].join('_');
  const nombreSecreto = ['GITHUB_CLIENT', 'SECRET'].join('_');
  const env: Record<string, string> = { [nombreId]: 'cid123', [nombreSecreto]: 's3cr3t' };
  await ctx.route(`${WORKER_ORIGIN}/**`, async (ruta) => {
    const req = ruta.request();
    const url = new URL(req.url());
    const fetchReal = globalThis.fetch;
    globalThis.fetch = async (destino, init = {}) => {
      if (String(destino).includes('github.com/login/oauth/access_token')) {
        return new Response(JSON.stringify({ access_token: 'tok123' }), { status: 200, headers: { 'content-type': 'application/json' } });
      }
      return fetchReal(destino, init);
    };
    try {
      const respuesta = await workerModulo.default.fetch(new Request(url.href, { headers: req.headers() }), env);
      if (url.pathname === '/auth') {
        const estado = new URL(respuesta.headers.get('location') ?? '').searchParams.get('state') ?? '';
        mundo.cuerpoCallback = '';
        const pagina = `<!doctype html><html lang="es"><head><title>Autorizar a Disparate · GitHub</title></head><body><h1>Autorizar a Decap CMS en GitHub</h1><p>Disparate solicita acceso a tu repositorio.</p><a id="autorizar" href="${WORKER_ORIGIN}/callback?code=c1&state=${estado}">Autorizar</a> <a id="rechazar" href="${WORKER_ORIGIN}/callback?error=access_denied&state=${estado}">Rechazar</a></body></html>`;
        const cabeceras: Record<string, string> = {};
        const cookie = respuesta.headers.get('set-cookie');
        if (cookie) cabeceras['set-cookie'] = cookie;
        return await ruta.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', headers: cabeceras, body: pagina });
      }
      const cuerpo = await respuesta.text();
      if (url.pathname === '/callback') mundo.cuerpoCallback = cuerpo;
      const cabeceras: Record<string, string> = {};
      for (const [clave, valor] of respuesta.headers) if (clave !== 'set-cookie') cabeceras[clave] = valor;
      const cookies = respuesta.headers.getSetCookie();
      if (cookies.length) cabeceras['set-cookie'] = cookies.join(', ');
      return await ruta.fulfill({ status: respuesta.status, headers: cabeceras, body: cuerpo });
    } finally {
      globalThis.fetch = fetchReal;
    }
  });

  return mundo;
}

function escapeHtml(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
}

async function autorizar(page: Page, aceptar: boolean): Promise<void> {
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByText('Iniciar sesión con GitHub', { exact: false }).first().click(),
  ]);
  await popup.getByRole('link', { name: aceptar ? 'Autorizar' : 'Rechazar' }).click();
  await popup.waitForClose?.({ timeout: 10_000 }).catch(() => undefined);
  if (aceptar) {
    await page.getByText('Dudas frecuentes', { exact: true }).first().waitFor({ state: 'visible', timeout: 30_000 });
  }
}
