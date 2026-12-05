# Package: refactor-completo

Refactor completo del sitio usando el pipeline BDD, con el sitio ya publicado en GitHub Pages bajo disparate.com.ar y el admin migrado a Decap CMS con OAuth propio.

## Specs

## Decisions

D1 (2026-12-05, analyst): El refactor preserva el despliegue y la identidad externa: GitHub Pages, dominio `disparate.com.ar` con HTTPS, admin Decap CMS y su proxy OAuth en `oauth-worker/`. Porqué: son el estado actual declarado en el pedido; un refactor no altera la superficie externa y cambiarla sería un cambio de producto, no un refactor.

D2 (2026-12-05, analyst): El sitio público Astro queda siempre dentro del alcance. Porqué: «el sitio» del pedido refiere al sitio público; excluirlo dejaría el refactor sin objeto. La inclusión del admin y del worker queda pendiente de decisión del usuario (ver `tmp/reporte-analyst.txt`).

D3 (2026-12-05, usuario): Opción A — capturar el comportamiento actual observable del sitio como spec; el refactor preserva lo que hoy hace. Consecuencia aceptada: las reglas salen de la realidad actual y requieren un relevamiento previo.

D4 (2026-12-05, usuario): Opción C — entran el sitio público Astro, el admin Decap CMS y el proxy OAuth (`oauth-worker/`). Consecuencia aceptada: máxima superficie; el flujo OAuth se especifica como comportamiento a preservar.

D5 (2026-12-05, usuario): Se permite rediseño visual con la paleta de colores actual como restricción dura; el objetivo es mejorar la composición, la tipografía, el espaciado y la jerarquía sin abandonar esa paleta. Consecuencia aceptada: las mejoras se enumeran y especifican como reglas nuevas antes de los escenarios.

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:
