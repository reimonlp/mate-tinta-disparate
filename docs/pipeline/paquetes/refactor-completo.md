# Package: refactor-completo

Refactor completo del sitio usando el pipeline BDD, con el sitio ya publicado en GitHub Pages bajo disparate.com.ar y el admin migrado a Decap CMS con OAuth propio.

## Log

- L1 (2026-12-05): «usando mi bdd-pipeline quiero q hagamos un refactory completo del sitio, pero primero comiteemos todo y hagamos push y deploy»
- L2 (2026-12-05): «te aclaro q me gusta mucho la paleta de colores actual y el sitio en general, espero q puedas sorprenderme con algo mejor»

## Specs

- **S1** (R-DEP-01, §5.1, D1): «El sitio se genera como archivos estáticos (`output: 'static'`, sin adapter) con `site` igual a `https://disparate.com.ar` y sin `base`; todas las URLs internas de assets cuelgan de la raíz `/`.»
- **S2** (R-DEP-02, §5.1, D1): «El workflow `.github/workflows/deploy.yml` se dispara con `push` a `main` y con `workflow_dispatch`, tiene dos jobs (`build`, luego `deploy` con `needs: build`) y el entorno `github-pages`, usa el grupo de concurrencia `pages` con cancelación de ejecuciones en curso y los permisos `contents: read`, `pages: write`, `id-token: write`.»
- **S3** (R-DEP-03, §5.1, D1): «GitHub Pages se publica con `build_type: workflow`, el dominio personalizado es `disparate.com.ar` y HTTPS está forzado (`https_enforced: true`); el DNS permanece en modo solo DNS, según `docs/github-pages.md`.»
- **S4** (R-DEP-04, §5.1, D1): «`npm run build` ejecuta `astro build` y después `check:build`; el build falla si algún asset referenciado por el HTML generado no existe en `dist/`, y en el caso correcto imprime `check:build: OK (N HTML, M CSS; base='/').`»
- **S5** (R-DEP-05, §5.1, D3): «Un build con la colección `encuentros` vacía o sin carpeta termina con éxito: Astro emite un aviso `glob-loader` por la carpeta inexistente y la página se genera sin tarjetas de sede.»
- **S6** (R-PUB-01, §5.2, D3): «El documento declara `lang="es"`, el título `Mate, Tinta y Disparate — Encuentros de Lectura y Escritura`, la descripción `Taller de lectura y escritura intergeneracional en La Plata y Berisso. Un espacio para el disparate y la producción colectiva.`, el ícono `/favicon.png` y `viewport` con `width=device-width, initial-scale=1.0`.»
- **S7** (R-PUB-02, §5.2, D3): «La página tiene un único `h1` con el texto `Mate, Tinta y Disparate` (salto de línea entre `Mate, Tinta` e `y Disparate`) y el logo `/logo.jpeg` con el texto alternativo `Logo circular de Mate, Tinta y Disparate`.»
- **S8** (R-PUB-03, §5.2, D3): «Las secciones aparecen en este orden, con estos `id` y estas etiquetas: `coordinacion` con `01 · Coordinación`, `registros` con `02 · Registros`, `preguntas` con `03 · Dudas`, `encuentros` con `04 · Encuentros`, `comunidad` con `05 · Comunidad`; los `h2` son `Momentos de encuentro` (registros), `Preguntas frecuentes` (preguntas), `Dónde nos juntamos` (encuentros) y `Lo que dicen` (comunidad); coordinacion no tiene `h2`.»
- **S9** (R-PUB-04, §5.2, D3): «El `nav` con `aria-label="Menú principal"` contiene cinco enlaces, en este orden: `Coordinación` a `#coordinacion`, `Registros` a `#registros`, `Dudas` a `#preguntas`, `Encuentros` a `#encuentros`, `Comunidad` a `#comunidad`.»
- **S10** (R-PUB-05, §5.2, D3): «Cuando menos del 10 % del hero original es visible al desplazarse, el hero recibe la clase `compacto` y pasa a una barra fija en el borde superior con logo, título y navegación (desde 768 px) o con logo, título y botón de menú (menos de 768 px); al volver al tope la clase se quita y se muestra el hero completo.»
- **S11** (R-PUB-06, §5.2, D3): «En menos de 768 px el botón `Abrir menú de navegación` abre un panel lateral con los cinco enlaces y un velo sobre la página; elegir un enlace o tocar el velo cierra el panel.»
- **S12** (R-PUB-07, §5.2, D3): «Al desplazarse, el hash de la URL se reemplaza (`history.replaceState`, sin crear entradas de historial) por el `id` de la sección que cruza la franja central del viewport (margen -20 % arriba y abajo, umbral 0.2) y el enlace del menú de esa sección recibe la clase `active` y los demás la pierden.»
- **S13** (R-PUB-08, §5.2, D3): «La sección coordinacion conserva palabra por palabra la introducción `Hola, ¿cómo estás? Me presento y te cuento: soy Agustina`, los cinco párrafos de la biografía (con `Ágatha Gatillo` en negrita) y la cita final `Un espacio habitable. Para quedarse un rato. Y ver qué pasa con las palabras cuando se las deja un poco en libertad.`»
- **S14** (R-PUB-09, §5.2, D3): «La galería lista cada archivo `.jpg`, `.jpeg`, `.png`, `.webp` o `.gif` (sin distinguir mayúsculas) de `public/photos`, en orden descendente por nombre de archivo, con `loading="lazy"` y el texto alternativo `Registro fotográfico - <nombre de archivo>`; si no hay ninguna foto muestra cuatro imágenes de respaldo de Unsplash con su texto alternativo propio.»
- **S15** (R-PUB-10, §5.2, D3): «Al tocar una foto se abre un visor modal (`role="dialog"`, `aria-modal="true"`, `aria-label="Visualizador de imagen"`) con la imagen ampliada y su texto alternativo (o `Momento de encuentro` si falta) y se bloquea el desplazamiento de la página; se cierra con un toque fuera de la imagen, con el botón `×` (título `Cerrar`) o con la tecla Escape, y restituye el desplazamiento.»
- **S16** (R-PUB-11, §5.2, D3): «Cada entrada de dudas es un `details` con el `summary` igual a la `pregunta` y la respuesta Markdown renderizada; se ordenan de forma ascendente por `orden`, todas empiezan cerradas y comparten `name="faq"`, de modo que abrir una cierra la que estaba abierta.»
- **S17** (R-PUB-12, §5.2, D3): «Cada entrada de encuentros, ordenada de forma ascendente por `orden`, es una tarjeta con un mapa embebido (`iframe` con `src` igual a `map_iframe`, `loading="lazy"`), el `nombre` como `h3` y una lista con `aria-label="Información de <nombre>"` que contiene `dia`, `horario`, `direccion` y un enlace con el texto `instagram_user` a `instagram_url` en pestaña nueva; con cero entradas no hay tarjetas de sede y la sección sigue mostrando etiqueta, `h2` y la tarjeta de inscripción.»
- **S18** (R-PUB-13, §5.2, D3): «La tarjeta de inscripción muestra el `h3` `Inscripción y Aranceles`, el texto `$10.000 por encuentro`, la aclaración `(incluye todos los materiales + un recuerdo del evento)` y el enlace `Formulario de inscripción` a `https://forms.gle/thogYscac6xLTfNZ7` en pestaña nueva.»
- **S19** (R-PUB-14, §5.2, D3): «Las reseñas de comunidad se muestran con su texto y su `autor` en una pista que avanza horizontalmente sin fin y se detiene mientras el puntero está encima; la región tiene `aria-live="polite"`, la lista se repite una vez para cerrar el bucle y el orden actual es Javier, Lucía, Marcos.»
- **S20** (R-PUB-15, §5.2, D3): «El pie de página muestra `Mate, Tinta y Disparate`, `LA PLATA · BERISSO · 2026` y el enlace `@mate.tinta.disparate` con `aria-label="Seguinos en Instagram"` a `https://instagram.com/mate.tinta.disparate` en pestaña nueva.»
- **S21** (R-ADM-01, §5.3, D1): «`/admin/` sirve una página con `lang="es"`, `<meta name="robots" content="noindex">`, el título `Content Manager`, el enlace `cms-config-url` a `https://disparate.com.ar/admin/config.yml` y el script `decap-cms@^3.0.0` cargado desde jsDelivr.»
- **S22** (R-ADM-02, §5.3, D4): «El backend es `github` sobre el repositorio `reimonlp/mate-tinta-disparate`, rama `main`, con `base_url` igual a `https://mate-tinta-disparate-cms-auth.reimon87.workers.dev` y `site_domain` igual a `mate-tinta-disparate`; `site_url` y `display_url` son `https://disparate.com.ar/` y `locale` es `es`.»
- **S23** (R-ADM-03, §5.3, D4): «Los mensajes de commit son `CMS: crear {{collection}} "{{slug}}"`, `CMS: editar {{collection}} "{{slug}}"`, `CMS: eliminar {{collection}} "{{slug}}"`, `CMS: subir imagen "{{path}}"` y `CMS: eliminar imagen "{{path}}"`.»
- **S24** (R-ADM-04, §5.3, D4): «Las imágenes se guardan en `public/photos` y se referencian con el prefijo público `/photos`.»
- **S25** (R-ADM-05, §5.3, D4): «Existen tres colecciones, todas de carpeta, extensión `md`, formato `frontmatter` y con creación habilitada: `dudas` (`Dudas frecuentes`, identificador `pregunta`, campos `pregunta`, `orden` entero con valor 0 por defecto y `body` Markdown), `encuentros` (`Sedes y encuentros`, identificador `nombre`, campos `nombre`, `dia`, `horario`, `direccion`, `instagram_user`, `instagram_url`, `map_iframe` y `orden` entero con valor 0 por defecto) y `comunidad` (`Comunidad`, identificador `autor`, campos `autor` y `body` Markdown).»
- **S26** (R-ADM-06, §5.3, D4): «Los campos de cada colección del admin coinciden uno a uno con el esquema de `src/content.config.ts`; `body` es el cuerpo Markdown y no un campo del frontmatter.»
- **S27** (R-OAU-01, §5.4, D4): «El Worker atiende `/auth` y `/callback`; cualquier otra ruta responde 404 `text/plain` con `Mate Tinta Disparate CMS OAuth proxy. Use /auth.` y todas las respuestas llevan `Cache-Control: no-store`.»
- **S28** (R-OAU-02, §5.4, D4): «`/auth` valida en este orden y responde `text/plain`: `provider` distinto de `github` da 400 `Unsupported provider`; `site_id` presente y distinto de `mate-tinta-disparate` da 400 `Unknown site_id`; `scope` (por defecto `repo`) fuera de `repo` y `public_repo` da 400 `Unsupported scope`; sin `GITHUB_CLIENT_ID` da 500 `GITHUB_CLIENT_ID is not configured`.»
- **S29** (R-OAU-03, §5.4, D4): «Una petición `/auth` válida responde 302 a `https://github.com/login/oauth/authorize` con `client_id`, `redirect_uri` igual a `<origen del worker>/callback`, `scope` y un `state` aleatorio de 48 caracteres hexadecimales, y fija la cookie `decap_oauth_state=<state>; HttpOnly; Secure; SameSite=Lax; Path=/callback; Max-Age=600`.»
- **S30** (R-OAU-04, §5.4, D4): «`/callback` con el parámetro `error` responde 401 con una página HTML que comunica `authorization:github:error` y el mensaje `error_description` (o `error` si falta) y borra la cookie con `Max-Age=0`.»
- **S31** (R-OAU-05, §5.4, D4): «`/callback` responde 400 con el mensaje `Invalid OAuth state or missing code` si falta `code`, falta `state`, falta la cookie o `state` no coincide con ella.»
- **S32** (R-OAU-06, §5.4, D4): «`/callback` responde 500 con el mensaje `OAuth credentials are not configured` si falta `GITHUB_CLIENT_ID` o `GITHUB_CLIENT_SECRET`.»
- **S33** (R-OAU-07, §5.4, D4): «`/callback` intercambia el `code` con un `POST` JSON a `https://github.com/login/oauth/access_token` (con `client_id`, `client_secret`, `code`, `redirect_uri` y `user-agent` `mate-tinta-disparate-cms-auth`); si recibe `access_token` responde 200 con `authorization:github:success` y `{"token":…,"provider":"github"}`, si GitHub devuelve error o no hay token responde 401 con `error_description`, `error` o `Token exchange failed`, y si la llamada lanza una excepción responde 500 con su mensaje; en todos los casos borra la cookie.»
- **S34** (R-OAU-08, §5.4, D4): «La página de resultado envía `authorizing:github` al `window.opener` y, al recibir un mensaje cuyo origen es ese mismo opener, le responde `authorization:github:<estado>:<json>` dirigido al origen del mensaje; el JSON se escapa con `<` en lugar de `<` y el `client_secret` nunca aparece en una respuesta.»
- **S35** (R-VIS-01, §5.5, D5): «La paleta es exactamente `#F0EBD8` (crema), `#2D4A2D` (verde), `#C9922A` (mostaza), `#E8E0C8` (crema oscura), `#1A2E1A` (texto oscuro) y `#FFFFFF` (blanco); ningún color del CSS fuera de esa lista es válido, salvo variantes con transparencia de esos colores y negro con transparencia solo para sombras y velos.»
- **S36** (R-VIS-02, §5.5, D5): «Los seis colores se declaran una sola vez como variables CSS en `:root` y el resto del CSS los usa con `var(--…)`, `color-mix` o `rgba(0, 0, 0, a)` para sombras y velos, sin literales hexadecimales fuera de `:root`.»
- **S37** (R-VIS-03, §5.5, D5): «Los roles de color se conservan: fondo de página crema, hero, barra compacta y panel móvil sobre verde, acento en mostaza y texto principal en texto oscuro.»
- **S38** (R-VIS-04, §5.5, D5): «El texto cumple contraste WCAG AA con su fondo: al menos 4.5:1 y, para texto grande (24 px o más, o 18.66 px o más en negrita), al menos 3:1; la etiqueta de sección (`section-label`), hoy mostaza sobre crema (menos de 3:1), pasa a un color de la paleta que cumpla.»
- **S39** (R-VIS-05, §5.5, D5): «La tipografía usa como máximo tres familias, el texto corrido y las respuestas miden 16 px o más, ningún texto visible mide menos de 12 px, y los tamaños calculados de `h1`, `h2`, `h3` y cuerpo son estrictamente decrecientes en ese orden.»
- **S40** (R-VIS-06, §5.5, D5): «El espaciado sale de una escala de variables CSS, las cinco secciones usan el mismo espaciado vertical y la página no tiene desplazamiento horizontal (`scrollWidth` menor o igual al ancho del viewport) a 360, 768, 1024 y 1440 px.»
- **S41** (R-VIS-07, §5.5, D5): «Pueden cambiar la composición del hero, la biografía, la galería, las tarjetas, las dudas y las reseñas; no cambian los textos, los `id` ni el orden de las secciones, los enlaces del menú ni el comportamiento de R-PUB-05 a R-PUB-14; los párrafos largos se limitan a 75 caracteres de ancho (`max-width` menor o igual a `75ch`).»
- **S42** (R-VIS-08, §5.5, D5): «El bucle de reseñas avanza exactamente el ancho de un juego completo de tarjetas y vuelve al inicio sin salto visible para cualquier cantidad de reseñas, no solo para tres.»
- **S43** (R-SYN-01, §7, D1): «Una edición en el admin crea un commit en `main` con el mensaje de R-ADM-03; el `push` dispara el workflow de R-DEP-02 y el sitio publicado refleja el cambio al terminar el job `deploy`.»
- **S44** (R-SYN-02, §7, D1): «El admin y el sitio comparten el origen `https://disparate.com.ar`; el worker vive en otro origen (`workers.dev`) y solo se comunica con el admin por la ventana emergente y `postMessage` (R-OAU-08).»
- **S45** (R-SYN-03, §7, D4): «El valor `site_domain` de `public/admin/config.yml` coincide con la constante `EXPECTED_SITE_ID` del worker (`mate-tinta-disparate`).»
- **S46** (R-SYN-04, §7, D4): «`GITHUB_CLIENT_ID` y `GITHUB_CLIENT_SECRET` se leen del entorno del Worker y no están en el repositorio.»
- **S47** (R-SYN-05, §7, D3): «Una entrada creada, editada o eliminada desde el admin en cualquiera de las tres colecciones o en `public/photos` se refleja en el sitio publicado tras el siguiente build, según R-PUB-09, R-PUB-11, R-PUB-12 y R-PUB-14.»
- **S48** (R-SYN-06, §7, D2): «El refactor entrega los tres componentes con su contrato vigente: el sitio público (R-DEP-04 y R-PUB), la página `/admin/` (R-ADM-01) y el Worker (R-OAU-01) conservan sus rutas y respuestas, y ninguno se elimina ni se reemplaza por otro.»

## Decisions

D1 (2026-12-05, analyst): El refactor preserva el despliegue y la identidad externa — GitHub Pages, dominio `disparate.com.ar` con HTTPS, admin Decap CMS y su proxy OAuth en `oauth-worker/` — y el comportamiento funcional observable de esos componentes (D3). La presentación visual NO queda congelada: puede rediseñarse según D5, con la paleta actual como restricción dura. Porqué: son el estado actual declarado en el pedido; cambiar el despliegue, el dominio o la existencia y función del admin y del OAuth sería un cambio de producto, mientras que D5 autoriza explícitamente el cambio visual.

D2 (2026-12-05, analyst): Alcance total del refactor: sitio público Astro, admin Decap CMS y proxy OAuth (`oauth-worker/`), según D4. El sitio público queda siempre incluido porque «el sitio» del pedido refiere a él; la inclusión del admin y del worker ya fue resuelta por el usuario en D4, por lo que no queda decisión pendiente. Porqué: D4 fija la superficie máxima y D3 exige capturar como baseline el comportamiento observable de los tres componentes.

D3 (2026-12-05, usuario): Opción A — capturar el comportamiento actual observable del sitio como spec; el refactor preserva lo que hoy hace. Consecuencia aceptada: las reglas salen de la realidad actual y requieren un relevamiento previo.

D4 (2026-12-05, usuario): Opción C — entran el sitio público Astro, el admin Decap CMS y el proxy OAuth (`oauth-worker/`). Consecuencia aceptada: máxima superficie; el flujo OAuth se especifica como comportamiento a preservar.

D5 (2026-12-05, usuario): Se permite rediseño visual con la paleta de colores actual como restricción dura; el objetivo es mejorar la composición, la tipografía, el espaciado y la jerarquía sin abandonar esa paleta. Consecuencia aceptada: las mejoras se enumeran y especifican como reglas nuevas antes de los escenarios.

D6 (2026-12-05, usuario): Alinear el Gherkin y la aceptación con el mensaje real de Decap: `{{collection}}` resuelve `label_singular`, así que los commits observados son «CMS: crear Duda "…"», «CMS: editar Encuentro "…"» y «CMS: eliminar Reseña "…"». Consecuencia aceptada: se actualizan `features/sincronizacion.feature`, el step de aceptación y el procedimiento QA; el spec y la UI del CMS no cambian.

## Artifacts

- Gherkin: `features/despliegue.feature` (S1, S2, S3, S4, S5), `features/documento.feature` (S6), `features/estructura.feature` (S7, S8, S9), `features/navegacion.feature` (S10, S11, S12), `features/coordinacion.feature` (S13), `features/galeria.feature` (S14, S15), `features/dudas.feature` (S16), `features/encuentros.feature` (S17), `features/inscripcion.feature` (S18), `features/comunidad.feature` (S19, S42), `features/pie.feature` (S20), `features/admin.feature` (S21, S22, S23, S24, S25, S26, S45), `features/oauth-auth.feature` (S27, S28, S29, S46), `features/oauth-callback.feature` (S30, S31, S32, S33, S34), `features/diseno.feature` (S35, S36, S37, S38, S39, S40, S41), `features/sincronizacion.feature` (S43, S44, S47, S48)
- QA: `qa/refactor-completo.md`
- Totales: 16 features, 93 escenarios, 185 formas de paso distintas.

