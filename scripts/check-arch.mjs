// Verifica la arquitectura de src/: dirección de dependencias, imports prohibidos en core/ y ciclos.
//
// Estructura deseada (capa -> capas de src/ que puede importar):
//   core      -> core                       (sin IO: ni node:*, ni astro, ni paquetes)
//   adapters  -> core, adapters             (IO: node:*, fs, red)
//   components, layouts, pages -> core, adapters, components, layouts, styles
// Los tests (*.test.ts, *.props.ts) pertenecen a la capa del módulo que prueban y
// además pueden importar vitest, fast-check y módulos del mismo directorio.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(RAIZ, 'src');

/** Capas permitidas por capa. Es la lista de dependencias del diseño: cambiarla cambia la arquitectura. */
export const PERMITIDAS = {
  core: ['core'],
  adapters: ['core', 'adapters'],
  components: ['core', 'adapters', 'components', 'layouts', 'styles'],
  layouts: ['core', 'adapters', 'components', 'layouts', 'styles'],
  pages: ['core', 'adapters', 'components', 'layouts', 'styles'],
  styles: ['styles'],
  content: ['content'],
  raiz: [], // archivos sueltos de src/, como content.config.ts: configuración de Astro, sin dependencias internas
};

/** Paquetes que cada capa puede importar además de las capas de src/. */
const PAQUETES = {
  core: [],
  adapters: ['node:'],
  components: ['astro'],
  layouts: ['astro'],
  pages: ['astro', 'astro:'],
  styles: [],
  content: [],
  raiz: ['astro', 'astro:'],
};
const PAQUETES_DE_TEST = ['vitest', 'fast-check'];

const EXT = /\.(ts|mts|js|mjs|astro)$/;
const ES_TEST = /\.(test|props)\.ts$/;

function archivos(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const ruta = path.join(dir, e.name);
    return e.isDirectory() ? archivos(ruta) : EXT.test(e.name) ? [ruta] : [];
  });
}

/** Especificadores de import estáticos y dinámicos, incluidos los de bloques de .astro. */
export function importsDe(codigo) {
  const sinComentarios = codigo.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const encontrados = [];
  const patrones = [
    /\b(?:import|export)\b[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/g,
    /\bimport\s*['"]([^'"]+)['"]/g,
    /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g,
    /\brequire\(\s*['"]([^'"]+)['"]\s*\)/g,
  ];
  for (const re of patrones) for (const m of sinComentarios.matchAll(re)) encontrados.push(m[1]);
  return encontrados;
}

function capaDe(ruta) {
  const partes = path.relative(SRC, ruta).split(path.sep);
  return partes.length === 1 ? 'raiz' : partes[0];
}

function resolver(desde, especificador) {
  const base = path.resolve(path.dirname(desde), especificador);
  const candidatos = [base, ...['.ts', '.mjs', '.js', '.astro'].map((e) => base + e)];
  return candidatos.find((c) => fs.existsSync(c) && fs.statSync(c).isFile()) ?? null;
}

export function revisar() {
  const errores = [];
  const grafo = new Map();

  for (const archivo of archivos(SRC)) {
    const rel = path.relative(RAIZ, archivo);
    const capa = capaDe(archivo);
    const permitidas = PERMITIDAS[capa];
    if (!permitidas) {
      errores.push(`${rel}: capa desconocida '${capa}' (declarala en PERMITIDAS)`);
      continue;
    }
    const paquetes = [...PAQUETES[capa], ...(ES_TEST.test(archivo) ? PAQUETES_DE_TEST : [])];
    const destinos = [];

    for (const esp of importsDe(fs.readFileSync(archivo, 'utf8'))) {
      if (esp.startsWith('.')) {
        const destino = resolver(archivo, esp);
        if (!destino) {
          errores.push(`${rel}: import '${esp}' no resuelve a un archivo`);
          continue;
        }
        if (!destino.startsWith(SRC + path.sep)) {
          errores.push(`${rel}: import '${esp}' sale de src/`);
          continue;
        }
        const capaDestino = capaDe(destino);
        if (!permitidas.includes(capaDestino)) {
          errores.push(`${rel}: la capa '${capa}' no puede depender de '${capaDestino}' (import '${esp}')`);
        }
        destinos.push(destino);
      } else if (!paquetes.some((p) => (p.endsWith(':') ? esp.startsWith(p) : esp === p || esp.startsWith(p + '/')))) {
        errores.push(`${rel}: la capa '${capa}' no puede importar '${esp}'`);
      }
    }
    grafo.set(archivo, destinos);
  }

  // Ciclos: DFS con colores.
  const estado = new Map();
  const pila = [];
  const visitar = (nodo) => {
    estado.set(nodo, 1);
    pila.push(nodo);
    for (const d of grafo.get(nodo) ?? []) {
      if (estado.get(d) === 1) {
        const ciclo = [...pila.slice(pila.indexOf(d)), d].map((n) => path.relative(RAIZ, n));
        errores.push(`ciclo de imports: ${ciclo.join(' -> ')}`);
      } else if (!estado.has(d)) visitar(d);
    }
    pila.pop();
    estado.set(nodo, 2);
  };
  for (const nodo of grafo.keys()) if (!estado.has(nodo)) visitar(nodo);

  return { errores, modulos: grafo.size };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { errores, modulos } = revisar();
  if (errores.length > 0) {
    console.error(`check:arch: ${errores.length} violación(es)\n` + errores.map((e) => `  - ${e}`).join('\n'));
    process.exit(1);
  }
  console.log(`check:arch: OK (${modulos} módulos).`);
}
