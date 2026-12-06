import type { Fixture } from '../lib/fixture';
import { fixtureBase } from '../lib/fixture';
import type { Operacion, Viewport } from '../lib/navegador';
import { VIEWPORT_POR_DEFECTO } from '../lib/navegador';
import type { Sitio } from '../lib/site';
import type { Intercambio, PaginaDeResultado, RespuestaWorker } from '../lib/worker';

export interface World {
  // Sitio público y admin
  fixture: Fixture;
  sitio?: Sitio;
  doc?: Document;
  viewport: Viewport;
  ops: Operacion[];
  /** Autores de la reseña del contenido de prueba, para ubicar tarjetas. */
  ultimaDuda?: string;
  ultimoEncuentro?: string;
  // Despliegue
  salidaBuild?: { ok: boolean; salida: string; codigo: number };
  trabajo?: string;
  // Configuración leída de archivos
  config?: any;
  workflow?: any;
  css?: string[];
  workerFuente?: string;
  // Worker de OAuth
  origenWorker: string;
  envWorker: Record<string, string>;
  cookie?: string;
  github: Intercambio;
  respuestas: RespuestaWorker[];
  pagina?: PaginaDeResultado;
  // Sincronización
  commit?: string;
}

export function createWorld(): World {
  return {
    fixture: fixtureBase(),
    viewport: { ...VIEWPORT_POR_DEFECTO },
    ops: [],
    origenWorker: '',
    envWorker: {},
    github: null,
    respuestas: [],
  };
}

export interface StepDefinition {
  pattern: RegExp;
  run: (world: World, ...values: string[]) => void;
}

/** Handler con captura de placeholders: `<nombre>` (resuelto por el runtime) o un valor literal. */
export const CAP = '(\\S+)';
export const PH = '(<[A-Za-z0-9_]+>)';

export function paso(pattern: RegExp, run: StepDefinition['run']): StepDefinition {
  return { pattern, run };
}

export function exigir(condicion: unknown, mensaje: string): asserts condicion {
  if (!condicion) throw new Error(mensaje);
}

export function igual<T>(actual: T, esperado: T, que: string): void {
  if (actual !== esperado) throw new Error(`${que}: se esperaba ${JSON.stringify(esperado)} y es ${JSON.stringify(actual)}`);
}