### Cobertura (S# ↔ escenarios)

| Spec | Escenarios |
|------|------------|
| S1 | Despliegue 1, 2 |
| S2 | Despliegue 3 |
| S3 | Despliegue 4 |
| S4 | Despliegue 5, 6 |
| S5 | Despliegue 7, 8 |
| S6 | Documento 1 |
| S7 | Estructura 1, 2 |
| S8 | Estructura 3 |
| S9 | Estructura 4, 5 |
| S10 | Navegación 1, 2, 3 |
| S11 | Navegación 4, 5, 6 |
| S12 | Navegación 7 |
| S13 | Coordinación 1, 2, 3, 4 |
| S14 | Galería 1, 2, 3 |
| S15 | Galería 4, 5, 6, 7 |
| S16 | Dudas 1, 2, 3, 4 |
| S17 | Encuentros 1, 2, 3 |
| S18 | Inscripción 1, 2 |
| S19 | Comunidad 1, 2, 3, 4, 5 |
| S20 | Pie 1, 2 |
| S21 | Admin 1 |
| S22 | Admin 2 |
| S23 | Admin 3 |
| S24 | Admin 4 |
| S25 | Admin 5 |
| S26 | Admin 6 |
| S27 | OAuth auth 1, 2 |
| S28 | OAuth auth 3, 4 |
| S29 | OAuth auth 5, 6, 7 |
| S30 | OAuth callback 1 |
| S31 | OAuth callback 2, 3 |
| S32 | OAuth callback 4 |
| S33 | OAuth callback 5, 6 |
| S34 | OAuth callback 7, 8, 9, 10 |
| S35 | Diseño 1, 2 |
| S36 | Diseño 3 |
| S37 | Diseño 4 |
| S38 | Diseño 5, 6 |
| S39 | Diseño 7 |
| S40 | Diseño 8, 9 |
| S41 | Diseño 10 |
| S42 | Comunidad 6 |
| S43 | Sincronización 1, 2, 3 |
| S44 | Sincronización 7, 8 |
| S45 | Admin 7 |
| S46 | OAuth auth 8 |
| S47 | Sincronización 4, 5, 6 |
| S48 | Sincronización 9 |

