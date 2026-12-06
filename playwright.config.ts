import { defineConfig } from 'playwright/test';

// El sitio público es estático: se sirve con `npm run dev`. Los escenarios que
// necesitan otro contenido levantan su propio `npm run preview` (ver
// e2e/support/servidor.ts). Todo lo externo se bloquea o se simula en la página.
export default defineConfig({
  testDir: './e2e',
  timeout: 180_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['line']],
  use: {
    baseURL: 'http://127.0.0.1:4399',
    viewport: { width: 1280, height: 720 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4399 --strictPort',
    url: 'http://127.0.0.1:4399/',
    reuseExistingServer: true,
    timeout: 120_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
