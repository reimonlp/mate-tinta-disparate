import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

/** Raíz del repositorio (donde está vitest.config.ts). */
export const REPO = fileURLToPath(new URL('../../', import.meta.url)).replace(/\/$/, '');

export const repoPath = (...partes: string[]): string => join(REPO, ...partes);

export const leerRepo = (relativa: string): string => readFileSync(repoPath(relativa), 'utf8');

/** Pausa síncrona (los handlers del runtime son síncronos). */
export function dormir(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** Archivos versionados del repositorio (git ls-files). */
export function archivosVersionados(): string[] {
  return execFileSync('git', ['ls-files', '-z'], { cwd: REPO, encoding: 'utf8' })
    .split('\0')
    .filter(Boolean);
}
