# Mate, Tinta y Disparate

Sitio estático construido con Astro y publicado con GitHub Pages en
https://reimonlp.github.io/mate-tinta-disparate/.

## Desarrollo

Requiere Node 22.12 o superior.

```sh
npm install
npm run dev
npm run build
```

## Contenido y administración

El contenido vive en `src/content/` y las fotos en `public/photos/`. El panel
en `/admin/` usa Decap CMS: cada cambio se guarda como un commit en `main`.

La autenticación OAuth del panel se configura siguiendo
[`oauth-worker/README.md`](oauth-worker/README.md).

## Publicación

Cada push a `main` ejecuta `.github/workflows/deploy.yml`, que compila el sitio
con `withastro/action` y lo publica con `actions/deploy-pages`. En la
configuración del repo, Pages debe tener como fuente **GitHub Actions**.
