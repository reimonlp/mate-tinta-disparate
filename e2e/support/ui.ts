// Acciones y observaciones de la interfaz: todo lo que hace el spec es lo que
// haría una persona (scroll, clicks, teclado) o lo que puede ver en pantalla.
import { expect, type Locator, type Page } from 'playwright/test';

export type Tamano = { width: number; height: number };

const ESPERA_LARGA = 700;

export async function asentar(page: Page): Promise<void> {
  // Dos frames para los observers y tiempo para las transiciones finitas.
  await page.evaluate(() => new Promise<void>((resuelto) => {
    const t = setTimeout(resuelto, 500);
    requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); resuelto(); }));
  }));
  await page.waitForTimeout(450);
}

/** Bloquea todo lo externo; each test registra después las rutas que necesita. */
export async function sinRedExterna(page: Page): Promise<void> {
  await page.route('**/*', (ruta) => {
    const url = new URL(ruta.request().url());
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return ruta.continue();
    return ruta.abort();
  });
}

export async function abrir(page: Page, url = '/', viewport?: Tamano): Promise<void> {
  if (viewport) await page.setViewportSize(viewport);
  await page.goto(url, { waitUntil: 'load' });
  await asentar(page);
}

export async function scrollHero(page: Page, porcentajeVisible: number): Promise<void> {
  const alto = await page.locator('.hero-placeholder').evaluate((el) => el.getBoundingClientRect().height);
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), alto * (1 - porcentajeVisible / 100));
  await asentar(page);
}

export async function scrollTop(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await asentar(page);
}

export async function scrollSeccion(page: Page, id: string): Promise<void> {
  await page.evaluate((identificador) => {
    const seccion = document.getElementById(identificador);
    if (!seccion) throw new Error(`No hay sección ${identificador}`);
    const r = seccion.getBoundingClientRect();
    const y = window.scrollY + r.top + r.height / 2 - window.innerHeight / 2;
    window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
  }, id);
  await asentar(page);
}

export async function scrollBottom(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await asentar(page);
}

export async function esVisible(locator: Locator): Promise<boolean> {
  return locator.evaluate((el) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return cs.display !== 'none' && cs.visibility === 'visible' && Number(cs.opacity) > 0
      && r.width > 0 && r.height > 0 && r.right > 0 && r.left < window.innerWidth
      && r.bottom > 0 && r.top < window.innerHeight;
  });
}

export async function rgbDe(page: Page, selector: string, propiedad: 'backgroundColor' | 'color' = 'backgroundColor'): Promise<number[]> {
  return page.evaluate(({ selector: s, propiedad: p }) => {
    const el = document.querySelector(s);
    if (!el) throw new Error(`No hay elemento ${s}`);
    if (p === 'color') {
      const m = getComputedStyle(el).color.match(/rgba?\(([^)]+)\)/);
      if (!m) throw new Error('Color no legible');
      return m[1].split(/[ ,/]+/).filter(Boolean).slice(0, 3).map(Number);
    }
    const capas: { r: number; g: number; b: number; a: number }[] = [];
    for (let e: Element | null = el; e; e = e.parentElement) {
      const m = getComputedStyle(e).backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (m) {
        const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
        const c = { r: v[0], g: v[1], b: v[2], a: v[3] ?? 1 };
        if (c.a > 0) {
          capas.push(c);
          if (c.a === 1) break;
        }
      }
    }
    let base = { r: 255, g: 255, b: 255 };
    for (const c of capas.reverse()) base = {
      r: c.r * c.a + base.r * (1 - c.a),
      g: c.g * c.a + base.g * (1 - c.a),
      b: c.b * c.a + base.b * (1 - c.a),
    };
    return [Math.round(base.r), Math.round(base.g), Math.round(base.b)];
  }, { selector, propiedad });
}

export async function anchoSinDesborde(page: Page): Promise<void> {
  const medida = await page.evaluate(() => ({
    ventana: window.innerWidth,
    documento: document.documentElement.scrollWidth,
    cuerpo: document.body.scrollWidth,
  }));
  expect(medida.documento).toBeLessThanOrEqual(medida.ventana);
  expect(medida.cuerpo).toBeLessThanOrEqual(medida.ventana);
}

/** Hace avanzar la línea de tiempo de las animaciones infinitas (el reloj de
 *  Playwright controla Date/timers; la pista se mide en el timeline de la Web
 *  Animations API, que es lo que ve el visitante). */
export async function avanzarPista(page: Page, segundos: number): Promise<void> {
  const antes = await posicionPista(page);
  await page.evaluate((s) => {
    for (const a of document.getAnimations({ subtree: true })) {
      const t = a.effect && 'getComputedTiming' in a.effect ? a.effect.getComputedTiming() : null;
      if (t && t.iterations === Infinity && a.playState === 'running') a.currentTime = Number(a.currentTime) + s * 1000;
    }
  }, segundos);
  const despues = await posicionPista(page);
  if (despues >= antes) throw new Error(`La pista no se movió hacia la izquierda: ${antes} → ${despues}`);
}

export async function posicionPista(page: Page): Promise<number> {
  return page.locator('.resena-card').first().evaluate((el) => el.getBoundingClientRect().left);
}

/** La pista se mueve sin parar: Playwright no puede hacer hover porque nunca está "estable". */
export async function hoverPista(page: Page): Promise<void> {
  const punto = await page.locator('.resenas-track').evaluate((el) => {
    const r = el.getBoundingClientRect();
    return {
      x: Math.min(Math.max(r.left + 20, 5), window.innerWidth - 5),
      y: Math.min(Math.max(r.top + Math.min(60, r.height / 2), 5), window.innerHeight - 5),
    };
  });
  await page.mouse.move(punto.x, punto.y);
  await page.waitForTimeout(120);
}

export async function cicloResenas(page: Page, cantidad: number): Promise<{ fin: number[]; inicio: number[] }> {
  return page.evaluate((n) => {
    const pista = document.querySelector<HTMLElement>('.resenas-track');
    if (!pista) throw new Error('No hay pista de reseñas');
    pista.scrollIntoView({ block: 'center', behavior: 'instant' });
    const tarjetas = [...pista.querySelectorAll<HTMLElement>('.resena-card')];
    if (tarjetas.length !== n * 2) throw new Error(`Se esperaban ${n * 2} tarjetas y hay ${tarjetas.length}`);
    const animaciones = pista.getAnimations({ subtree: true }).filter((a) => {
      const t = a.effect && 'getComputedTiming' in a.effect ? a.effect.getComputedTiming() : null;
      return t && t.iterations === Infinity;
    });
    if (animaciones.length === 0) throw new Error('La pista no tiene animación infinita');
    const posiciones = () => tarjetas.map((t) => t.getBoundingClientRect().left);
    for (const a of animaciones) { a.pause(); a.currentTime = 0; }
    const inicio = posiciones();
    for (const a of animaciones) a.currentTime = (a.effect?.getComputedTiming().duration ?? 0) - 0.001;
    const fin = posiciones();
    for (const a of animaciones) a.play();
    return { inicio, fin };
  }, cantidad);
}

export async function esperarTexto(page: Page, texto: string, timeout = 15_000): Promise<void> {
  await expect(page.getByText(texto, { exact: false }).first()).toBeVisible({ timeout: Math.max(timeout, ESPERA_LARGA) });
}
