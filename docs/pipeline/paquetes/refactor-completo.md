# Package: refactor-completo

Refactor completo del sitio usando el pipeline BDD, con el sitio ya publicado en GitHub Pages bajo disparate.com.ar y el admin migrado a Decap CMS con OAuth propio.

## Specs

## Decisions

D1 (2026-12-05, analyst): El refactor preserva el despliegue y la identidad externa: GitHub Pages, dominio `disparate.com.ar` con HTTPS, admin Decap CMS y su proxy OAuth en `oauth-worker/`. Porqué: son el estado actual declarado en el pedido; un refactor no altera la superficie externa y cambiarla sería un cambio de producto, no un refactor.

D2 (2026-12-05, analyst): El sitio público Astro queda siempre dentro del alcance. Porqué: «el sitio» del pedido refiere al sitio público; excluirlo dejaría el refactor sin objeto. La inclusión del admin y del worker queda pendiente de decisión del usuario (ver `tmp/reporte-analyst.txt`).

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:
