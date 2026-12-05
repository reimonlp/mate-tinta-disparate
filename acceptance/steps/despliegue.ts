// R-DEP-01 a R-DEP-05: configuración de Astro, workflow, Pages y build.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { fixtureBase } from '../lib/fixture';
import { REPO, leerRepo, repoPath } from '../lib/repo';
import { armarProyecto, correr, dirDeTrabajo } from '../lib/site';
import { exigir, igual, PH, paso, type StepDefinition } from './world';
import { exigirSitio } from './sitio';

/** Describe un valor de configuración con las palabras del Gherkin. */
export function describir(valor: unknown): string {
  if (valor === undefined) return 'ausente';
  if (valor === null) return 'presente';
  if (Array.isArray(valor)) return valor.join(',');
  if (typeof valor === 'object') return Object.keys(valor).join(',');
  return String(valor);
}

export function buscar(objeto: unknown, ruta: string): unknown {
  let actual: any = objeto;
  for (const clave of ruta.split('.')) {
    if (actual === null || typeof actual !== 'object') return undefined;
    actual = actual[clave];
  }
  return actual;
}

function configDeAstro(): Record<string, unknown> {
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', "import c from './astro.config.mjs'; console.log(JSON.stringify(c));"], { cwd: REPO, encoding: 'utf8' });
  exigir(r.status === 0, `No se pudo leer astro.config.mjs: ${r.stderr}`);
  return JSON.parse(r.stdout);
}

