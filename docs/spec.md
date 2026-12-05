# Project Specification

## Summary

### §1 Resumen

Mate, Tinta y Disparate es el sitio de un taller de lectura y escritura intergeneracional en La Plata y Berisso. Tres componentes lo forman: el sitio público Astro (una sola página estática), el administrador de contenido Decap CMS bajo `/admin/` y el proxy OAuth `oauth-worker/` (Cloudflare Worker). Este spec describe el comportamiento observable actual de los tres (baseline) y fija las mejoras visuales permitidas para el refactor `refactor-completo`.

### §2 Alcance y decisiones

Alcance: sitio público, admin y worker (D2, D4). Cada regla del §5 lleva entre corchetes la decisión que la origina.

- D1: se preservan GitHub Pages, el dominio `disparate.com.ar` con HTTPS, el admin Decap CMS y su proxy OAuth. Reglas: R-DEP-01 a R-DEP-05, R-ADM-01 a R-ADM-06, R-OAU-01 a R-OAU-08.
- D2: alcance total = sitio público + admin + worker. Reglas: R-SYN-06; además todas las del §5 y §7 cubren los tres componentes.
- D3: la base es el comportamiento actual observable, relevado el 2026-12-05 (HEAD `af466d6`) con `npm run build` y lectura de fuentes. Reglas: R-PUB-01 a R-PUB-15, R-SYN-05.
- D4: alcance triple confirmado. Reglas: R-ADM y R-OAU (admin y worker son parte del contrato a preservar).
- D5: se permite rediseño visual con la paleta actual como restricción dura. Reglas: R-VIS-01 a R-VIS-08.

### §3 Método y contrato de verificación

Las reglas de comportamiento se verifican contra el sitio construido (`dist/`) y en navegador. El contrato del sitio público son los `id` de sección, los textos, los `href`, los roles ARIA, los elementos semánticos (`h1`, `h2`, `h3`, `nav`, `details`, `summary`, `footer`) y los estados observables. Los nombres de clase CSS no son contrato salvo los que una regla nombra de forma explícita (`compacto`, `active`).

## Domain Rules

### §4 Modelo de contenido

Colecciones Markdown con frontmatter, definidas en `src/content.config.ts` y editadas desde el admin.

| Colección | Carpeta | Campos (frontmatter) | Cuerpo | Estado actual |
|-----------|---------|----------------------|--------|---------------|
| dudas | `src/content/dudas` | `pregunta` (texto, obligatorio), `orden` (entero, por defecto 0) | respuesta en Markdown | 6 entradas, orden 1 a 6 |
| encuentros | `src/content/encuentros` | `nombre`, `dia`, `horario`, `direccion`, `instagram_user`, `instagram_url`, `map_iframe` (todos texto opcional), `orden` (entero, por defecto 0) | sin cuerpo | 0 entradas; la carpeta no existe |
| comunidad | `src/content/comunidad` | `autor` (texto opcional) | reseña en Markdown | 3 entradas: Javier, Lucía, Marcos |

Fotos: archivos de `public/photos` (hoy 9, entre `.webp` y `.jpeg`). El admin sube nuevas fotos a esa carpeta.

Valores que no vienen del CMS y están fijos en el código: la biografía de Coordinación, la tarjeta de inscripción (arancel y enlace del formulario), el pie de página, el título y la descripción del documento.

### §5 Reglas

#### §5.1 Despliegue y dominio

- **R-DEP-01** [D1] El sitio se genera como archivos estáticos (`output: 'static'`, sin adapter) con `site` igual a `https://disparate.com.ar` y sin `base`; todas las URLs internas de assets cuelgan de la raíz `/`.
- **R-DEP-02** [D1] El workflow `.github/workflows/deploy.yml` se dispara con `push` a `main` y con `workflow_dispatch`, tiene dos jobs (`build`, luego `deploy` con `needs: build`) y el entorno `github-pages`, usa el grupo de concurrencia `pages` con cancelación de ejecuciones en curso y los permisos `contents: read`, `pages: write`, `id-token: write`.
- **R-DEP-03** [D1] GitHub Pages se publica con `build_type: workflow`, el dominio personalizado es `disparate.com.ar` y HTTPS está forzado (`https_enforced: true`); el DNS permanece en modo solo DNS, según `docs/github-pages.md`.
- **R-DEP-04** [D1] `npm run build` ejecuta `astro build` y después `check:build`; el build falla si algún asset referenciado por el HTML generado no existe en `dist/`, y en el caso correcto imprime `check:build: OK (N HTML, M CSS; base='/').`
- **R-DEP-05** [D3] Un build con la colección `encuentros` vacía o sin carpeta termina con éxito: Astro emite un aviso `glob-loader` por la carpeta inexistente y la página se genera sin tarjetas de sede.

#### §5.2 Sitio público

- **R-PUB-01** [D3] El documento declara `lang="es"`, el título `Mate, Tinta y Disparate — Encuentros de Lectura y Escritura`, la descripción `Taller de lectura y escritura intergeneracional en La Plata y Berisso. Un espacio para el disparate y la producción colectiva.`, el ícono `/favicon.png` y `viewport` con `width=device-width, initial-scale=1.0`.
- **R-PUB-02** [D3] La página tiene un único `h1` con el texto `Mate, Tinta y Disparate` (salto de línea entre `Mate, Tinta` e `y Disparate`) y el logo `/logo.jpeg` con el texto alternativo `Logo circular de Mate, Tinta y Disparate`.
- **R-PUB-03** [D3] Las secciones aparecen en este orden, con estos `id` y estas etiquetas: `coordinacion` con `01 · Coordinación`, `registros` con `02 · Registros`, `preguntas` con `03 · Dudas`, `encuentros` con `04 · Encuentros`, `comunidad` con `05 · Comunidad`; los `h2` son `Momentos de encuentro` (registros), `Preguntas frecuentes` (preguntas), `Dónde nos juntamos` (encuentros) y `Lo que dicen` (comunidad); coordinacion no tiene `h2`.
- **R-PUB-04** [D3] El `nav` con `aria-label="Menú principal"` contiene cinco enlaces, en este orden: `Coordinación` a `#coordinacion`, `Registros` a `#registros`, `Dudas` a `#preguntas`, `Encuentros` a `#encuentros`, `Comunidad` a `#comunidad`.
- **R-PUB-05** [D3] Cuando menos del 10 % del hero original es visible al desplazarse, el hero recibe la clase `compacto` y pasa a una barra fija en el borde superior con logo, título y navegación (desde 768 px) o con logo, título y botón de menú (menos de 768 px); al volver al tope la clase se quita y se muestra el hero completo.
- **R-PUB-06** [D3] En menos de 768 px el botón `Abrir menú de navegación` abre un panel lateral con los cinco enlaces y un velo sobre la página; elegir un enlace o tocar el velo cierra el panel.
- **R-PUB-07** [D3] Al desplazarse, el hash de la URL se reemplaza (`history.replaceState`, sin crear entradas de historial) por el `id` de la sección que cruza la franja central del viewport (margen -20 % arriba y abajo, umbral 0.2) y el enlace del menú de esa sección recibe la clase `active` y los demás la pierden.
- **R-PUB-08** [D3] La sección coordinacion conserva palabra por palabra la introducción `Hola, ¿cómo estás? Me presento y te cuento: soy Agustina`, los cinco párrafos de la biografía (con `Ágatha Gatillo` en negrita) y la cita final `Un espacio habitable. Para quedarse un rato. Y ver qué pasa con las palabras cuando se las deja un poco en libertad.`
- **R-PUB-09** [D3] La galería lista cada archivo `.jpg`, `.jpeg`, `.png`, `.webp` o `.gif` (sin distinguir mayúsculas) de `public/photos`, en orden descendente por nombre de archivo, con `loading="lazy"` y el texto alternativo `Registro fotográfico - <nombre de archivo>`; si no hay ninguna foto muestra cuatro imágenes de respaldo de Unsplash con su texto alternativo propio.
- **R-PUB-10** [D3] Al tocar una foto se abre un visor modal (`role="dialog"`, `aria-modal="true"`, `aria-label="Visualizador de imagen"`) con la imagen ampliada y su texto alternativo (o `Momento de encuentro` si falta) y se bloquea el desplazamiento de la página; se cierra con un toque fuera de la imagen, con el botón `×` (título `Cerrar`) o con la tecla Escape, y restituye el desplazamiento.
- **R-PUB-11** [D3] Cada entrada de dudas es un `details` con el `summary` igual a la `pregunta` y la respuesta Markdown renderizada; se ordenan de forma ascendente por `orden`, todas empiezan cerradas y comparten `name="faq"`, de modo que abrir una cierra la que estaba abierta.
- **R-PUB-12** [D3] Cada entrada de encuentros, ordenada de forma ascendente por `orden`, es una tarjeta con un mapa embebido (`iframe` con `src` igual a `map_iframe`, `loading="lazy"`), el `nombre` como `h3` y una lista con `aria-label="Información de <nombre>"` que contiene `dia`, `horario`, `direccion` y un enlace con el texto `instagram_user` a `instagram_url` en pestaña nueva; con cero entradas no hay tarjetas de sede y la sección sigue mostrando etiqueta, `h2` y la tarjeta de inscripción.
- **R-PUB-13** [D3] La tarjeta de inscripción muestra el `h3` `Inscripción y Aranceles`, el texto `$10.000 por encuentro`, la aclaración `(incluye todos los materiales + un recuerdo del evento)` y el enlace `Formulario de inscripción` a `https://forms.gle/thogYscac6xLTfNZ7` en pestaña nueva.
- **R-PUB-14** [D3] Las reseñas de comunidad se muestran con su texto y su `autor` en una pista que avanza horizontalmente sin fin y se detiene mientras el puntero está encima; la región tiene `aria-live="polite"`, la lista se repite una vez para cerrar el bucle y el orden actual es Javier, Lucía, Marcos.
- **R-PUB-15** [D3] El pie de página muestra `Mate, Tinta y Disparate`, `LA PLATA · BERISSO · 2026` y el enlace `@mate.tinta.disparate` con `aria-label="Seguinos en Instagram"` a `https://instagram.com/mate.tinta.disparate` en pestaña nueva.

