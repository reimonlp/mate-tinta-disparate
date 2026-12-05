import { adminSteps } from './admin';
import { coleccionesSteps } from './colecciones';
import { contenidoSteps } from './contenido';
import { despliegueSteps } from './despliegue';
import { disenoSteps } from './diseno';
import { documentoSteps } from './documento';
import { navegadorSteps } from './navegador';
import { oauthSteps } from './oauth';
import { sincronizacionSteps } from './sincronizacion';
import { sitioSteps } from './sitio';
import type { StepDefinition } from './world';

export { createWorld, type StepDefinition, type World } from './world';

export const steps: StepDefinition[] = [
  ...sitioSteps,
  ...despliegueSteps,
  ...documentoSteps,
  ...contenidoSteps,
  ...coleccionesSteps,
  ...navegadorSteps,
  ...adminSteps,
  ...oauthSteps,
  ...disenoSteps,
  ...sincronizacionSteps,
];
