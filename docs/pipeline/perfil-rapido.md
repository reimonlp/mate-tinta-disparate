# Perfil rápido del pipeline

`bdd-pipeline.config.json` es la fuente única de esta configuración:

- Todos los roles usan `opencode/hy4-flash-free` (el modelo de esta sesión).
- `agents.variant: "high"`: el orquestador pasa `target.options.variant: high`
  al delegar cada rol. Es la opción que expone este modelo.
- `agents.fastMode: false`: `fastMode` solo existe en Claude Opus/Fable. Si
  vuelven a estar disponibles, se activa con `target.options.fastMode: true`
  y se cambia `fastMode` a `true` acá.

`bdd-pipeline` no tiene un flag `--fast`: `next --opus` escala el modelo, no
acelera. Criterio: antes de lanzar cada rol, verificar que la delegación usa
estas opciones.
