# QA: refactor-completo

Procedimiento de verificación punta a punta, solo por la interfaz del navegador: lo que se ve, lo que se toca y lo que se escribe. Cada flujo cita entre corchetes los escenarios de `features/` que cubre. Para controlar el tiempo se usa el reloj simulado del navegador (`page.clock`).

Datos de partida: el contenido actual del repositorio (6 dudas de orden 1 a 6, reseñas de Javier, Lucía y Marcos, 9 fotos en `public/photos`, cero encuentros). Cuando un flujo necesita otro dato, lo dice.

Viewports de referencia: 360, 768, 1024, 1280 y 1440 px de ancho.

## QA-1. Primera pantalla y documento [Documento 1, Estructura 1 a 5]

1. Abrir `/` en 1280 px.
2. Esperado:
   - La pestaña dice `Mate, Tinta y Disparate — Encuentros de Lectura y Escritura` y muestra el ícono del sitio.
   - Se ve el hero completo sobre fondo verde: el logo circular y el título `Mate, Tinta` en una línea y `y Disparate` en la siguiente, con el menú de cinco enlaces visible.
   - El menú, en orden: Coordinación, Registros, Dudas, Encuentros, Comunidad.
   - Al desplazarse por la página, las secciones aparecen en este orden con estas etiquetas: `01 · Coordinación`, `02 · Registros` (`Momentos de encuentro`), `03 · Dudas` (`Preguntas frecuentes`), `04 · Encuentros` (`Dónde nos juntamos`), `05 · Comunidad` (`Lo que dicen`). Coordinación no tiene título secundario.
3. Tocar cada enlace del menú: la página se desplaza a la sección con ese nombre.

## QA-2. Presentación de la coordinadora [Coordinación 1 a 4]

1. Ir a la sección `01 · Coordinación`.
2. Esperado, palabra por palabra:
   - Introducción: `Hola, ¿cómo estás? Me presento y te cuento: soy Agustina`.
   - Cinco párrafos de biografía, el tercero con `Ágatha Gatillo` en negrita.
   - Cita final: `Un espacio habitable. Para quedarse un rato. Y ver qué pasa con las palabras cuando se las deja un poco en libertad.`

## QA-3. Barra compacta en escritorio [Navegación 1 a 3]

1. Abrir `/` en 1280 px. El hero ocupa la parte superior completa.
2. Desplazarse hasta que se vea menos del 10 % del hero original: el hero se convierte en una barra fija en el borde superior con logo, título y los cinco enlaces.
3. Desplazarse hasta dejar visible exactamente el 10 % del hero original: sigue el hero completo, sin barra compacta.
4. Volver al tope: la barra desaparece y se muestra otra vez el hero completo.
5. Repetir con 768 px: la barra compacta muestra logo, título y enlaces (sin botón de menú).

## QA-4. Menú móvil [Navegación 1, 3, 4, 5, 6]

1. Abrir `/` en 360 px. El hero muestra logo y título; no hay enlaces a la vista.
2. Desplazarse hasta compactar el hero: la barra fija muestra logo, título y el botón `Abrir menú de navegación`.
3. Tocar el botón: se abre un panel lateral sobre fondo verde con los cinco enlaces y un velo oscuro sobre la página.
4. Elegir `Registros`: el panel se cierra, el velo desaparece y la página va a la sección.
5. Abrir el panel de nuevo y tocar el velo: el panel y el velo se cierran.
6. Repetir con 767 px (con botón) y con 768 px (sin botón: los enlaces están en la barra).
7. Volver al tope: se ve el hero completo.

## QA-5. Sección activa y dirección [Navegación 7]

1. Abrir `/` en 1280 px, desplazarse hasta que cada sección cruce la franja central de la pantalla.
2. Esperado: la dirección del navegador cambia a `#coordinacion`, `#registros`, `#preguntas`, `#encuentros` y `#comunidad` según la sección central; el enlace del menú de esa sección se resalta y los demás no.
3. Pulsar el botón Atrás del navegador una vez: no recorre cada sección visitada (el cambio de dirección no crea entradas de historial).

## QA-6. Galería y visor [Galería 1 a 7]

1. Ir a `02 · Registros`: se ven las 9 fotos en orden descendente por nombre de archivo (primero `whatsapp-image-2026-05-16-at-7-52-07-pm--2--1778982103284.webp`, último `070eb5d2d61f.webp`).
2. Pasar el puntero por una foto: cambia su aspecto.
3. Tocar una foto: se abre un visor a pantalla completa con la imagen ampliada, un botón `×` y la página de fondo sin poder desplazarse.
4. Cerrar el visor de tres maneras, abriéndolo de nuevo cada vez: tocar fuera de la imagen, tocar `×` (al pasar el puntero se lee `Cerrar`) y pulsar Escape. Tras cerrar, la página vuelve a desplazarse.
5. Con el visor abierto, tocar la imagen ampliada: el visor sigue abierto.
6. Sin fotos en `public/photos`: la galería muestra cuatro imágenes de respaldo.

## QA-7. Dudas [Dudas 1 a 4]

1. Ir a `03 · Dudas`: se ven 6 preguntas en el orden 1 a 6, todas cerradas.
2. Tocar una pregunta: se abre y muestra su respuesta.
3. Tocar otra pregunta: la primera se cierra y la segunda se abre (solo una abierta a la vez).

## QA-8. Encuentros e inscripción [Encuentros 1 a 3, Inscripción 1 y 2, Despliegue 7]

1. Con cero encuentros: ir a `04 · Encuentros`. Se ve la etiqueta, `Dónde nos juntamos` y la tarjeta de inscripción, sin tarjetas de sede.
2. La tarjeta de inscripción muestra `Inscripción y Aranceles`, `$10.000 por encuentro`, `(incluye todos los materiales + un recuerdo del evento)` y el botón `Formulario de inscripción`, que abre `https://forms.gle/thogYscac6xLTfNZ7` en otra pestaña.
3. Con dos encuentros cargados desde el admin (órdenes 2 y 1): se ven dos tarjetas, la de orden 1 primero. Cada una muestra un mapa, el nombre, día, horario, dirección y el enlace de Instagram, que abre en otra pestaña.

## QA-9. Reseñas [Comunidad 1 a 6]

1. Con el reloj simulado detenido en 0, abrir `/` y ir a `05 · Comunidad`: se ven las reseñas de Javier, Lucía y Marcos, cada una con su texto y su autor.
2. Avanzar el reloj 5 segundos: la pista se desplazó hacia la izquierda.
3. Avanzar hasta completar un ciclo: la pista vuelve al inicio sin salto visible; después de Marcos viene Javier otra vez sin hueco.
4. Pasar el puntero sobre la pista y avanzar el reloj 5 segundos: la pista no se mueve. Sacar el puntero: sigue avanzando.
5. Con 1, 5 y 8 reseñas cargadas desde el admin, repetir el paso 3: el bucle cierra sin salto en todos los casos.

## QA-10. Pie de página [Pie 1 y 2]

1. Ir al final de la página: se lee `Mate, Tinta y Disparate` y `LA PLATA · BERISSO · 2026`.
2. El enlace `@mate.tinta.disparate` abre `https://instagram.com/mate.tinta.disparate` en otra pestaña.

## QA-11. Aspecto visual [Diseño 1 a 10]

1. Recorrer la página completa en 360, 768, 1024, 1280 y 1440 px.
2. Esperado en todos:
   - No aparece barra de desplazamiento horizontal.
   - Fondo de página crema, hero, barra compacta y panel móvil en verde, acentos en mostaza, texto principal oscuro.
   - Las etiquetas de sección (`01 · Coordinación`, etc.) se leen con claridad sobre su fondo.
   - El texto corrido y las respuestas se leen cómodos (16 px o más) y ninguna línea de párrafo largo supera los 75 caracteres.
   - Las cinco secciones tienen el mismo espacio arriba y abajo.
   - Hay jerarquía clara: título del hero, títulos de sección, títulos de tarjeta y cuerpo, de mayor a menor.
3. Los textos, el orden de las secciones y los enlaces del menú son los mismos que antes del rediseño.

## QA-12. Administrador [Admin 1 a 7]

1. Abrir `/admin/`. La pestaña dice `Content Manager` y carga el panel de Decap CMS en español con el botón de ingreso con GitHub.
2. Después de ingresar, el menú lateral muestra tres colecciones: `Dudas frecuentes`, `Sedes y encuentros` y `Comunidad`, y la gestión de medios.
3. Abrir cada colección y su formulario de nueva entrada:
   - Dudas: Pregunta, Orden (número, por defecto 0) y Respuesta.
   - Sedes y encuentros: Nombre, Día, Horario, Dirección, Usuario de Instagram, URL de Instagram, URL del mapa embebido y Orden (por defecto 0).
   - Comunidad: Autor y Reseña.
4. Subir una imagen: queda disponible en `public/photos`.

## QA-13. Ingreso al administrador (ventana emergente) [OAuth auth 1 a 8, OAuth callback 1 a 10, Sincronización 8]

1. En `/admin/`, tocar el botón de ingreso: se abre una ventana emergente que lleva a GitHub para autorizar.
2. Autorizar: la ventana muestra `Volvé a la pestaña del administrador.` y se cierra, y el administrador queda con la sesión iniciada.
3. Rechazar la autorización en GitHub: la ventana muestra el mensaje de error y el administrador no inicia sesión.
4. Abrir en una pestaña normal la dirección del Worker en una ruta inexistente: se lee el texto plano `Mate Tinta Disparate CMS OAuth proxy. Use /auth.`

## QA-14. Del administrador al sitio publicado [Sincronización 1 a 7, Despliegue 3 y 4]

1. En el administrador, crear una duda nueva (orden 7), guardar y publicar.
2. Esperado: en GitHub aparece en `main` un commit con el mensaje `CMS: crear dudas "<identificador>"` y se dispara el workflow `Deploy to GitHub Pages`.
3. Al terminar el job `deploy`, recargar `https://disparate.com.ar/`: la sección `03 · Dudas` muestra la duda nueva al final.
4. Editar la duda (commit `CMS: editar dudas "…"`) y eliminarla (commit `CMS: eliminar dudas "…"`): tras cada despliegue, el sitio muestra el cambio.
5. Subir una foto (commit `CMS: subir imagen "…"`): tras el despliegue, aparece en la galería según el orden por nombre de archivo. Eliminarla (commit `CMS: eliminar imagen "…"`): desaparece.
6. El sitio carga por HTTPS en `https://disparate.com.ar/` sin advertencias del navegador, y `http://disparate.com.ar/` redirige a HTTPS.