/** Valores internos de src/href (HTML) y url() (CSS) de un dist/. */
export function referenciasDe(dist: string): { origen: string; valor: string }[] {
  const salida: { origen: string; valor: string }[] = [];
  const recorrer = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const completa = join(dir, e.name);
      if (e.isDirectory()) recorrer(completa);
      else if (e.name.endsWith('.html')) {
        const html = readFileSync(completa, 'utf8');
        for (const m of html.matchAll(/\b(?:src|href)\s*=\s*(["'])(.*?)\1/gi)) salida.push({ origen: e.name, valor: m[2] });
        for (const m of html.matchAll(/url\(\s*(["']?)([^)'"]+)\1\s*\)/gi)) salida.push({ origen: e.name, valor: m[2] });
      } else if (e.name.endsWith('.css')) {
        for (const m of readFileSync(completa, 'utf8').matchAll(/url\(\s*(["']?)([^)'"]+)\1\s*\)/gi)) salida.push({ origen: e.name, valor: m[2] });
      }
    }
  };
  recorrer(dist);
  return salida;
}

const esExterna = (v: string): boolean => /^(https?:)?\/\//i.test(v) || /^(data|mailto|tel|javascript):/i.test(v) || v.startsWith('#') || v === '';

/** Evidencia del estado de GitHub Pages en docs/github-pages.md (la verificación real es QA-14). */
const EVIDENCIA_PAGES: Record<string, (valor: string, docs: string) => boolean> = {
  build_type: (v, d) => d.includes(`build_type=${v}`),
  cname: (v, d) => d.includes(`cname=${v}`),
  https_enforced: (v, d) => d.includes(`https_enforced=${v}`),
  'modo de DNS': (v, d) => v === 'solo DNS' && /\*\*DNS only\*\*/.test(d),
};

export const despliegueSteps: StepDefinition[] = [
  // Despliegue 1
  paso(/^la configuración de Astro$/, (w) => {
    w.config = configDeAstro();
  }),
  paso(new RegExp(`^la opción ${PH} es ${PH}$`), (w, opcion, valor) => {
    igual(describir(w.config?.[opcion]), valor, `Opción ${opcion} de Astro`);
  }),

  // Despliegue 2
  paso(/^toda URL interna de asset del HTML parte de la raíz$/, (w) => {
    exigirSitio(w);
    const internas = referenciasDe(w.sitio.dist).filter((r) => !esExterna(r.valor));
    exigir(internas.length > 0, 'El HTML no referencia ningún asset interno');
    const malas = internas.filter((r) => !r.valor.startsWith('/') || r.valor.startsWith('//'));
    exigir(malas.length === 0, `URLs internas que no parten de la raíz: ${JSON.stringify(malas)}`);
  }),

  // Despliegue 3
  paso(/^el workflow de despliegue$/, (w) => {
    w.workflow = parse(leerRepo('.github/workflows/deploy.yml'));
  }),
  paso(new RegExp(`^la clave ${PH} del workflow es ${PH}$`), (w, clave, valor) => {
    igual(describir(buscar(w.workflow, clave)), valor, `Clave ${clave} del workflow`);
  }),

  // Despliegue 4 (el estado real de GitHub se verifica en QA-14; acá, lo documentado)
  paso(/^la configuración de GitHub Pages del repositorio$/, () => {
    exigir(existsSync(repoPath('docs', 'github-pages.md')), 'Falta docs/github-pages.md');
  }),
  paso(new RegExp(`^el campo ${PH} es ${PH}$`), (_w, campo, valor) => {
    const evidencia = EVIDENCIA_PAGES[campo];
    exigir(evidencia, `Campo de GitHub Pages desconocido: ${campo}`);
    exigir(evidencia(valor, leerRepo('docs/github-pages.md')), `docs/github-pages.md no documenta ${campo} = ${valor}`);
  }),

  // Despliegue 5
  paso(/^el repositorio con sus dependencias instaladas$/, (w) => {
    w.trabajo = dirDeTrabajo();
    armarProyecto(w.trabajo, fixtureBase());
  }),
  paso(/^se ejecuta npm run build$/, (w) => {
    exigir(w.trabajo, 'Falta el repositorio');
    w.salidaBuild = correr(w.trabajo, 'npm', ['run', 'build']);
  }),
  paso(/^el comando termina con éxito$/, (w) => {
    exigir(w.salidaBuild, 'No se ejecutó ningún comando');
    exigir(w.salidaBuild.ok, `El comando falló (${w.salidaBuild.codigo}):\n${w.salidaBuild.salida.slice(-1500)}`);
  }),
  paso(/^astro build termina antes de que check:build empiece$/, (w) => {
    exigir(w.salidaBuild, 'No se ejecutó ningún comando');
    const salida = w.salidaBuild.salida;
    const fin = salida.search(/\[build\] Complete!/);
    const check = salida.search(/check:build:/);
    exigir(fin >= 0, 'La salida no muestra que astro build terminó');
    exigir(check >= 0, 'La salida no muestra check:build');
    exigir(fin < check, 'check:build empezó antes de que astro build terminara');
  }),
  paso(new RegExp(`^la salida coincide con ${PH}$`), (w, patron) => {
    exigir(w.salidaBuild, 'No se ejecutó ningún comando');
    exigir(new RegExp(patron).test(w.salidaBuild.salida), `La salida no coincide con /${patron}/:\n${w.salidaBuild.salida.slice(-800)}`);
  }),

  // Despliegue 6
  paso(new RegExp(`^el ${PH} referencia el asset ${PH} que no existe en dist$`), (w, origen, ruta) => {
    exigirSitio(w);
    const trabajo = dirDeTrabajo();
    for (const carpeta of ['scripts']) cpSync(join(w.sitio.dir, carpeta), join(trabajo, carpeta), { recursive: true });
    cpSync(join(w.sitio.dir, 'astro.config.mjs'), join(trabajo, 'astro.config.mjs'));
    cpSync(join(w.sitio.dir, 'package.json'), join(trabajo, 'package.json'));
    cpSync(w.sitio.dist, join(trabajo, 'dist'), { recursive: true });
    symlinkSync(repoPath('node_modules'), join(trabajo, 'node_modules'));
    if (origen === 'atributo src del HTML') {
      const ruta0 = join(trabajo, 'dist', 'index.html');
      writeFileSync(ruta0, readFileSync(ruta0, 'utf8').replace('</body>', `<img src="${ruta}"></body>`));
    } else if (origen === 'atributo href del HTML') {
      const ruta0 = join(trabajo, 'dist', 'index.html');
      writeFileSync(ruta0, readFileSync(ruta0, 'utf8').replace('</head>', `<link rel="stylesheet" href="${ruta}"></head>`));
    } else {
      exigir(origen === 'url() del CSS', `Origen de la referencia desconocido: ${origen}`);
      mkdirSync(join(trabajo, 'dist', '_astro'), { recursive: true });
      writeFileSync(join(trabajo, 'dist', '_astro', 'acceptance-faltante.css'), `@font-face { font-family: Falta; src: url(${ruta}); }\n`);
    }
    w.trabajo = trabajo;
  }),
  paso(/^se ejecuta check:build$/, (w) => {
    exigir(w.trabajo, 'Falta el sitio con el asset faltante');
    w.salidaBuild = correr(w.trabajo, 'npm', ['run', 'check:build']);
  }),
  paso(/^el comando falla$/, (w) => {
    exigir(w.salidaBuild, 'No se ejecutó ningún comando');
    exigir(!w.salidaBuild.ok, `El comando debía fallar y terminó con éxito:\n${w.salidaBuild.salida.slice(-800)}`);
  }),
  paso(new RegExp(`^la salida nombra ${PH}$`), (w, ruta) => {
    exigir(w.salidaBuild, 'No se ejecutó ningún comando');
    exigir(w.salidaBuild.salida.includes(ruta), `La salida no nombra ${ruta}:\n${w.salidaBuild.salida.slice(-800)}`);
  }),

  // Despliegue 7 y 8
  paso(new RegExp(`^la colección encuentros ${PH}$`), (w, estado) => {
    if (estado === 'sin carpeta') w.fixture.encuentros = null;
    else if (estado === 'con la carpeta sin entradas') w.fixture.encuentros = [];
    else throw new Error(`Estado de la colección encuentros desconocido: ${estado}`);
  }),
  paso(/^el build termina con éxito$/, (w) => {
    exigir(w.sitio, 'Falta construir el sitio');
    exigir(w.sitio.ok, `El build falló:\n${w.sitio.log.slice(-1500)}`);
  }),
  paso(/^Astro emite un aviso glob-loader por la carpeta inexistente$/, (w) => {
    exigir(w.sitio, 'Falta construir el sitio');
    exigir(/\[glob-loader\][^\n]*(does not exist|no existe)/i.test(w.sitio.log), `El build no emitió el aviso glob-loader:\n${w.sitio.log.slice(-1500)}`);
  }),
];

