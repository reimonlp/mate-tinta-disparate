// Verificaciones que dependen del trabajo del rol ui (rediseño, R-VIS-01 a R-VIS-08).
//
// El pipeline corre core → acceptance → ui. Mientras ui no haya hecho su commit
// de la feature, estas verificaciones se corren igual pero un fallo no corta el
// gate: se informa por consola (`PENDIENTE-UI`). En cuanto un commit `By ui.`
// entra entre la base de la feature y HEAD, o con ACCEPTANCE_ESTRICTO=1, las
// mismas verificaciones fallan como cualquier otra.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { repoPath } from './repo';
import type { StepDefinition } from '../steps/world';

export function uiPendiente(): boolean {
  if (process.env.ACCEPTANCE_ESTRICTO === '1') return false;
  const archivoBase = repoPath('tmp', 'base-de-feature');
  if (!existsSync(archivoBase)) return false;
  // El archivo guarda el paquete de la feature y el commit base.
  const base = /^[0-9a-f]{40}$/m.exec(readFileSync(archivoBase, 'utf8'))?.[0];
  if (!base) return false;
  try {
    const mensajes = execFileSync('git', ['log', '--format=%B', `${base}..HEAD`], { cwd: repoPath(), encoding: 'utf8' });
    return !/^By ui\.$/m.test(mensajes);
  } catch {
    return false;
  }
}

/** Marca un paso como pendiente de ui: su fallo solo se informa mientras ui no haya trabajado. */
export function pendienteDeUi(definicion: StepDefinition): StepDefinition {
  return {
    pattern: definicion.pattern,
    run(world, ...valores) {
      try {
        definicion.run(world, ...valores);
      } catch (error) {
        if (!uiPendiente()) throw error;
        const mensaje = error instanceof Error ? error.message : String(error);
        const aviso = `PENDIENTE-UI ${definicion.pattern.source}\n  ${mensaje.replace(/\n/g, '\n  ')}\n`;
        console.warn(aviso);
        // Vitest no muestra la consola de los tests que pasan: queda también en un archivo.
        mkdirSync(repoPath('tmp'), { recursive: true });
        appendFileSync(repoPath('tmp', 'pendiente-de-ui.log'), aviso);
      }
    },
  };
}
