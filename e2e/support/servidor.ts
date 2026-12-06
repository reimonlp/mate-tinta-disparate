// Sitios de prueba con otro contenido. Se construyen con el mismo pipeline que
// usa la aceptación y se sirven con `npm run preview`, sin tocar el repo.
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { construirSitio } from '../../acceptance/lib/site';
import type { Fixture } from '../../acceptance/lib/fixture';

const REPO = fileURLToPath(new URL('../../', import.meta.url));

interface Servidor {
  baseURL: string;
  proceso: ChildProcess;
}

const servidores = new Map<string, Servidor>();

/** Un puerto libre del sistema: nunca reutilizamos uno de otro proceso. */
export function puertoLibre(): Promise<number> {
  return new Promise((resuelto, rechazado) => {
    const servidor = createServer();
    servidor.once('error', rechazado);
    servidor.listen(0, '127.0.0.1', () => {
      const direccion = servidor.address();
      if (!direccion || typeof direccion === 'string') return rechazado(new Error('Sin puerto'));
      servidor.close(() => resuelto(direccion.port));
    });
  });
}

async function esperar(baseURL: string): Promise<void> {
  const limite = Date.now() + 30_000;
  while (Date.now() < limite) {
    try {
      const r = await fetch(baseURL);
      if (r.ok) {
        await r.text();
        return;
      }
    } catch {
      // todavía no levanta
    }
    await new Promise((resuelto) => setTimeout(resuelto, 200));
  }
  throw new Error(`El servidor ${baseURL} no levantó`);
}

/** Construye (si hace falta) y sirve un sitio con el contenido dado. */
export async function servirFixture(fixture: Fixture): Promise<string> {
  const clave = JSON.stringify(fixture);
  const previo = servidores.get(clave);
  if (previo) return previo.baseURL;

  const sitio = construirSitio(fixture);
  if (!sitio.ok) throw new Error(`El build del sitio de prueba falló:\n${sitio.log.slice(-2000)}`);

  const puerto = await puertoLibre();
  const baseURL = `http://127.0.0.1:${puerto}`;
  const proceso = spawn(
    'npm',
    ['run', 'preview', '--', '--root', sitio.dir, '--host', '127.0.0.1', '--port', String(puerto), '--strictPort'],
    { cwd: REPO, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  let salida = '';
  proceso.stdout?.on('data', (d) => { salida += d; });
  proceso.stderr?.on('data', (d) => { salida += d; });
  await esperar(baseURL).catch((error) => {
    throw new Error(`${error instanceof Error ? error.message : error}\n${salida.slice(-2000)}`);
  });
  servidores.set(clave, { baseURL, proceso });
  return baseURL;
}

process.on('exit', () => {
  for (const { proceso } of servidores.values()) proceso.kill();
});

/** Configuración real del CMS, tal como la ve el navegador. */
export function configuracionCms(): string {
  return readFileSync(join(REPO, 'public', 'admin', 'config.yml'), 'utf8');
}

/** Bundle de Decap: se sirve del cache local si existe, si no se deja ir al CDN. */
export function bundleDecap(): string | null {
  const ruta = join(REPO, 'tmp', 'decap-cms.js');
  return existsSync(ruta) ? readFileSync(ruta, 'utf8') : null;
}
