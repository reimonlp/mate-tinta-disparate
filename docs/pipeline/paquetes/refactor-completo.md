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

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:
