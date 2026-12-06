// Admin (Decap CMS): página /admin/, configuración y su coherencia con el esquema y el Worker.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { abrirHtml } from '../lib/dom';
import { leerRepo } from '../lib/repo';
import { exigir, igual, PH, paso, type StepDefinition } from './world';
import { exigirSitio } from './sitio';
import { buscar, describir } from './despliegue';

interface CampoCms {
  name: string;
  widget: string;
  value_type?: string;
  default?: unknown;
}

const coleccionesCms = (config: any): any[] => config.collections ?? [];

/** Describe un campo del CMS con las palabras del Gherkin. */
function describirCampo(campo: CampoCms): string {
  if (campo.widget === 'number') {
    const entero = campo.value_type === 'int' ? 'número entero' : 'número';
    return campo.default === undefined ? `${campo.name}:${entero}` : `${campo.name}:${entero} con valor ${campo.default} por defecto`;
  }
  return `${campo.name}:${campo.widget}`;
}

/** Campos del frontmatter de cada colección según src/content.config.ts: { nombre → { campo → tipo zod } }. */
function esquemaDeContenido(): Record<string, Record<string, string>> {
  const fuente = leerRepo('src/content.config.ts');
  const salida: Record<string, Record<string, string>> = {};
  for (const bloque of fuente.split(/defineCollection\(/).slice(1)) {
    const carpeta = /base:\s*["']\.\/src\/content\/([^"']+)["']/.exec(bloque)?.[1];
    const objeto = /z\.object\(\{([\s\S]*?)\}\)/.exec(bloque)?.[1];
    if (!carpeta || objeto === undefined) continue;
    const campos: Record<string, string> = {};
    for (const m of objeto.matchAll(/^\s*(\w+):\s*z\.(\w+)\(/gm)) campos[m[1]] = m[2];
    salida[carpeta] = campos;
  }
  return salida;
}

const WIDGET_DE_ZOD: Record<string, string> = { string: 'string', number: 'number' };

export const adminSteps: StepDefinition[] = [
  paso(/^se abre la página de administración$/, (w) => {
    exigirSitio(w);
    w.doc = abrirHtml(`${w.sitio.dist}/admin/index.html`);
  }),
  paso(/^la configuración del CMS$/, (w) => {
    w.config = parse(leerRepo('public/admin/config.yml'));
  }),
  paso(new RegExp(`^el campo ${PH} del CMS es ${PH}$`), (w, campo, valor) => {
    igual(describir(buscar(w.config, campo)), valor, `Campo ${campo} del CMS`);
  }),
  paso(new RegExp(`^la colección ${PH} se llama ${PH}, se identifica por ${PH} y es de carpeta con extensión md, formato frontmatter y creación habilitada$`), (w, nombre, etiqueta, identificador) => {
    const c = coleccionesCms(w.config).find((x) => x.name === nombre);
    exigir(c, `El CMS no tiene la colección ${nombre}`);
    igual(c.label, etiqueta, `Etiqueta de ${nombre}`);
    igual(c.identifier_field, identificador, `Identificador de ${nombre}`);
    igual(c.folder, `src/content/${nombre}`, `Carpeta de ${nombre}`);
    igual(c.extension, 'md', `Extensión de ${nombre}`);
    igual(c.format, 'frontmatter', `Formato de ${nombre}`);
    igual(c.create, true, `Creación de ${nombre}`);
  }),
  paso(new RegExp(`^la colección ${PH} tiene los campos ${PH}$`), (w, nombre, campos) => {
    const c = coleccionesCms(w.config).find((x) => x.name === nombre);
    exigir(c, `El CMS no tiene la colección ${nombre}`);
    igual((c.fields as CampoCms[]).map(describirCampo).join('; '), campos, `Campos de ${nombre}`);
  }),
  paso(new RegExp(`^los campos de la colección ${PH} coinciden uno a uno con su esquema en src/content.config.ts$`), (w, nombre) => {
    const c = coleccionesCms(w.config).find((x) => x.name === nombre);
    exigir(c, `El CMS no tiene la colección ${nombre}`);
    const esquema = esquemaDeContenido()[nombre];
    exigir(esquema, `src/content.config.ts no define la colección ${nombre}`);
    const delCms = Object.fromEntries((c.fields as CampoCms[]).filter((f) => f.name !== 'body').map((f) => [f.name, f.widget]));
    const delEsquema = Object.fromEntries(Object.entries(esquema).map(([k, t]) => [k, WIDGET_DE_ZOD[t] ?? t]));
    igual(JSON.stringify(Object.entries(delCms).sort()), JSON.stringify(Object.entries(delEsquema).sort()), `Campos de ${nombre} frente al esquema`);
  }),
  paso(new RegExp(`^body no es un campo del frontmatter de la colección ${PH}$`), (w, nombre) => {
    const c = coleccionesCms(w.config).find((x) => x.name === nombre);
    exigir(c, `El CMS no tiene la colección ${nombre}`);
    // Si la colección tiene `body`, es el cuerpo Markdown del archivo y no un campo del esquema.
    const cuerpo = (c.fields as CampoCms[]).find((f) => f.name === 'body');
    exigir(cuerpo === undefined || cuerpo.widget === 'markdown', `El campo body de ${nombre} no es el cuerpo Markdown`);
    exigir(!('body' in (esquemaDeContenido()[nombre] ?? {})), `body no debe estar en el esquema de ${nombre}`);
  }),
  paso(/^el código fuente del Worker$/, (w) => {
    w.workerFuente = readFileSync(new URL('../../oauth-worker/src/index.js', import.meta.url), 'utf8');
  }),
  paso(new RegExp(`^el campo ${PH} del CMS es igual a la constante EXPECTED_SITE_ID del Worker$`), (w, campo) => {
    const constante = /const EXPECTED_SITE_ID = ['"]([^'"]+)['"]/.exec(w.workerFuente ?? '')?.[1];
    exigir(constante, 'El Worker no define EXPECTED_SITE_ID');
    igual(describir(buscar(w.config, campo)), constante, `Campo ${campo} frente a EXPECTED_SITE_ID`);
  }),
];
