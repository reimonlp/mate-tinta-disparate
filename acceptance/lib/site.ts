// Construye el sitio real (astro build) a partir de contenido de prueba, en una
// copia aislada del proyecto: nunca toca src/content ni public/photos del
// repositorio. El resultado se cachea por hash de las fuentes y del contenido.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import {
  cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { join, relative } from 'node:path';
import type { Fixture } from './fixture';
import { REPO, repoPath } from './repo';

const SITIOS = repoPath('tmp', 'acceptance-sites');
const TRABAJO = repoPath('tmp', 'acceptance-work');

// 1x1 PNG: relleno para las fotos de prueba que no existen en public/photos.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

export interface Sitio {
  /** Raíz del proyecto construido. */
  dir: string;
  dist: string;
  ok: boolean;
  /** Salida combinada de astro build. */
  log: string;
}

function archivosDe(dir: string, filtro: (rel: string) => boolean = () => true): string[] {
  const salida: string[] = [];
  const recorrer = (actual: string) => {
    for (const e of readdirSync(actual, { withFileTypes: true })) {
      const completa = join(actual, e.name);
      const rel = relative(dir, completa);
      if (!filtro(rel)) continue;
      if (e.isDirectory()) recorrer(completa);
      else salida.push(rel);
    }
  };
  recorrer(dir);
  return salida.sort();
}

const esFuenteDelSitio = (rel: string): boolean =>
  !/^src\/content(\/|$)/.test(rel) && !/\.test\.ts$/.test(rel) && !/^public\/photos(\/|$)/.test(rel);

/** Archivos del repo que determinan el HTML construido (todo menos el contenido). */
function fuentes(): string[] {
  const lista = ['astro.config.mjs', 'package.json', 'tsconfig.json'].filter((f) => existsSync(repoPath(f)));
  for (const raiz of ['src', 'public', 'scripts']) {
    if (existsSync(repoPath(raiz))) {
      lista.push(...archivosDe(REPO, (rel) => (rel === raiz || rel.startsWith(`${raiz}/`)) && esFuenteDelSitio(rel))
        .filter((rel) => rel.startsWith(`${raiz}/`)));
    }
  }
  return lista.sort();
}

function hashDe(fixture: Fixture): string {
  const hash = createHash('sha256');
  for (const rel of fuentes()) {
    hash.update(rel);
    hash.update(readFileSync(repoPath(rel)));
  }
  hash.update(JSON.stringify(fixture));
  return hash.digest('hex').slice(0, 16);
}

const frontmatter = (campos: Record<string, string | number | undefined>): string =>
  `---\n${Object.entries(campos)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
    .join('\n')}\n---\n`;

const num = (n: number, ancho = 3): string => String(n).padStart(ancho, '0');

/** Arma el proyecto (sin construir) con el contenido de prueba. */
export function armarProyecto(dir: string, fixture: Fixture): void {
  mkdirSync(dir, { recursive: true });
  for (const rel of fuentes()) {
    mkdirSync(join(dir, rel, '..'), { recursive: true });
    cpSync(repoPath(rel), join(dir, rel));
  }

  // node_modules propio (con vínculos a cada paquete real) para que la caché de
  // Astro y Vite no se comparta entre construcciones simultáneas.
  const modulos = join(dir, 'node_modules');
  mkdirSync(modulos, { recursive: true });
  for (const entrada of readdirSync(repoPath('node_modules'))) {
    if (['.astro', '.vite', '.vite-temp', '.cache'].includes(entrada)) continue;
    symlinkSync(repoPath('node_modules', entrada), join(modulos, entrada));
  }

  const contenido = join(dir, 'src', 'content');
  mkdirSync(join(contenido, 'dudas'), { recursive: true });
  fixture.dudas.forEach((d, i) =>
    writeFileSync(join(contenido, 'dudas', `duda-${num(i)}.md`), `${frontmatter({ pregunta: d.pregunta, orden: d.orden })}${d.body}\n`));
  mkdirSync(join(contenido, 'comunidad'), { recursive: true });
  fixture.comunidad.forEach((r, i) =>
    writeFileSync(join(contenido, 'comunidad', `resena-${num(i)}.md`), `${frontmatter({ autor: r.autor })}${r.body}\n`));
  if (fixture.encuentros !== null) {
    mkdirSync(join(contenido, 'encuentros'), { recursive: true });
    fixture.encuentros.forEach((e, i) =>
      writeFileSync(join(contenido, 'encuentros', `sede-${num(i)}.md`), frontmatter({ ...e })));
  }

  mkdirSync(join(dir, 'public', 'photos'), { recursive: true });
  for (const foto of fixture.fotos) {
    const real = repoPath('public', 'photos', foto);
    if (existsSync(real)) cpSync(real, join(dir, 'public', 'photos', foto));
    else writeFileSync(join(dir, 'public', 'photos', foto), PNG);
  }
}

/** Ejecuta un comando en `cwd`; devuelve éxito y salida combinada. */
export function correr(cwd: string, comando: string, args: string[], timeout = 300_000): { ok: boolean; salida: string; codigo: number } {
  const r = spawnSync(comando, args, {
    cwd,
    encoding: 'utf8',
    timeout,
    env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0', ASTRO_TELEMETRY_DISABLED: '1', CI: '1' },
  });
  return { ok: r.status === 0, codigo: r.status ?? 1, salida: `${r.stdout ?? ''}${r.stderr ?? ''}` };
}

const astroBin = (): string => repoPath('node_modules', 'astro', 'bin', 'astro.mjs');

function limpiarViejos(raiz: string, horas = 6): void {
  if (!existsSync(raiz)) return;
  for (const e of readdirSync(raiz)) {
    const completa = join(raiz, e);
    try {
      if (Date.now() - statSync(completa).mtimeMs > horas * 3_600_000) rmSync(completa, { recursive: true, force: true });
    } catch {
      // otro proceso lo está usando o ya lo borró
    }
  }
}

/** Construye (o reutiliza) el sitio para ese contenido. */
export function construirSitio(fixture: Fixture): Sitio {
  mkdirSync(SITIOS, { recursive: true });
  const dir = join(SITIOS, hashDe(fixture));
  const dist = join(dir, 'dist');
  if (existsSync(join(dir, '.ok'))) {
    return { dir, dist, ok: true, log: readFileSync(join(dir, 'build.log'), 'utf8') };
  }

  limpiarViejos(SITIOS);
  const parcial = `${dir}.parcial-${process.pid}-${Date.now()}`;
  armarProyecto(parcial, fixture);
  const r = correr(parcial, process.execPath, [astroBin(), 'build']);
  if (!r.ok) {
    return { dir: parcial, dist: join(parcial, 'dist'), ok: false, log: r.salida };
  }
  writeFileSync(join(parcial, 'build.log'), r.salida);
  writeFileSync(join(parcial, '.ok'), '');
  try {
    renameSync(parcial, dir);
  } catch {
    // otro proceso terminó primero el mismo sitio
    rmSync(parcial, { recursive: true, force: true });
  }
  return { dir, dist, ok: true, log: r.salida };
}

let contador = 0;

/** Copia de trabajo desechable (para modificar dist o correr npm run build). */
export function dirDeTrabajo(): string {
  mkdirSync(TRABAJO, { recursive: true });
  limpiarViejos(TRABAJO, 2);
  contador += 1;
  const dir = join(TRABAJO, `${process.pid}-${Date.now()}-${contador}`);
  mkdirSync(dir, { recursive: true });
  return dir;
}
