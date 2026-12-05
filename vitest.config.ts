import { defineConfig } from 'vitest/config';

// Dos proyectos: `unit` (lógica del core, bajo jsdom) y `acceptance` (los .feature
// generados en acceptance/generated, que construyen el sitio, lo abren en un
// navegador real y llaman al Worker). Los entrypoints generados no se versionan:
// `npm test` los regenera con `bdd-pipeline generate`.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['src/**/*.test.ts'],
        },
      },
      {
        test: {
          name: 'acceptance',
          environment: 'node',
          include: ['acceptance/generated/**/*.test.ts'],
          // Cada ejemplo puede construir el sitio o lanzar un navegador.
          testTimeout: 180_000,
          hookTimeout: 180_000,
        },
      },
    ],
  },
});
