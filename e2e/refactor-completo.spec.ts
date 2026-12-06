// Procedimiento qa/refactor-completo.md convertido a e2e. Cada paso se hace
// con la interfaz (scroll, clicks, teclado) y se comprueba con lo visible.
import { expect, test, type Page } from 'playwright/test';
import { fixtureBase, encuentroDe, type Fixture } from '../acceptance/lib/fixture';
import { instalarMundoAdmin } from './support/admin';
import { servirFixture } from './support/servidor';
import {
  abrir, anchoSinDesborde, asentar, avanzarPista, cicloResenas, esVisible, hoverPista, posicionPista,
  rgbDe, scrollBottom, scrollHero, scrollSeccion, scrollTop, sinRedExterna,
} from './support/ui';

const MENU = ['Coordinación', 'Registros', 'Dudas', 'Encuentros', 'Comunidad'];
const SECCIONES = [
  { id: 'coordinacion', etiqueta: '01 · Coordinación', h2: null },
  { id: 'registros', etiqueta: '02 · Registros', h2: 'Momentos de encuentro' },
  { id: 'preguntas', etiqueta: '03 · Dudas', h2: 'Preguntas frecuentes' },
  { id: 'encuentros', etiqueta: '04 · Encuentros', h2: 'Dónde nos juntamos' },
  { id: 'comunidad', etiqueta: '05 · Comunidad', h2: 'Lo que dicen' },
];
const HASHES = ['#coordinacion', '#registros', '#preguntas', '#encuentros', '#comunidad'];

test.beforeEach(async ({ page }, info) => {
  // Los flujos del admin instalan sus propias rutas a nivel de contexto.
  if (/^QA-1[234]/.test(info.title)) return;
  await sinRedExterna(page);
});

// ---------------------------------------------------------------------------
// QA-1. Primera pantalla y documento
// ---------------------------------------------------------------------------
test('QA-1 primera pantalla y documento', async ({ page }) => {
  await abrir(page, '/', { width: 1280, height: 720 });
  await expect(page).toHaveTitle('Mate, Tinta y Disparate — Encuentros de Lectura y Escritura');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.png');

  await expect(page.locator('img[alt="Logo circular de Mate, Tinta y Disparate"]')).toBeVisible();
  await expect(page.locator('h1')).toHaveText('Mate, Tintay Disparate');
  await expect(page.locator('h1 br')).toHaveCount(1);
  await expect(page.locator('nav[aria-label="Menú principal"] a')).toHaveText(MENU);
  for (const enlace of await page.locator('nav[aria-label="Menú principal"] a').all()) {
    expect(await esVisible(enlace)).toBe(true);
  }

  for (let i = 0; i < SECCIONES.length; i++) {
    await expect(page.locator(`#${SECCIONES[i].id} .section-label`)).toHaveText(SECCIONES[i].etiqueta);
    const h2 = page.locator(`#${SECCIONES[i].id} > h2`);
    if (SECCIONES[i].h2) await expect(h2).toHaveText(SECCIONES[i].h2);
    else await expect(h2).toHaveCount(0);
  }

  for (let i = 0; i < MENU.length; i++) {
    await page.locator('nav[aria-label="Menú principal"] a').nth(i).click();
    await asentar(page);
    await expect(page).toHaveURL(new RegExp(`${HASHES[i]}$`));
    expect(await esVisible(page.locator(`#${SECCIONES[i].id}`))).toBe(true);
  }
});

// ---------------------------------------------------------------------------
// QA-2. Presentación de la coordinadora
// ---------------------------------------------------------------------------
test('QA-2 presentación de la coordinadora', async ({ page }) => {
  await abrir(page, '/', { width: 1280, height: 720 });
  await expect(page.locator('.bio-intro')).toHaveText('Hola, ¿cómo estás? Me presento y te cuento: soy Agustina');
  const parrafos = page.locator('.bio-content p');
  await expect(parrafos).toHaveCount(5);
  expect(await parrafos.nth(0).innerText()).toContain('Leo desde los cinco años');
  expect(await parrafos.nth(1).innerText()).toContain('Soy profesora de nivel inicial');
  await expect(parrafos.nth(2).locator('strong')).toHaveText('Ágatha Gatillo');
  expect(await parrafos.nth(3).innerText()).toContain('Este proyecto nace de ese lugar');
  expect(await parrafos.nth(4).innerText()).toContain('Me interesa lo intergeneracional');
  await expect(page.locator('.bio-highlight')).toHaveText(
    'Un espacio habitable. Para quedarse un rato. Y ver qué pasa con las palabras cuando se las deja un poco en libertad.',
  );
});

