import { defineConfig } from 'astro/config';

// GitHub Pages solo sirve archivos estáticos: no hay adapter Node.
// El dominio propio se sirve desde la raíz, sin `base`.
export default defineConfig({
  site: 'https://disparate.com.ar',
  output: 'static',
});