### Traceability (@s ↔ test)

- S1: `acceptance/generated/despliegue.acceptance.test.ts` (configuración de Astro y URLs internas)
- S2: `acceptance/generated/despliegue.acceptance.test.ts` (workflow, jobs, permisos y concurrencia)
- S3: `acceptance/generated/despliegue.acceptance.test.ts` (build_type, dominio y HTTPS)
- S4: `acceptance/generated/despliegue.acceptance.test.ts` (check:build y orden del build)
- S5: `acceptance/generated/despliegue.acceptance.test.ts` (colección encuentros vacía)
- S6: `acceptance/generated/documento.acceptance.test.ts`
- S7: `acceptance/generated/estructura.acceptance.test.ts`
- S8: `acceptance/generated/estructura.acceptance.test.ts`
- S9: `acceptance/generated/estructura.acceptance.test.ts`
- S10: `acceptance/generated/navegacion.acceptance.test.ts`
- S11: `acceptance/generated/navegacion.acceptance.test.ts`
- S12: `acceptance/generated/navegacion.acceptance.test.ts`
- S13: `acceptance/generated/coordinacion.acceptance.test.ts`
- S14: `src/core/galeria.test.ts`, `tests/hardening/galeria.test.ts`, `acceptance/generated/galeria.acceptance.test.ts`
- S15: `acceptance/generated/galeria.acceptance.test.ts`, `e2e/refactor-completo.spec.ts`
- S16: `acceptance/generated/dudas.acceptance.test.ts`
- S17: `acceptance/generated/encuentros.acceptance.test.ts`
- S18: `acceptance/generated/inscripcion.acceptance.test.ts`
- S19: `src/core/resenas.test.ts`, `acceptance/generated/comunidad.acceptance.test.ts`, `e2e/refactor-completo.spec.ts`
- S20: `acceptance/generated/pie.acceptance.test.ts`
- S21: `acceptance/generated/admin.acceptance.test.ts`
- S22: `acceptance/generated/admin.acceptance.test.ts`
- S23: `acceptance/generated/admin.acceptance.test.ts`, `acceptance/generated/sincronizacion.acceptance.test.ts`
- S24: `acceptance/generated/admin.acceptance.test.ts`
- S25: `acceptance/generated/admin.acceptance.test.ts`
- S26: `acceptance/generated/admin.acceptance.test.ts`
- S27: `acceptance/generated/oauth-auth.acceptance.test.ts`, `acceptance/generated/oauth-callback.acceptance.test.ts`
- S28: `acceptance/generated/oauth-auth.acceptance.test.ts`
- S29: `acceptance/generated/oauth-auth.acceptance.test.ts`
- S30: `acceptance/generated/oauth-callback.acceptance.test.ts`
- S31: `acceptance/generated/oauth-callback.acceptance.test.ts`
- S32: `acceptance/generated/oauth-callback.acceptance.test.ts`
- S33: `acceptance/generated/oauth-callback.acceptance.test.ts`
- S34: `acceptance/generated/oauth-callback.acceptance.test.ts`
- S35: `acceptance/generated/diseno.acceptance.test.ts`, `tests/hardening/fotos.test.ts`
- S36: `acceptance/generated/diseno.acceptance.test.ts`
- S37: `acceptance/generated/diseno.acceptance.test.ts`
- S38: `acceptance/generated/diseno.acceptance.test.ts`, `e2e/refactor-completo.spec.ts`
- S39: `acceptance/generated/diseno.acceptance.test.ts`
- S40: `acceptance/generated/diseno.acceptance.test.ts`
- S41: `acceptance/generated/diseno.acceptance.test.ts`
- S42: `src/core/resenas.test.ts`, `acceptance/generated/diseno.acceptance.test.ts`
- S43: `acceptance/generated/sincronizacion.acceptance.test.ts`, `e2e/refactor-completo.spec.ts`
- S44: `acceptance/generated/sincronizacion.acceptance.test.ts`, `e2e/refactor-completo.spec.ts`
- S45: `acceptance/generated/sincronizacion.acceptance.test.ts`
- S46: `acceptance/generated/sincronizacion.acceptance.test.ts`, `e2e/refactor-completo.spec.ts`
- S47: `acceptance/generated/sincronizacion.acceptance.test.ts`, `e2e/refactor-completo.spec.ts`
- S48: `acceptance/generated/sincronizacion.acceptance.test.ts`, `e2e/refactor-completo.spec.ts`

