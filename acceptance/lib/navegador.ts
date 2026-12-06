// Puente síncrono hacia el navegador: cada consulta lanza una sesión nueva de
// Chromium, repite las operaciones acumuladas y devuelve el resultado de la sonda.
import { spawnSync } from 'node:child_process';
import { fuenteDeConsultas } from './dom';
import { repoPath } from './repo';

export interface Operacion {
  op: string;
  [clave: string]: unknown;
}

export interface Viewport {
  width: number;
  height: number;
}

export const VIEWPORT_POR_DEFECTO: Viewport = { width: 1280, height: 800 };

export function consultar<T = any>(dist: string, viewport: Viewport, ops: Operacion[], probe: string, args: unknown = {}): T {
  const r = spawnSync(process.execPath, [repoPath('acceptance', 'lib', 'browser-runner.mjs')], {
    cwd: repoPath(),
    input: JSON.stringify({ dist, libSrc: fuenteDeConsultas(), viewport, ops, probe, args }),
    encoding: 'utf8',
    timeout: 120_000,
    maxBuffer: 32 * 1024 * 1024,
  });
  if (r.status !== 0 && !r.stdout) throw new Error(`El navegador falló: ${r.stderr}`);
  const salida = JSON.parse(r.stdout) as { ok?: T; error?: string };
  if (salida.error !== undefined) throw new Error(`Navegador: ${salida.error}`);
  return salida.ok as T;
}