#### §5.3 Admin (Decap CMS)

- **R-ADM-01** [D1] `/admin/` sirve una página con `lang="es"`, `<meta name="robots" content="noindex">`, el título `Content Manager`, el enlace `cms-config-url` a `https://disparate.com.ar/admin/config.yml` y el script `decap-cms@^3.0.0` cargado desde jsDelivr.
- **R-ADM-02** [D4] El backend es `github` sobre el repositorio `reimonlp/mate-tinta-disparate`, rama `main`, con `base_url` igual a `https://mate-tinta-disparate-cms-auth.reimon87.workers.dev` y `site_domain` igual a `mate-tinta-disparate`; `site_url` y `display_url` son `https://disparate.com.ar/` y `locale` es `es`.
- **R-ADM-03** [D4] Los mensajes de commit son `CMS: crear {{collection}} "{{slug}}"`, `CMS: editar {{collection}} "{{slug}}"`, `CMS: eliminar {{collection}} "{{slug}}"`, `CMS: subir imagen "{{path}}"` y `CMS: eliminar imagen "{{path}}"`.
- **R-ADM-04** [D4] Las imágenes se guardan en `public/photos` y se referencian con el prefijo público `/photos`.
- **R-ADM-05** [D4] Existen tres colecciones, todas de carpeta, extensión `md`, formato `frontmatter` y con creación habilitada: `dudas` (`Dudas frecuentes`, identificador `pregunta`, campos `pregunta`, `orden` entero con valor 0 por defecto y `body` Markdown), `encuentros` (`Sedes y encuentros`, identificador `nombre`, campos `nombre`, `dia`, `horario`, `direccion`, `instagram_user`, `instagram_url`, `map_iframe` y `orden` entero con valor 0 por defecto) y `comunidad` (`Comunidad`, identificador `autor`, campos `autor` y `body` Markdown).
- **R-ADM-06** [D4] Los campos de cada colección del admin coinciden uno a uno con el esquema de `src/content.config.ts`; `body` es el cuerpo Markdown y no un campo del frontmatter.

#### §5.4 Proxy OAuth (`oauth-worker/`)

- **R-OAU-01** [D4] El Worker atiende `/auth` y `/callback`; cualquier otra ruta responde 404 `text/plain` con `Mate Tinta Disparate CMS OAuth proxy. Use /auth.` y todas las respuestas llevan `Cache-Control: no-store`.
- **R-OAU-02** [D4] `/auth` valida en este orden y responde `text/plain`: `provider` distinto de `github` da 400 `Unsupported provider`; `site_id` presente y distinto de `mate-tinta-disparate` da 400 `Unknown site_id`; `scope` (por defecto `repo`) fuera de `repo` y `public_repo` da 400 `Unsupported scope`; sin `GITHUB_CLIENT_ID` da 500 `GITHUB_CLIENT_ID is not configured`.
- **R-OAU-03** [D4] Una petición `/auth` válida responde 302 a `https://github.com/login/oauth/authorize` con `client_id`, `redirect_uri` igual a `<origen del worker>/callback`, `scope` y un `state` aleatorio de 48 caracteres hexadecimales, y fija la cookie `decap_oauth_state=<state>; HttpOnly; Secure; SameSite=Lax; Path=/callback; Max-Age=600`.
- **R-OAU-04** [D4] `/callback` con el parámetro `error` responde 401 con una página HTML que comunica `authorization:github:error` y el mensaje `error_description` (o `error` si falta) y borra la cookie con `Max-Age=0`.
- **R-OAU-05** [D4] `/callback` responde 400 con el mensaje `Invalid OAuth state or missing code` si falta `code`, falta `state`, falta la cookie o `state` no coincide con ella.
- **R-OAU-06** [D4] `/callback` responde 500 con el mensaje `OAuth credentials are not configured` si falta `GITHUB_CLIENT_ID` o `GITHUB_CLIENT_SECRET`.
- **R-OAU-07** [D4] `/callback` intercambia el `code` con un `POST` JSON a `https://github.com/login/oauth/access_token` (con `client_id`, `client_secret`, `code`, `redirect_uri` y `user-agent` `mate-tinta-disparate-cms-auth`); si recibe `access_token` responde 200 con `authorization:github:success` y `{"token":…,"provider":"github"}`, si GitHub devuelve error o no hay token responde 401 con `error_description`, `error` o `Token exchange failed`, y si la llamada lanza una excepción responde 500 con su mensaje; en todos los casos borra la cookie.
- **R-OAU-08** [D4] La página de resultado envía `authorizing:github` al `window.opener` y, al recibir un mensaje cuyo origen es ese mismo opener, le responde `authorization:github:<estado>:<json>` dirigido al origen del mensaje; el JSON se escapa con `<` en lugar de `<` y el `client_secret` nunca aparece en una respuesta.

#### §5.5 Restricción visual y mejoras permitidas

- **R-VIS-01** [D5] La paleta es exactamente `#F0EBD8` (crema), `#2D4A2D` (verde), `#C9922A` (mostaza), `#E8E0C8` (crema oscura), `#1A2E1A` (texto oscuro) y `#FFFFFF` (blanco); ningún color del CSS fuera de esa lista es válido, salvo variantes con transparencia de esos colores y negro con transparencia solo para sombras y velos.
- **R-VIS-02** [D5] Los seis colores se declaran una sola vez como variables CSS en `:root` y el resto del CSS los usa con `var(--…)`, `color-mix` o `rgba(0, 0, 0, a)` para sombras y velos, sin literales hexadecimales fuera de `:root`.
- **R-VIS-03** [D5] Los roles de color se conservan: fondo de página crema, hero, barra compacta y panel móvil sobre verde, acento en mostaza y texto principal en texto oscuro.
- **R-VIS-04** [D5] El texto cumple contraste WCAG AA con su fondo: al menos 4.5:1 y, para texto grande (24 px o más, o 18.66 px o más en negrita), al menos 3:1; la etiqueta de sección (`section-label`), hoy mostaza sobre crema (menos de 3:1), pasa a un color de la paleta que cumpla.
- **R-VIS-05** [D5] La tipografía usa como máximo tres familias, el texto corrido y las respuestas miden 16 px o más, ningún texto visible mide menos de 12 px, y los tamaños calculados de `h1`, `h2`, `h3` y cuerpo son estrictamente decrecientes en ese orden.
- **R-VIS-06** [D5] El espaciado sale de una escala de variables CSS, las cinco secciones usan el mismo espaciado vertical y la página no tiene desplazamiento horizontal (`scrollWidth` menor o igual al ancho del viewport) a 360, 768, 1024 y 1440 px.
- **R-VIS-07** [D5] Pueden cambiar la composición del hero, la biografía, la galería, las tarjetas, las dudas y las reseñas; no cambian los textos, los `id` ni el orden de las secciones, los enlaces del menú ni el comportamiento de R-PUB-05 a R-PUB-14; los párrafos largos se limitan a 75 caracteres de ancho (`max-width` menor o igual a `75ch`).
- **R-VIS-08** [D5] El bucle de reseñas avanza exactamente el ancho de un juego completo de tarjetas y vuelve al inicio sin salto visible para cualquier cantidad de reseñas, no solo para tres.

### §6 Pantallas

| Pantalla | Reglas | Notas |
|----------|--------|-------|
| Página pública, más de 1024 px | R-PUB-02 a R-PUB-15 | menú visible en el hero y en la barra compacta |
| Página pública, 768 a 1024 px | R-PUB-02 a R-PUB-15 | menú visible en el hero y en la barra compacta |
| Página pública, menos de 768 px | R-PUB-05, R-PUB-06 | hero con botón de menú y panel lateral |
| `/admin/` | R-ADM-01 a R-ADM-06 | Decap CMS, ver `docs/decap-cms.md` |
| Ventana emergente del worker | R-OAU-02 a R-OAU-08 | texto `Volvé a la pestaña del administrador.` al terminar |

### §7 Sincronización

- **R-SYN-01** [D1] Una edición en el admin crea un commit en `main` con el mensaje de R-ADM-03; el `push` dispara el workflow de R-DEP-02 y el sitio publicado refleja el cambio al terminar el job `deploy`.
- **R-SYN-02** [D1] El admin y el sitio comparten el origen `https://disparate.com.ar`; el worker vive en otro origen (`workers.dev`) y solo se comunica con el admin por la ventana emergente y `postMessage` (R-OAU-08).
- **R-SYN-03** [D4] El valor `site_domain` de `public/admin/config.yml` coincide con la constante `EXPECTED_SITE_ID` del worker (`mate-tinta-disparate`).
- **R-SYN-04** [D4] `GITHUB_CLIENT_ID` y `GITHUB_CLIENT_SECRET` se leen del entorno del Worker y no están en el repositorio.
- **R-SYN-05** [D3] Una entrada creada, editada o eliminada desde el admin en cualquiera de las tres colecciones o en `public/photos` se refleja en el sitio publicado tras el siguiente build, según R-PUB-09, R-PUB-11, R-PUB-12 y R-PUB-14.
- **R-SYN-06** [D2] El refactor entrega los tres componentes con su contrato vigente: el sitio público (R-DEP-04 y R-PUB), la página `/admin/` (R-ADM-01) y el Worker (R-OAU-01) conservan sus rutas y respuestas, y ninguno se elimina ni se reemplaza por otro.