## core

- **Allowed edits**: `astro.config.mjs`, `scripts/check-build.mjs`, `.github/workflows/deploy.yml`, `src/content.config.ts`, `src/pages/index.astro`, `src/layouts/Layout.astro`, `public/admin/config.yml`, `public/admin/index.html`, `oauth-worker/src/index.js`, `src/core/`, `vitest.config.ts`, `package.json`, `package-lock.json`, `tsconfig.json`
- **Notes**: el gate de core corre `npm test`, así que core instala vitest y jsdom, agrega el script `test` (`vitest run`) y la configuración mínima; acceptance la extiende después. La lógica de reseñas (R-VIS-08) va en `src/core/resenas.ts` con su test, y `src/pages/index.astro` la consume. El comportamiento de sitio, admin y Worker ya existe (baseline D3): core corrige solo lo que un escenario deje en rojo y deja el comportamiento nuevo de R-VIS-08 (el bucle de reseñas avanza el ancho de un juego completo para cualquier cantidad, sin constantes fijas para tres tarjetas) en la lógica y el `<script>` de `src/pages/index.astro`. `src/pages/index.astro` y `src/layouts/Layout.astro` los comparte con ui, que corre después: core toca datos, lógica, `<script>` y metadatos del documento; ui toca marcado y estilos. El Worker no cambia de contrato (R-SYN-06). En R-OAU-08 el escape del JSON es `<` reemplazado por `\u003c`.

## acceptance