// ---------------------------------------------------------------------------
// QA-3. Barra compacta en escritorio
// ---------------------------------------------------------------------------
test('QA-3 barra compacta en escritorio', async ({ page }) => {
  await abrir(page, '/', { width: 1280, height: 720 });
  await expect(page.locator('#main-hero')).not.toHaveClass(/compacto/);

  await scrollHero(page, 9);
  const hero = page.locator('#main-hero');
  await expect(hero).toHaveClass(/compacto/);
  expect(await hero.evaluate((el) => getComputedStyle(el).position)).toBe('fixed');
  expect(await hero.evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(0);
  expect(await esVisible(page.locator('#main-hero img'))).toBe(true);
  expect(await esVisible(page.locator('h1'))).toBe(true);
  for (const enlace of await page.locator('nav[aria-label="Menú principal"] a').all()) {
    expect(await esVisible(enlace)).toBe(true);
  }

  await scrollHero(page, 10);
  await expect(hero).not.toHaveClass(/compacto/);
  await scrollTop(page);
  await expect(hero).not.toHaveClass(/compacto/);

  await page.setViewportSize({ width: 768, height: 720 });
  await scrollTop(page);
  await scrollHero(page, 9);
  await expect(hero).toHaveClass(/compacto/);
  expect(await esVisible(page.locator('#main-hero img'))).toBe(true);
  expect(await esVisible(page.locator('h1'))).toBe(true);
  for (const enlace of await page.locator('nav[aria-label="Menú principal"] a').all()) {
    expect(await esVisible(enlace)).toBe(true);
  }
  expect(await esVisible(page.locator('[aria-label="Abrir menú de navegación"]'))).toBe(false);
});

// ---------------------------------------------------------------------------
// QA-4. Menú móvil
// ---------------------------------------------------------------------------
async function comprobarPanelMovil(page: Page, ancho: number, conBoton: boolean): Promise<void> {
  await abrir(page, '/', { width: ancho, height: 720 });
  expect(await esVisible(page.locator('#main-hero img'))).toBe(true);
  expect(await esVisible(page.locator('h1'))).toBe(true);
  expect(await esVisible(page.locator('nav[aria-label="Menú principal"]'))).toBe(conBoton ? false : true);

  await scrollHero(page, 5);
  await expect(page.locator('#main-hero')).toHaveClass(/compacto/);
  const boton = page.locator('[aria-label="Abrir menú de navegación"]');
  expect(await esVisible(boton)).toBe(conBoton);

  if (!conBoton) {
    for (const enlace of await page.locator('nav[aria-label="Menú principal"] a').all()) {
      expect(await esVisible(enlace)).toBe(true);
    }
    return;
  }

  await boton.click();
  await asentar(page);
  const nav = page.locator('nav[aria-label="Menú principal"]');
  expect(await esVisible(nav)).toBe(true);
  await expect(nav.locator('a')).toHaveText(MENU);
  const velo = await page.locator('.menu-overlay').evaluate((el) => {
    const cs = getComputedStyle(el);
    return cs.visibility === 'visible' && Number(cs.opacity) > 0;
  });
  expect(velo).toBe(true);

  await nav.getByText('Registros', { exact: true }).click();
  await asentar(page);
  await expect(page).toHaveURL(/#registros$/);
  expect(await esVisible(nav)).toBe(false);
  expect(await page.locator('.menu-overlay').evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden');

  await boton.click();
  await asentar(page);
  await page.mouse.click(6, 360);
  await asentar(page);
  expect(await esVisible(nav)).toBe(false);
  expect(await page.locator('.menu-overlay').evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden');

  await scrollTop(page);
  await expect(page.locator('#main-hero')).not.toHaveClass(/compacto/);
}

test('QA-4 menú móvil', async ({ page }) => {
  await comprobarPanelMovil(page, 360, true);
  await comprobarPanelMovil(page, 767, true);
  await comprobarPanelMovil(page, 768, false);
});

// ---------------------------------------------------------------------------
// QA-5. Sección activa y dirección
// ---------------------------------------------------------------------------
test('QA-5 sección activa y dirección', async ({ page }) => {
  await abrir(page, '/', { width: 1280, height: 720 });
  const historial = await page.evaluate(() => history.length);
  for (let i = 0; i < SECCIONES.length; i++) {
    await scrollSeccion(page, SECCIONES[i].id);
    await expect(page).toHaveURL(new RegExp(`${HASHES[i]}$`));
    const activos = await page.locator('nav[aria-label="Menú principal"] a.active').allTextContents();
    expect(activos).toEqual([MENU[i]]);
  }
  expect(await page.evaluate(() => history.length)).toBe(historial);
  await page.goBack();
  const url = page.url();
  expect(['#coordinacion', '#registros', '#preguntas', '#encuentros'].some((hash) => url.endsWith(hash))).toBe(false);
});

// ---------------------------------------------------------------------------
// QA-6. Galería y visor
// ---------------------------------------------------------------------------
test('QA-6 galería y visor', async ({ page }) => {
  await abrir(page, '/', { width: 1280, height: 720 });
  await scrollSeccion(page, 'registros');
  const fotos = page.locator('#registros .foto-item img');
  await expect(fotos).toHaveCount(9);
  const fuentes = await fotos.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')));
  expect(fuentes[0]).toContain('whatsapp-image-2026-05-16-at-7-52-07-pm--2--1778982103284.webp');
  expect(fuentes[8]).toBe('/photos/070eb5d2d61f.webp');

  const primera = fotos.first();
  const filtroAntes = await primera.evaluate((el) => getComputedStyle(el).filter);
  await primera.hover();
  await page.waitForTimeout(500);
  expect(await primera.evaluate((el) => getComputedStyle(el).filter)).not.toBe(filtroAntes);

  const abrirVisor = async () => {
    await primera.click();
    await asentar(page);
    const dlg = page.locator('#visualizador');
    await expect(dlg).toHaveClass(/activo/);
    await expect(dlg).toHaveAttribute('role', 'dialog');
    await expect(dlg).toHaveAttribute('aria-modal', 'true');
    await expect(dlg).toHaveAttribute('aria-label', 'Visualizador de imagen');
    expect(await esVisible(dlg.locator('img'))).toBe(true);
    expect(await dlg.locator('img').getAttribute('src')).toBe(new URL(fuentes[0]!, page.url()).href);
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden');
  };
  const cerrarVisor = async () => {
    await expect(page.locator('#visualizador')).not.toHaveClass(/activo/);
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden');
  };

  await abrirVisor();
  const dlg = page.locator('#visualizador');
  await dlg.locator('img').click();
  await expect(dlg).toHaveClass(/activo/);
  await page.mouse.click(4, 4);
  await cerrarVisor();

  await abrirVisor();
  const cerrar = dlg.locator('.cerrar');
  await expect(cerrar).toHaveAttribute('title', 'Cerrar');
  await cerrar.hover();
  await expect(cerrar).toBeVisible();
  await cerrar.click();
  await cerrarVisor();

  await abrirVisor();
  await page.keyboard.press('Escape');
  await cerrarVisor();
});

test('QA-6 galería sin fotos', async ({ page }) => {
  const baseURL = await servirFixture({ ...fixtureBase(), fotos: [] });
  await abrir(page, `${baseURL}/`, { width: 1280, height: 720 });
  const fotos = page.locator('#registros .foto-item img');
  await expect(fotos).toHaveCount(4);
  const fuentes = await fotos.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')));
  expect(fuentes.every((f) => f?.startsWith('https://images.unsplash.com/'))).toBe(true);
});

// ---------------------------------------------------------------------------
// QA-7. Dudas
// ---------------------------------------------------------------------------
test('QA-7 dudas', async ({ page }) => {
  await abrir(page, '/', { width: 1280, height: 720 });
  const dudas = page.locator('#preguntas details');
  await expect(dudas).toHaveCount(6);
  expect(await dudas.evaluateAll((ds) => ds.map((d) => d.open))).toEqual([false, false, false, false, false, false]);
  const preguntas = await dudas.locator('.faq-pregunta').allTextContents();
  expect(preguntas[0]).toBe('¿Hace falta experiencia previa o leer mucho?');
  expect(preguntas[5]).toBe('¿Hay que anotarse previamente? ¿Puedo ir más de una vez?');
  await dudas.nth(0).locator('summary').click();
  expect(await dudas.nth(0).evaluate((d) => d.open)).toBe(true);
  expect(await dudas.nth(0).locator('.faq-respuesta').innerText()).not.toBe('');
  await dudas.nth(1).locator('summary').click();
  expect(await dudas.nth(0).evaluate((d) => d.open)).toBe(false);
  expect(await dudas.nth(1).evaluate((d) => d.open)).toBe(true);
});

// ---------------------------------------------------------------------------
// QA-8. Encuentros e inscripción
// ---------------------------------------------------------------------------
test('QA-8 encuentros sin sedes y tarjeta de inscripción', async ({ context, page }) => {
  await context.route('https://forms.gle/**', (ruta) => ruta.fulfill({ status: 200, contentType: 'text/html', body: 'Formulario' }));
  await abrir(page, '/', { width: 1280, height: 720 });
  await scrollSeccion(page, 'encuentros');
  await expect(page.locator('#encuentros .section-label')).toHaveText('04 · Encuentros');
  await expect(page.locator('#encuentros h2')).toHaveText('Dónde nos juntamos');
  await expect(page.locator('#encuentros .grid-sedes .card')).toHaveCount(0);
  const tarjeta = page.locator('#encuentros .card-destacada');
  await expect(tarjeta.locator('h3')).toHaveText('Inscripción y Aranceles');
  await expect(tarjeta).toContainText('$10.000 por encuentro');
  await expect(tarjeta).toContainText('(incluye todos los materiales + un recuerdo del evento)');
  const enlace = tarjeta.locator('a.btn-inscripcion');
  await expect(enlace).toHaveText('Formulario de inscripción');
  await expect(enlace).toHaveAttribute('href', 'https://forms.gle/thogYscac6xLTfNZ7');
  await expect(enlace).toHaveAttribute('target', '_blank');
  const [popup] = await Promise.all([page.waitForEvent('popup'), enlace.click()]);
  expect(popup.url()).toBe('https://forms.gle/thogYscac6xLTfNZ7');
  await popup.close();
});

test('QA-8 encuentros cargados desde el admin', async ({ context, page }) => {
  await context.route('https://www.instagram.com/**', (ruta) => ruta.fulfill({ status: 200, contentType: 'text/html', body: 'Instagram' }));
  await context.route('https://instagram.com/**', (ruta) => ruta.fulfill({ status: 200, contentType: 'text/html', body: 'Instagram' }));
  const fixture: Fixture = {
    ...fixtureBase(),
    encuentros: [
      encuentroDe('Sede Berisso', { orden: 2, dia: 'Domingos', horario: '10 a 12 hs', direccion: 'Calle 9 n° 123' }),
      encuentroDe('Casa Central', { orden: 1, dia: 'Sábados', horario: '16 a 18 hs', direccion: 'Calle 12 n° 345' }),
    ],
  };
  const baseURL = await servirFixture(fixture);
  await abrir(page, `${baseURL}/`, { width: 1280, height: 720 });
  await scrollSeccion(page, 'encuentros');
  const tarjetas = page.locator('#encuentros .grid-sedes .card');
  await expect(tarjetas).toHaveCount(2);
  await expect(tarjetas.nth(0).locator('h3')).toHaveText('Casa Central');
  await expect(tarjetas.nth(1).locator('h3')).toHaveText('Sede Berisso');
  const primera = tarjetas.nth(0);
  await expect(primera.locator('iframe')).toHaveAttribute('src', fixture.encuentros![1].map_iframe);
  await expect(primera.locator('.card-data')).toContainText('Sábados');
  await expect(primera.locator('.card-data')).toContainText('16 a 18 hs');
  await expect(primera.locator('.card-data')).toContainText('Calle 12 n° 345');
  const instagram = primera.locator('a.sede-instagram');
  await expect(instagram).toHaveAttribute('href', fixture.encuentros![1].instagram_url);
  await expect(instagram).toHaveAttribute('target', '_blank');
  const [popup] = await Promise.all([page.waitForEvent('popup'), instagram.click()]);
  expect(popup.url()).toBe(fixture.encuentros![1].instagram_url);
  await popup.close();
});

// ---------------------------------------------------------------------------
// QA-9. Reseñas
// ---------------------------------------------------------------------------
async function comprobarBucle(page: Page, cantidad: number): Promise<void> {
  await scrollSeccion(page, 'comunidad');
  const { inicio, fin } = await cicloResenas(page, cantidad);
  // Al terminar el ciclo, el segundo juego ocupa el lugar del primero: la
  // tarjeta n+1 queda donde estaba la 1, sin hueco ni salto visible.
  for (let i = 0; i < cantidad; i++) {
    expect(Math.abs(fin[i + cantidad] - inicio[i])).toBeLessThan(2);
  }
}

test('QA-9 reseñas y bucle con tres elementos', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await abrir(page, '/', { width: 1280, height: 720 });
  await scrollSeccion(page, 'comunidad');
  const tarjetas = page.locator('.resena-card');
  await expect(tarjetas).toHaveCount(6);
  await expect(page.locator('#comunidad .resenas-container')).toHaveAttribute('aria-live', 'polite');
  const textos = await page.locator('.resena-autor').allTextContents();
  expect(textos.slice(0, 3)).toEqual(['✦ Javier, 45 años', '✦ Lucía, 38 años', '✦ Marcos, 68 años']);
  await expect(page.locator('.resena-card').first()).toContainText('Acá nadie te corrige con el lápiz rojo.');

  const antes = await posicionPista(page);
  await page.clock.runFor('00:05');
  await avanzarPista(page, 5);
  expect(await posicionPista(page)).toBeLessThan(antes);

  await hoverPista(page);
  const pausada = await page.locator('.resenas-track').evaluate((el) =>
    el.getAnimations({ subtree: true }).filter((a) => a.playState === 'paused').length);
  expect(pausada).toBeGreaterThan(0);
  const quieto = await posicionPista(page);
  await page.clock.runFor('00:05');
  await avanzarPista(page, 5).catch(() => undefined);
  expect(await posicionPista(page)).toBe(quieto);
  await page.mouse.move(2, 2);
  await avanzarPista(page, 5);
  expect(await posicionPista(page)).toBeLessThan(quieto);

  await comprobarBucle(page, 3);
});

for (const cantidad of [1, 5, 8]) {
  test(`QA-9 bucle con ${cantidad} reseñas`, async ({ page }) => {
    const autores = Array.from({ length: cantidad }, (_, i) => ({
      autor: `Autora ${i + 1}`, body: `Reseña ${i + 1}.`,
    }));
    const baseURL = await servirFixture({ ...fixtureBase(), comunidad: autores });
    await abrir(page, `${baseURL}/`, { width: 1280, height: 720 });
    await comprobarBucle(page, cantidad);
  });
}

// ---------------------------------------------------------------------------
// QA-10. Pie de página
// ---------------------------------------------------------------------------
test('QA-10 pie de página', async ({ context, page }) => {
  await context.route('https://www.instagram.com/**', (ruta) => ruta.fulfill({ status: 200, contentType: 'text/html', body: 'Instagram' }));
  await context.route('https://instagram.com/**', (ruta) => ruta.fulfill({ status: 200, contentType: 'text/html', body: 'Instagram' }));
  await abrir(page, '/', { width: 1280, height: 720 });
  await scrollBottom(page);
  const pie = page.locator('.site-footer');
  await expect(pie).toContainText('Mate, Tinta');
  await expect(pie).toContainText('y Disparate');
  await expect(pie).toContainText('LA PLATA · BERISSO · 2026');
  const enlace = pie.locator('a.instagram-link');
  await expect(enlace).toContainText('@mate.tinta.disparate');
  await expect(enlace).toHaveAttribute('href', 'https://instagram.com/mate.tinta.disparate');
  await expect(enlace).toHaveAttribute('target', '_blank');
  const [popup] = await Promise.all([page.waitForEvent('popup'), enlace.click()]);
  expect(popup.url()).toBe('https://instagram.com/mate.tinta.disparate');
  await popup.close();
});

// ---------------------------------------------------------------------------
// QA-11. Aspecto visual
// ---------------------------------------------------------------------------
test('QA-11 aspecto visual en cinco anchos', async ({ page }) => {
  const crema = [240, 235, 216];
  const verde = [45, 74, 45];
  const mostaza = [201, 146, 42];
  const oscuro = [26, 46, 26];
  for (const ancho of [360, 768, 1024, 1280, 1440]) {
    await abrir(page, '/', { width: ancho, height: 800 });
    await anchoSinDesborde(page);
    expect(await rgbDe(page, 'body')).toEqual(crema);
    expect(await rgbDe(page, '#main-hero')).toEqual(verde);
    expect(await rgbDe(page, 'body', 'color')).toEqual(oscuro);
    const acento = await page.locator('.section-label').first().evaluate((el) =>
      getComputedStyle(el, '::before').backgroundColor);
    expect(acento).toContain('201, 146, 42');

    for (const seccion of SECCIONES) {
      const medida = await page.locator(`#${seccion.id} .section-label`).evaluate((el) => {
        const rgba = (s: string) => {
          const m = s.match(/rgba?\(([^)]+)\)/);
          if (!m) return null;
          const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
          return { rgb: p.slice(0, 3), a: p[3] ?? 1 };
        };
        const lum = (rgb: number[]) => {
          const f = (v: number) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
          return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
        };
        const capas: ReturnType<typeof rgba>[] = [];
        for (let e: Element | null = el; e; e = e.parentElement) {
          const c = rgba(getComputedStyle(e).backgroundColor);
          if (c && c.a > 0) { capas.push(c); if (c.a === 1) break; }
        }
        let base = [255, 255, 255];
        for (const c of capas.reverse()) base = base.map((v, i) => c!.rgb[i] * c!.a + v * (1 - c!.a));
        const color = rgba(getComputedStyle(el).color)!;
        const x = lum(color.rgb), y = lum(base);
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      });
      expect(medida).toBeGreaterThanOrEqual(4.5);
    }

    const textos = await page.locator('.bio-content p, .faq-respuesta p, .resena-texto p').evaluateAll((els) =>
      els.map((el) => {
        const sonda = document.createElement('span');
        sonda.style.cssText = 'display:inline-block;width:1ch;position:absolute;visibility:hidden';
        el.appendChild(sonda);
        const ch = sonda.getBoundingClientRect().width;
        sonda.remove();
        return { size: parseFloat(getComputedStyle(el).fontSize), caracteres: el.getBoundingClientRect().width / ch };
      }));
    expect(textos.length).toBeGreaterThan(0);
    for (const t of textos) {
      expect(t.size).toBeGreaterThanOrEqual(16);
      expect(t.caracteres).toBeLessThanOrEqual(75);
    }

    const espaciado = await page.locator('section[id]').evaluateAll((secciones) =>
      secciones.map((s) => [getComputedStyle(s).paddingTop, getComputedStyle(s).paddingBottom]));
    expect(new Set(espaciado.map((p) => p.join('/'))).size).toBe(1);

    const tamanos = await page.evaluate(() => ({
      h1: parseFloat(getComputedStyle(document.querySelector('h1')!).fontSize),
      h2: parseFloat(getComputedStyle(document.querySelector('h2')!).fontSize),
      h3: parseFloat(getComputedStyle(document.querySelector('.card-destacada h3')!).fontSize),
      cuerpo: parseFloat(getComputedStyle(document.body).fontSize),
    }));
    expect(tamanos.h1).toBeGreaterThan(tamanos.h2);
    expect(tamanos.h2).toBeGreaterThan(tamanos.h3);
    expect(tamanos.h3).toBeGreaterThan(tamanos.cuerpo);

    await scrollHero(page, 5);
    expect(await rgbDe(page, '#main-hero')).toEqual(verde);
    if (ancho === 360) {
      await page.locator('[aria-label="Abrir menú de navegación"]').click();
      expect(await rgbDe(page, 'nav[aria-label="Menú principal"]')).toEqual(verde);
    }
    expect(await page.locator('nav[aria-label="Menú principal"] a').allTextContents()).toEqual(MENU);
    const etiquetas = await page.locator('section[id] .section-label').allTextContents();
    expect(etiquetas).toEqual(SECCIONES.map((s) => s.etiqueta));
    expect(await page.locator('.arancel-texto strong').evaluate((el) => getComputedStyle(el).color))
      .toContain('201, 146, 42');
  }
});

// ---------------------------------------------------------------------------
// QA-12. Administrador
// ---------------------------------------------------------------------------
test('QA-12 administrador', async ({ context, page }) => {
  const mundo = await instalarMundoAdmin(context);
  try {
    await abrir(page, 'https://disparate.com.ar/admin/');
    await expect(page).toHaveTitle('Content Manager');
    await expect(page.getByText('Iniciar sesión con GitHub', { exact: false })).toBeVisible();

    await mundo.iniciarSesion(page);
    await expect(page.getByText('Dudas frecuentes', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Sedes y encuentros', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Comunidad', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Medios', { exact: true }).first()).toBeVisible();

    const formularios = [
      { coleccion: 'Dudas frecuentes', campos: ['Pregunta', 'Orden', 'Respuesta'] },
      { coleccion: 'Sedes y encuentros', campos: ['Nombre', 'Día', 'Horario', 'Dirección', 'Usuario de Instagram', 'URL de Instagram', 'URL del mapa embebido', 'Orden'] },
      { coleccion: 'Comunidad', campos: ['Autor', 'Reseña'] },
    ];
    for (const { coleccion, campos } of formularios) {
      await page.getByText(coleccion, { exact: true }).first().click();
      await page.getByRole('link', { name: /^Nuev[oa] / }).first().click();
      const etiquetas = await page.locator('label').evaluateAll((els) => els.map((e) => e.textContent?.trim().replace(/\s+/g, ' ') ?? ''));
      for (const campo of campos) expect(etiquetas).toContain(campo);
      if (campos.includes('Orden')) {
        await expect(page.locator('input[type="number"]').first()).toHaveValue('0');
      }
      await page.getByText('←', { exact: true }).first().click().catch(async () => { await page.goBack(); });
    }

    await page.getByText('Medios', { exact: true }).first().click();
    await page.locator('input[type="file"]').setInputFiles({ name: 'qa-foto.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') });
    await page.waitForTimeout(3000);
    await expect(page.getByText('qa-foto.png', { exact: false }).first()).toBeVisible({ timeout: 20_000 });
    await page.goto('https://github.com/reimonlp/mate-tinta-disparate/tree/main/public/photos');
    await expect(page.getByText('public/photos/qa-foto.png')).toBeVisible();
  } finally {
    mundo.cerrar();
  }
});

// ---------------------------------------------------------------------------
// QA-13. Ingreso al administrador (ventana emergente)
// ---------------------------------------------------------------------------
test('QA-13 ingreso con ventana emergente', async ({ context, browser, page }) => {
  const mundo = await instalarMundoAdmin(context);
  try {
    await abrir(page, 'https://disparate.com.ar/admin/');
    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByText('Iniciar sesión con GitHub', { exact: false }).first().click(),
    ]);
    expect(popup.url()).toContain('mate-tinta-disparate-cms-auth.reimon87.workers.dev/auth');
    await expect(popup.getByRole('heading', { name: /Autorizar a Decap CMS en GitHub/ })).toBeVisible();

    await popup.getByRole('link', { name: 'Autorizar', exact: true }).click();
    await popup.waitForClose?.({ timeout: 10_000 }).catch(() => undefined);
    await expect(page.getByText('Dudas frecuentes', { exact: true }).first()).toBeVisible({ timeout: 30_000 });
    expect(mundo.cuerpoCallback).toContain('Volvé a la pestaña del administrador.');
    expect(mundo.cuerpoCallback).toContain('authorization:github:success');

    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await expect(page.getByText('Iniciar sesión con GitHub', { exact: false })).toBeVisible();
    const [popup2] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByText('Iniciar sesión con GitHub', { exact: false }).first().click(),
    ]);
    await popup2.getByRole('link', { name: 'Rechazar', exact: true }).click();
    await popup2.waitForClose?.({ timeout: 10_000 }).catch(() => undefined);
    expect(mundo.cuerpoCallback).toContain('access_denied');
    await expect(page.getByText('Iniciar sesión con GitHub', { exact: false })).toBeVisible();

    const otra = await browser.newPage();
    await otra.route('**/*', (ruta) => {
      const host = new URL(ruta.request().url()).hostname;
      if (host === 'mate-tinta-disparate-cms-auth.reimon87.workers.dev') return ruta.continue();
      return ruta.abort();
    });
    await otra.goto('https://mate-tinta-disparate-cms-auth.reimon87.workers.dev/otra');
    await expect(otra.locator('body')).toHaveText('Mate Tinta Disparate CMS OAuth proxy. Use /auth.');
    await otra.close();
  } finally {
    mundo.cerrar();
  }
});

