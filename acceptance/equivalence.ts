// Filtro de mutaciones equivalentes del proyecto (mutator-spec.md, "Equivalent
// Mutation Filters"). Determinista. El oráculo (oracle.ts) clasifica con las
// reglas del spec, nunca con el core ni con el HTML construido.
//
// Criterio: una mutación de una celda es equivalente cuando el escenario solo
// verifica de qué lado de la regla cae el valor (qué archivos entran en la
// galería) y el valor mutado cae del mismo lado que el original según el oráculo.
import type { Example, Feature, Scenario } from './ir';
import { esFotoDeGaleria, galeriaEsperada } from './oracle';

/** Pasos Then que solo observan la clasificación de la galería (R-PUB-09). */
const THEN_DE_CLASIFICACION = [
  /^la galería lista exactamente <[A-Za-z0-9_]+> en ese orden$/,
  // R-PUB-09: toda foto de la galería es lazy y su texto alternativo repite su nombre; el Given usa el mismo valor.
  /^la foto <[A-Za-z0-9_]+> tiene carga diferida y el texto alternativo Registro fotográfico - <[A-Za-z0-9_]+>$/,
];

const esThen = (keyword: string, anterior: boolean) => keyword === 'Then' || (keyword === 'And' && anterior);

function soloVerificaClasificacion(feature: Feature, scenario: Scenario): boolean {
  const todos = [...(feature.background ?? []), ...scenario.steps];
  let enThen = false;
  const verificaciones = todos.filter((step) => {
    enThen = esThen(step.keyword, enThen);
    return enThen;
  });
  return verificaciones.length > 0 && verificaciones.every((s) => THEN_DE_CLASIFICACION.some((p) => p.test(s.text)));
}

const archivos = (valor: string): string[] => valor.split(',').map((a) => a.trim());

export function isEquivalent(feature: Feature, candidata: { scenario: number; example: number; key: string; mutated: string }): boolean {
  const scenario = feature.scenarios[candidata.scenario];
  if (!scenario || !soloVerificaClasificacion(feature, scenario)) return false;
  const ejemplo: Example | undefined = scenario.examples[candidata.example];
  if (!ejemplo) return false;
  if (candidata.key === 'archivos') {
    // La galería lista lo mismo si el valor mutado deja la misma lista de fotos.
    return JSON.stringify(galeriaEsperada(archivos(ejemplo.archivos))) === JSON.stringify(galeriaEsperada(archivos(candidata.mutated)));
  }
  if (candidata.key === 'archivo') {
    // Un archivo que sigue siendo foto de la galería cumple la regla igual que el original.
    return esFotoDeGaleria(ejemplo.archivo) && esFotoDeGaleria(candidata.mutated);
  }
  return false;
}
