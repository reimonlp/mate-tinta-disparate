# Package: refactor-completo

Refactor completo del sitio usando el pipeline BDD, con el sitio ya publicado en GitHub Pages bajo disparate.com.ar y el admin migrado a Decap CMS con OAuth propio.

## Log

- L1 (2026-12-05): «usando mi bdd-pipeline quiero q hagamos un refactory completo del sitio, pero primero comiteemos todo y hagamos push y deploy»
- L2 (2026-12-05): «te aclaro q me gusta mucho la paleta de colores actual y el sitio en general, espero q puedas sorprenderme con algo mejor»

## Specs

## Decisions

D1 (2026-12-05, analyst): El refactor preserva el despliegue y la identidad externa — GitHub Pages, dominio `disparate.com.ar` con HTTPS, admin Decap CMS y su proxy OAuth en `oauth-worker/` — y el comportamiento funcional observable de esos componentes (D3). La presentación visual NO queda congelada: puede rediseñarse según D5, con la paleta actual como restricción dura. Porqué: son el estado actual declarado en el pedido; cambiar el despliegue, el dominio o la existencia y función del admin y del OAuth sería un cambio de producto, mientras que D5 autoriza explícitamente el cambio visual.

D2 (2026-12-05, analyst): Alcance total del refactor: sitio público Astro, admin Decap CMS y proxy OAuth (`oauth-worker/`), según D4. El sitio público queda siempre incluido porque «el sitio» del pedido refiere a él; la inclusión del admin y del worker ya fue resuelta por el usuario en D4, por lo que no queda decisión pendiente. Porqué: D4 fija la superficie máxima y D3 exige capturar como baseline el comportamiento observable de los tres componentes.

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
