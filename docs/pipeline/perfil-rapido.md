# Perfil rápido del pipeline

`bdd-pipeline.config.json` es la fuente única de esta configuración:

- `agents.fastMode: true`: el orquestador pasa `target.options.fastMode: true` al
  delegar cada rol. La opción solo existe en `claude-opus-5-5` y
  `claude-fable-5-2`; en otros modelos se ignora.
- `agents.roles.<rol>.effort: "low"` para los diez roles.
- Modelos: Opus 5.5 en `analyst`, `spec-writer`, `gherkin-writer`, `core`, `ui` y
  `qa`; Fable 5.2 en `acceptance`, `cleaner`, `architect` y `hardener`.

`bdd-pipeline` no tiene un flag `--fast`: `next --opus` escala el modelo, no
acelera. Criterio: antes de lanzar cada rol, verificar que la delegación usa
estas opciones.