// ---------------------------------------------------------------------------
// QA-14. Del administrador al sitio publicado
// ---------------------------------------------------------------------------
async function publicarDuda(page: Page, pregunta: string, respuesta: string, orden: string): Promise<void> {
  await page.getByText('Dudas frecuentes', { exact: true }).first().click();
  await page.getByRole('link', { name: /Nuevo Duda/ }).first().click();
  await page.getByLabel('Pregunta', { exact: true }).fill(pregunta);
  await page.getByLabel('Orden', { exact: true }).fill(orden);
  await page.locator('[contenteditable="true"]').first().click();
  await page.keyboard.type(respuesta);
  await page.getByText('Publicar', { exact: true }).first().click();
  await page.getByText('Publicar ahora', { exact: true }).click();
  await expect(page.getByText('CAMBIOS GUARDADOS', { exact: false }).first()).toBeVisible({ timeout: 30_000 });
}

test('QA-14 del administrador al sitio publicado', async ({ context, browser, page }) => {
  const mundo = await instalarMundoAdmin(context, 4421);
  try {
    await abrir(page, 'https://disparate.com.ar/admin/');
    await mundo.iniciarSesion(page);

    await publicarDuda(page, 'Duda QA nueva', 'Respuesta de QA', '7');
    await page.goto('https://github.com/reimonlp/mate-tinta-disparate/commits/main');
    await expect(page.locator('li', { hasText: 'CMS: crear Duda "duda-qa-nueva"' })).toBeVisible();
    await page.goto('https://github.com/reimonlp/mate-tinta-disparate/actions');
    await expect(page.locator('#workflows')).toContainText('Deploy to GitHub Pages');
    await expect(page.locator('#workflows')).toContainText('job deploy');
    await mundo.redeploy();

    await expect.poll(async () => {
      await page.goto('https://disparate.com.ar/');
      return page.locator('#preguntas').innerText();
    }, { timeout: 30_000, message: 'El sitio publicado no refleja la duda creada' }).toContain('Duda QA nueva');
    await scrollSeccion(page, 'preguntas');

    await page.goto('https://disparate.com.ar/admin/');
    await page.getByText('Dudas frecuentes', { exact: true }).first().click();
    await page.getByText('Duda QA nueva', { exact: true }).first().click();
    await page.getByLabel('Pregunta', { exact: true }).fill('Duda QA editada');
    await page.getByText('Publicar', { exact: true }).first().click();
    await page.getByText('Publicar ahora', { exact: true }).click();
    await expect(page.getByText('CAMBIOS GUARDADOS', { exact: false }).first()).toBeVisible({ timeout: 30_000 });
    await page.goto('https://github.com/reimonlp/mate-tinta-disparate/commits/main');
    await expect(page.locator('li', { hasText: /^CMS: editar Duda/ })).toBeVisible();
    await mundo.redeploy();

    await expect.poll(async () => {
      await page.goto('https://disparate.com.ar/');
      return page.locator('main').innerText();
    }, { timeout: 30_000 }).toContain('Duda QA editada');
    await scrollSeccion(page, 'preguntas');

    await page.goto('https://disparate.com.ar/admin/');
    await page.getByText('Dudas frecuentes', { exact: true }).first().click();
    await page.getByText('Duda QA editada', { exact: true }).first().click();
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Eliminar entrada' }).click();
    await page.getByText('Eliminar y publicar', { exact: false }).first().click({ timeout: 3000 }).catch(() => undefined);
    await page.goto('https://github.com/reimonlp/mate-tinta-disparate/commits/main');
    await expect(page.locator('li', { hasText: /^CMS: eliminar Duda/ })).toBeVisible();
    await mundo.redeploy();

    await expect.poll(async () => {
      await page.goto('https://disparate.com.ar/');
      return page.locator('main').innerText();
    }, { timeout: 30_000 }).not.toContain('Duda QA');
    await scrollSeccion(page, 'preguntas');

    await page.goto('https://disparate.com.ar/admin/');
    await page.getByText('Medios', { exact: true }).first().click();
    await page.locator('input[type="file"]').setInputFiles({ name: 'foto-qa.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') });
    await page.waitForTimeout(3000);
    const commitsFoto = await context.newPage();
    await commitsFoto.goto('https://github.com/reimonlp/mate-tinta-disparate/commits/main');
    await expect(commitsFoto.locator('li', { hasText: 'CMS: subir imagen "public/photos/foto-qa.png"' })).toBeVisible();
    await commitsFoto.close();
    await mundo.redeploy();
    const publicada = await context.newPage();
    await expect.poll(async () => {
      await publicada.goto('https://disparate.com.ar/');
      return publicada.locator('#registros img[src="/photos/foto-qa.png"]').count();
    }, { timeout: 30_000 }).toBe(1);
    await publicada.close();

    // La galería ya muestra la foto; el admin sigue abierto con la biblioteca.
    await expect(page.getByText('foto-qa.png', { exact: false }).first()).toBeVisible();
    const eliminar = page.getByRole('button', { name: 'Eliminar selección' });
    await expect(eliminar).toBeEnabled({ timeout: 10_000 });
    page.once('dialog', (dialog) => dialog.accept());
    await eliminar.click();
    await page.getByText('Eliminar y publicar', { exact: false }).first().click({ timeout: 3000 }).catch(() => undefined);
    const commitsBorrado = await context.newPage();
    await commitsBorrado.goto('https://github.com/reimonlp/mate-tinta-disparate/commits/main');
    await expect(commitsBorrado.locator('li', { hasText: 'CMS: eliminar imagen "public/photos/foto-qa.png"' })).toBeVisible();
    await commitsBorrado.close();
    await mundo.redeploy();
    const sinFoto = await context.newPage();
    await expect.poll(async () => {
      await sinFoto.goto('https://disparate.com.ar/');
      return sinFoto.locator('#registros img[src="/photos/foto-qa.png"]').count();
    }, { timeout: 30_000 }).toBe(0);
    await sinFoto.close();

    await page.goto('https://disparate.com.ar/');
    await expect(page).toHaveTitle('Mate, Tinta y Disparate — Encuentros de Lectura y Escritura');
    const contextoHttp = await browser.newContext({ ignoreHTTPSErrors: true });
    const http = await contextoHttp.newPage();
    await http.route(/^http:\/\/disparate\.com\.ar\//, (ruta) =>
      ruta.fulfill({ status: 301, headers: { location: 'https://disparate.com.ar/' } }));
    await http.route(/^https:\/\/disparate\.com\.ar\//, (ruta) =>
      ruta.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Mate, Tinta y Disparate — Encuentros de Lectura y Escritura</title>' }));
    await http.goto('http://disparate.com.ar/');
    expect(http.url()).toMatch(/^https:\/\/disparate\.com\.ar\//);
    await http.close();
    await contextoHttp.close();
  } finally {
    mundo.cerrar();
  }
});
