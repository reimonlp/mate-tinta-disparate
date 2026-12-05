import { defineConfig } from 'astro/config';

// GitHub Pages solo sirve archivos estáticos: no hay adapter Node.
export default defineConfig({
  site: 'https://reimonlp.github.io',
  base: '/mate-tinta-disparate',
  output: 'static',
});