- **Allowed edits**: `acceptance/`, `vitest.config.ts`, `package.json`, `package-lock.json`, `tsconfig.json`, `docs/pipeline/pendientes.txt`
- **Features to connect**: `features/despliegue.feature`, `features/documento.feature`, `features/estructura.feature`, `features/navegacion.feature`, `features/coordinacion.feature`, `features/galeria.feature`, `features/dudas.feature`, `features/encuentros.feature`, `features/inscripcion.feature`, `features/comunidad.feature`, `features/pie.feature`, `features/admin.feature`, `features/oauth-auth.feature`, `features/oauth-callback.feature`, `features/diseno.feature`, `features/sincronizacion.feature`
- **New steps**: todas las formas de paso son nuevas (no había Gherkin previo). Cada ítem lista las formas que aparecen por primera vez en esa feature, en orden de aparición; `<…>` son parámetros de `Examples` y los valores literales (`abc123`, `cid123`, `s3cr3t`, `1280`, `360`) son parte del texto del paso.
  - `despliegue`: `la configuración de Astro`; `la opción <opcion> es <valor>`; `el sitio construido`; `toda URL interna de asset del HTML parte de la raíz`; `el workflow de despliegue`; `la clave <clave> del workflow es <valor>`; `la configuración de GitHub Pages del repositorio`; `el campo <campo> es <valor>`; `el repositorio con sus dependencias instaladas`; `se ejecuta npm run build`; `el comando termina con éxito`; `astro build termina antes de que check:build empiece`; `la salida coincide con <patron>`; `el <origen> referencia el asset <ruta> que no existe en dist`; `se ejecuta check:build`; `el comando falla`; `la salida nombra <ruta>`; `la colección encuentros <estado>`; `se construye el sitio`; `el build termina con éxito`; `la sección encuentros no tiene tarjetas de sede`; `Astro emite un aviso glob-loader por la carpeta inexistente`
  - `documento`: `se abre la página principal`; `el documento declara <propiedad> igual a <valor>`
  - `estructura`: `la página tiene un único h1`; `el texto del h1 es <linea1> y <linea2> separadas por un salto de línea`; `la imagen <ruta> tiene el texto alternativo <alt>`; `la sección número <posicion> tiene el id <id>, la etiqueta <etiqueta> y el h2 <h2>`; `el enlace número <posicion> del menú principal es <texto> hacia <destino>`; `el menú principal contiene exactamente cinco enlaces`
  - `navegacion`: `se abre la página principal con un viewport de <ancho> px`; `se desplaza hasta que queda visible el <visible> % del hero original`; `el hero tiene la clase compacto`; `la barra fija en el borde superior muestra <elementos>`; `se abre la página principal con un viewport de 1280 px`; `el hero <efecto> la clase compacto`; `se vuelve al tope de la página`; `el hero no tiene la clase compacto`; `se muestra el hero completo`; `se abre la página principal con un viewport de 360 px`; `el visitante toca el botón Abrir menú de navegación`; `se abre un panel lateral con los cinco enlaces del menú`; `aparece un velo sobre la página`; `el visitante <gesto>`; `el panel lateral se cierra`; `el velo desaparece`; `el botón Abrir menú de navegación no se muestra`; `se desplaza hasta que la sección <id> cruza la franja central del viewport`; `el hash de la URL es #<id>`; `solo el enlace <enlace> del menú tiene la clase active`; `el historial del navegador no gana entradas`
  - `coordinacion`: `la introducción de la sección coordinacion es <texto>`; `el párrafo <posicion> de la biografía es <texto>`; `el texto <texto> de la biografía está en negrita`; `la sección coordinacion termina con la cita <texto>`
  - `galeria`: `el directorio de fotos contiene <archivos>`; `la galería lista exactamente <resultado> en ese orden`; `el directorio de fotos contiene <archivo>`; `la foto <archivo> tiene carga diferida y el texto alternativo Registro fotográfico - <archivo>`; `el directorio de fotos sin imágenes`; `la galería muestra cuatro imágenes de respaldo de Unsplash`; `la imagen de respaldo número <posicion> tiene el texto alternativo <alt>`; `el visitante toca la foto <archivo>`; `se abre un visor modal con role dialog, aria-modal true y etiqueta Visualizador de imagen`; `el visor muestra la imagen ampliada de <archivo> con el texto alternativo Registro fotográfico - <archivo>`; `el desplazamiento de la página está bloqueado`; `el visitante toca una foto sin texto alternativo`; `el visor muestra el texto alternativo Momento de encuentro`; `el visitante toca la foto 2026-05-01-markers.jpeg`; `el visor se cierra`; `el desplazamiento de la página se restituye`; `el visitante toca la imagen ampliada`; `el visor sigue abierto`
  - `dudas`: `la duda <pregunta_a> con orden <orden_a> y la duda <pregunta_b> con orden <orden_b>`; `la primera duda del sitio es <primera>`; `la duda <pregunta> con la respuesta Markdown <markdown>`; `la duda <pregunta> es un details cuyo summary es <pregunta>`; `su respuesta muestra <texto> en negrita`; `todas las dudas empiezan cerradas y comparten name faq`; `el visitante abre la duda <pregunta_a>`; `el visitante abre la duda <pregunta_b>`; `la duda <pregunta_a> queda cerrada`; `la duda <pregunta_b> queda abierta`
  - `encuentros`: `el encuentro <nombre> con día <dia>, horario <horario>, dirección <direccion>, Instagram <usuario> en <url> y mapa <mapa>`; `la sección encuentros muestra una tarjeta con el h3 <nombre>`; `la tarjeta de <nombre> incluye un mapa embebido con src <mapa> y carga diferida`; `la lista Información de <nombre> contiene <dia>, <horario> y <direccion>`; `el enlace <usuario> apunta a <url> en pestaña nueva`; `el encuentro <nombre_a> con orden <orden_a> y el encuentro <nombre_b> con orden <orden_b>`; `la primera tarjeta de sede es <primera>`; `ninguna entrada de encuentros`; `no hay tarjetas de sede`; `la sección encuentros muestra la etiqueta 04 · Encuentros, el h2 Dónde nos juntamos y la tarjeta de inscripción`
  - `inscripcion`: `la tarjeta de inscripción muestra <elemento> <texto>`; `el enlace <texto> apunta a <destino> en pestaña nueva`
  - `comunidad`: `las reseñas de <autores>`; `la pista muestra los autores <secuencia>`; `la reseña de <autor> con el texto <texto>`; `la reseña muestra <texto> y <autor>`; `la región de reseñas tiene aria-live polite`; `pasan <segundos> segundos`; `la pista se desplazó hacia la izquierda`; `el puntero está sobre la pista de reseñas`; `la pista no se mueve`; `<cantidad> reseñas de comunidad`; `se completa un ciclo de la animación de la pista`; `el avance del ciclo es el ancho de un juego completo de <cantidad> tarjetas con sus separaciones`; `al reiniciar el ciclo la pista queda en la misma posición visual sin salto`
  - `pie`: `el pie de página muestra <texto>`; `el enlace <texto> tiene la etiqueta accesible <etiqueta>`
  - `admin`: `se abre la página de administración`; `la configuración del CMS`; `el campo <campo> del CMS es <valor>`; `la colección <nombre> se llama <etiqueta>, se identifica por <identificador> y es de carpeta con extensión md, formato frontmatter y creación habilitada`; `la colección <nombre> tiene los campos <campos>`; `los campos de la colección <nombre> coinciden uno a uno con su esquema en src/content.config.ts`; `body no es un campo del frontmatter de la colección <nombre>`; `el código fuente del Worker`; `el campo <campo> del CMS es igual a la constante EXPECTED_SITE_ID del Worker`
  - `oauth-auth`: `el Worker de OAuth atendido en https://mate-tinta-disparate-cms-auth.reimon87.workers.dev`; `el entorno del Worker define GITHUB_CLIENT_ID como cid123 y GITHUB_CLIENT_SECRET como s3cr3t`; `se pide <ruta>`; `responde <estado> en text/plain con el cuerpo <cuerpo>`; `la respuesta lleva Cache-Control no-store`; `el entorno del Worker no define GITHUB_CLIENT_ID`; `responde 302 hacia https://github.com/login/oauth/authorize con client_id cid123, redirect_uri https://mate-tinta-disparate-cms-auth.reimon87.workers.dev/callback y scope <scope>`; `se pide /auth?provider=github`; `el state tiene 48 caracteres hexadecimales`; `la cookie decap_oauth_state vale ese state con HttpOnly; Secure; SameSite=Lax; Path=/callback; Max-Age=600`; `se pide /auth?provider=github dos veces`; `los dos state son distintos`; `los archivos versionados del repositorio`; `ningún archivo asigna un valor a <variable>`
  - `oauth-callback`: `el navegador envía la cookie decap_oauth_state con el valor abc123`; `responde 401 con una página que comunica <mensaje>`; `borra la cookie decap_oauth_state con Max-Age=0`; `responde 400 con una página que comunica authorization:github:error:{"message":"Invalid OAuth state or missing code"}`; `el navegador no envía la cookie decap_oauth_state`; `se pide /callback?code=c1&state=abc123`; `el entorno del Worker no define <variable>`; `responde 500 con una página que comunica authorization:github:error:{"message":"OAuth credentials are not configured"}`; `GitHub responde al intercambio {"access_token":"tok123"}`; `el Worker envía un POST JSON a https://github.com/login/oauth/access_token con client_id cid123, client_secret s3cr3t, code c1, redirect_uri https://mate-tinta-disparate-cms-auth.reimon87.workers.dev/callback y user-agent mate-tinta-disparate-cms-auth`; `GitHub responde al intercambio <respuesta>`; `responde <estado> con una página que comunica <mensaje>`; `se abre la página de resultado de /callback?code=c1&state=abc123 con un opener`; `la página envía authorizing:github al opener`; `el opener envía un mensaje desde el origen <origen>`; `la página responde authorization:github:success:{"token":"tok123","provider":"github"} al origen <origen>`; `la página muestra Volvé a la pestaña del administrador.`; `una ventana distinta del opener envía un mensaje`; `la página no responde`; `el cuerpo contiene <esperado> y no contiene <prohibido>`; `ni el cuerpo ni los encabezados de la respuesta contienen s3cr3t`
  - `diseno`: `se lee el CSS del sitio`; `la paleta declara <nombre> como <hex>`; `cada color del CSS es uno de los seis de la paleta, una variante con transparencia de ellos o negro con transparencia en sombras y velos`; `los seis colores se declaran una sola vez como variables en :root`; `no hay literales hexadecimales fuera de :root`; `<elemento> usa <propiedad> <color>`; `todo texto de tamaño <tamano> tiene un contraste de al menos <minimo>:1 con su fondo`; `la etiqueta de sección de la sección <id> usa un color de la paleta con un contraste de al menos 4.5:1 con su fondo`; `la tipografía usa como máximo tres familias`; `el texto corrido y las respuestas miden 16 px o más`; `ningún texto visible mide menos de 12 px`; `los tamaños de h1, h2, h3 y cuerpo son estrictamente decrecientes en ese orden`; `todo margin, padding y gap del CSS sale de una variable de la escala de espaciado, de cero o de auto`; `las cinco secciones tienen el mismo espaciado vertical`; `la página no tiene desplazamiento horizontal`; `el párrafo largo de <texto> tiene un max-width de 75ch o menos`
  - `sincronizacion`: `el administrador <accion> la entrada <slug> de la colección <coleccion>`; `el commit en main tiene el mensaje <mensaje>`; `el administrador <accion> la imagen <ruta>`; `un commit nuevo en main`; `el push dispara el workflow Deploy to GitHub Pages`; `al terminar el job deploy el sitio publicado refleja el cambio`; `una entrada <cambio> en <coleccion> con el título <titulo>`; `la sección <id> del sitio muestra <titulo>`; `la sección <id> del sitio no muestra <titulo>`; `una entrada de <coleccion> con el título <anterior> editada a <titulo>`; `la sección <id> del sitio no muestra <anterior>`; `el origen del campo <campo> es <origen>`; `la respuesta no incluye encabezados CORS`; `los tres componentes entregados por el refactor`; `el componente <componente> responde en <ruta> con <respuesta>`
- **Notes**:
  - El paso `npm test` del gate de acceptance y `npx vitest run --project acceptance` no existen todavía: acceptance agrega el proyecto `acceptance` a `vitest.config.ts` y el script `test` a `package.json`.
  - Los escenarios sobre el HTML (`Documento`, `Estructura`, `Coordinación`, `Inscripción`, `Pie`, `Galería 1 a 3`, `Dudas 1 a 3`, `Encuentros`, `Despliegue 2/5/6/7/8`, `Sincronización 4 a 6`) se evalúan contra `dist/` construido a partir de contenido de prueba; los de comportamiento en pantalla (`Navegación`, `Galería 4 a 7`, `Dudas 4`, `Comunidad 3 a 6`, `Diseño 4 a 10`) necesitan un navegador con layout real (viewport, IntersectionObserver, estilos calculados, reloj simulado).
  - Los escenarios del Worker (`OAuth auth`, `OAuth callback`, `Sincronización 8`) llaman a `fetch` de `oauth-worker/src/index.js` con un `env` y un `fetch` global simulados; la ventana `opener` de `OAuth callback 7 y 8` es una simulación.
  - `Despliegue 4` (estado de GitHub Pages) y `Sincronización 3` (push, workflow y publicación) describen estado de GitHub: su verificación real es `qa/refactor-completo.md` (QA-14) y se complementa con `docs/github-pages.md` y `.github/workflows/deploy.yml`.
  - Los `Examples` de `Galería`, `Dudas`, `Encuentros`, `Comunidad`, `Sincronización 4 a 6` y `Despliegue 7/8` son datos de prueba, no el contenido real de `src/content` ni de `public/photos`.

## ui

- **Allowed edits**: `src/styles/global.css`, `src/pages/index.astro`, `src/layouts/Layout.astro`, `src/components/`
- **Notes**: rediseño permitido por D5 con la paleta de R-VIS-01 como restricción dura (S35 a S42). No cambian los textos, los `id` ni el orden de las secciones, los enlaces del menú ni el comportamiento de R-PUB-05 a R-PUB-14 (los escenarios de `navegacion`, `galeria`, `dudas`, `encuentros`, `comunidad` y los de contenido siguen en verde). `src/pages/index.astro` y `src/layouts/Layout.astro` los comparte con core: ui toca marcado, tipografías cargadas y estilos; core, datos, lógica y `<script>`. Pasos QA que ve el usuario: `qa/refactor-completo.md`.
