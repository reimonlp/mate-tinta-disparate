// Corre una sesión de navegador (Chromium headless de Playwright) contra el
// directorio dist/ construido y devuelve por stdout el resultado de una sonda.
// Entrada (stdin, JSON): { dist, libSrc, viewport, ops, probe, args }.
// El sitio se sirve desde https://disparate.com.ar (rutas desde dist); todo lo
// externo (fuentes, mapas, Unsplash) se bloquea, así la sesión es determinista.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const ORIGEN = 'https://disparate.com.ar';
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml', '.yml': 'text/yaml',
};

const entrada = JSON.parse(readFileSync(0, 'utf8'));
const { dist, libSrc, viewport, ops, probe, args } = entrada;

function archivoDe(urlTexto) {
  const url = new URL(urlTexto);
  let ruta = decodeURIComponent(url.pathname);
  if (ruta.endsWith('/')) ruta += 'index.html';
  let completa = normalize(join(dist, ruta));
  if (!completa.startsWith(dist)) return null;
  if (existsSync(completa) && statSync(completa).isDirectory()) completa = join(completa, 'index.html');
  return existsSync(completa) ? completa : null;
}

const pausa = (page, ms) => page.waitForTimeout(ms);

/** Espera a que terminen las animaciones y transiciones finitas y a que corran los observers. */
async function asentar(page) {
  for (let i = 0; i < 3; i += 1) {
    await page.evaluate(async () => {
      const finitas = document.getAnimations().filter((a) => {
        const t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
        return t && Number.isFinite(t.endTime);
      });
      await Promise.all(finitas.map((a) => a.finished.catch(() => {})));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    });
    await pausa(page, 120);
  }
}

/** Evalúa `cuerpo` (texto de una función de L y arg) dentro de la página, con las consultas disponibles. */
function ev(page, cuerpo, arg) {
  return page.evaluate(
    ({ libSrc: src, cuerpo: c, arg: a }) => new Function('L', 'arg', c)(new Function(src)(), a),
    { libSrc, cuerpo, arg },
  );
}

const navegador = await chromium.launch();
const contexto = await navegador.newContext({ viewport, deviceScaleFactor: 1 });
const page = await contexto.newPage();
page.setDefaultTimeout(5000);
await page.route('**/*', (route) => {
  const url = route.request().url();
  if (url.startsWith(`${ORIGEN}/`)) {
    const archivo = archivoDe(url);
    if (!archivo) return route.fulfill({ status: 404, body: 'no existe' });
    return route.fulfill({ status: 200, contentType: MIME[extname(archivo)] || 'application/octet-stream', body: readFileSync(archivo) });
  }
  return route.abort();
});

const estado = { medidas: {}, historialInicial: 0, heroAltoInicial: 0 };

function fallar(mensaje) {
  throw new Error(mensaje);
}

// ---------------------------------------------------------------------------
// Operaciones
// ---------------------------------------------------------------------------
async function operar(op) {
  switch (op.op) {
    case 'scrollHeroVisible': {
      // Deja visible `percent` % del hero original (la caja del hero antes de compactarse).
      const alto = estado.heroAltoInicial;
      const y = alto * (1 - op.percent / 100);
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
      return asentar(page);
    }
    case 'scrollTop':
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      return asentar(page);
    case 'scrollSection': {
      await ev(page, `
        const s = document.getElementById(arg);
        if (!s) throw new Error('No existe la sección ' + arg);
        const r = s.getBoundingClientRect();
        const y = window.scrollY + r.top + r.height / 2 - window.innerHeight / 2;
        window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
      `, op.id);
      return asentar(page);
    }
    case 'scrollBottom':
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
      return asentar(page);
    case 'clickMenuButton':
      await page.locator('[aria-label="Abrir menú de navegación"]').first().click();
      return asentar(page);
    case 'clickNavLink':
      await page.locator('nav[aria-label="Menú principal"] a', { hasText: op.texto }).first().click();
      return asentar(page);
    case 'clickOverlay': {
      // Un punto de la página donde lo que hay encima es el velo (no el panel).
      const punto = await ev(page, `
        const nav = document.querySelector('nav[aria-label="Menú principal"]');
        for (let x = 4; x < window.innerWidth; x += Math.max(8, Math.floor(window.innerWidth / 40))) {
          for (const y of [window.innerHeight / 2, window.innerHeight - 8, 8]) {
            const el = document.elementFromPoint(x, y);
            if (el && !nav.contains(el) && !el.closest('header')) {
              const cs = getComputedStyle(el);
              if (cs.position === 'fixed') return { x, y };
            }
          }
        }
        return null;
      `);
      if (!punto) fallar('No hay un velo sobre el que tocar');
      await page.mouse.click(punto.x, punto.y);
      return asentar(page);
    }
    case 'clickPhoto':
      await page.locator(`#registros img[alt="Registro fotográfico - ${op.archivo}"]`).first().click();
      return asentar(page);
    case 'clickPhotoWithoutAlt': {
      await ev(page, `document.querySelector('#registros img').removeAttribute('alt');`);
      await page.locator('#registros img').first().click();
      return asentar(page);
    }
    case 'clickDialogImage':
      await page.locator('[role="dialog"] img').first().click();
      return asentar(page);
    case 'clickDialogClose':
      await page.locator('[role="dialog"] [title="Cerrar"]').first().click();
      return asentar(page);
    case 'clickOutsideImage': {
      // Un punto del visor donde lo que hay encima es el propio visor (ni la imagen ni el botón).
      const punto = await ev(page, `
        const dlg = document.querySelector('[role="dialog"]');
        const r = dlg.getBoundingClientRect();
        const candidatos = [[4, 4], [r.width - 4, 4], [4, r.height - 4], [r.width - 4, r.height - 4], [4, r.height / 2], [r.width - 4, r.height / 2]];
        for (const [x, y] of candidatos) if (document.elementFromPoint(x, y) === dlg) return { x, y };
        return null;
      `);
      if (!punto) fallar('No hay un punto del visor fuera de la imagen');
      await page.mouse.click(punto.x, punto.y);
      return asentar(page);
    }
    case 'press':
      await page.keyboard.press(op.key);
      return asentar(page);
    case 'clickFaq':
      await page.locator('#preguntas summary', { hasText: op.pregunta }).first().click();
      return asentar(page);
    case 'hoverTrack': {
      const punto = await ev(page, `
        const region = L.regionDeResenas(document);
        if (!region) throw new Error('No hay región de reseñas');
        region.scrollIntoView({ block: 'center', behavior: 'instant' });
        const tarjeta = L.tarjetasDeResenas(region, arg)[0];
        if (!tarjeta) throw new Error('No hay tarjetas de reseña');
        const r = tarjeta.getBoundingClientRect();
        const x = Math.min(Math.max(r.left + r.width / 2, 1), window.innerWidth - 1);
        return { x, y: r.top + r.height / 2 };
      `, op.autores);
      await page.mouse.move(punto.x, punto.y);
      return asentar(page);
    }
    case 'elapse': {
      // Hace pasar `segundos` en la línea de tiempo de las animaciones que corren: una pausada no avanza.
      const r = await ev(page, `
        const region = L.regionDeResenas(document);
        if (!region) throw new Error('No hay región de reseñas');
        const tarjeta = L.tarjetasDeResenas(region, arg.autores)[0];
        if (!tarjeta) throw new Error('No hay tarjetas de reseña');
        const animaciones = region.getAnimations({ subtree: true }).filter((a) => a.effect.getComputedTiming().iterations === Infinity);
        const antes = tarjeta.getBoundingClientRect().left;
        for (const a of animaciones) if (a.playState === 'running') a.currentTime = Number(a.currentTime) + arg.segundos * 1000;
        const despues = tarjeta.getBoundingClientRect().left;
        return { antes, despues, animaciones: animaciones.length, pausadas: animaciones.filter((a) => a.playState === 'paused').length };
      `, { autores: op.autores, segundos: op.segundos });
      estado.medidas.pista = r;
      return undefined;
    }
    default:
      return fallar(`Operación desconocida: ${op.op}`);
  }
}

// ---------------------------------------------------------------------------
// Sondas
// ---------------------------------------------------------------------------
const SONDAS = {
  async hero() {
    return ev(page, `
      const visible = (el) => {
        if (!el) return false;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return cs.display !== 'none' && cs.visibility === 'visible' && Number(cs.opacity) > 0 && r.width > 0 && r.height > 0
          && r.right > 0 && r.left < window.innerWidth && r.bottom > 0 && r.top < window.innerHeight;
      };
      const hero = L.heroDe(document);
      const cs = getComputedStyle(hero);
      const r = hero.getBoundingClientRect();
      const logo = document.querySelector('img[src="/logo.jpeg"]');
      const boton = document.querySelector('[aria-label="Abrir menú de navegación"]');
      const enlaces = L.enlacesDelMenu(document);
      return {
        compacto: hero.classList.contains('compacto'),
        altoInicial: arg,
        posicion: cs.position,
        arriba: r.top,
        alto: r.height,
        logo: visible(logo),
        titulo: visible(document.querySelector('h1')),
        botonDeMenu: visible(boton),
        enlaces: enlaces.length,
        enlacesVisibles: enlaces.filter(visible).length,
        menu: visible(document.querySelector('nav[aria-label="Menú principal"]')),
      };
    `, estado.heroAltoInicial);
  },
  async panel() {
    return ev(page, `
      const visible = (el) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return cs.display !== 'none' && cs.visibility === 'visible' && Number(cs.opacity) > 0 && r.width > 0 && r.height > 0
          && r.right > 1 && r.left < window.innerWidth - 1 && r.bottom > 0 && r.top < window.innerHeight;
      };
      const nav = document.querySelector('nav[aria-label="Menú principal"]');
      const r = nav.getBoundingClientRect();
      const enlaces = L.enlacesDelMenu(document);
      // Velo: un elemento fijo que cubre casi toda la ventana, con fondo no transparente, que no es el panel ni el visor.
      const velos = [...document.querySelectorAll('body *')].filter((el) => {
        if (nav.contains(el) || el.contains(nav) || el.closest('[role="dialog"]')) return false;
        const cs = getComputedStyle(el);
        const b = el.getBoundingClientRect();
        if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility !== 'visible') return false;
        if (b.width < window.innerWidth * 0.9 || b.height < window.innerHeight * 0.9) return false;
        const m = cs.backgroundColor.match(/rgba?\\(([^)]+)\\)/);
        const alfa = m ? (m[1].split(',').length === 4 ? Number(m[1].split(',')[3]) : 1) : 0;
        return alfa > 0;
      });
      return {
        visible: visible(nav),
        enlaces: enlaces.length,
        enlacesVisibles: enlaces.filter(visible).length,
        lateral: r.width < window.innerWidth && r.height >= window.innerHeight * 0.8 && (Math.abs(r.left) < 2 || Math.abs(r.right - window.innerWidth) < 2),
        velo: velos.length > 0,
      };
    `);
  },
  async botonDeMenu() {
    return ev(page, `
      const boton = document.querySelector('[aria-label="Abrir menú de navegación"]');
      if (!boton) return { existe: false, visible: false };
      const cs = getComputedStyle(boton);
      const r = boton.getBoundingClientRect();
      return { existe: true, visible: cs.display !== 'none' && cs.visibility === 'visible' && r.width > 0 && r.height > 0 };
    `);
  },
  async seccion() {
    return ev(page, `
      return {
        hash: location.hash,
        activos: L.enlacesDelMenu(document).filter((a) => a.classList.contains('active')).map((a) => L.texto(a)),
        historial: history.length,
      };
    `).then((r) => ({ ...r, historialInicial: estado.historialInicial }));
  },
  async visor() {
    return ev(page, `
      const dlg = document.querySelector('[role="dialog"]');
      if (!dlg) return { existe: false };
      const cs = getComputedStyle(dlg);
      const r = dlg.getBoundingClientRect();
      const img = dlg.querySelector('img');
      const bloqueo = (el) => ['hidden', 'clip'].includes(getComputedStyle(el).overflow) || ['hidden', 'clip'].includes(getComputedStyle(el).overflowY);
      return {
        existe: true,
        visible: cs.display !== 'none' && cs.visibility === 'visible' && r.width > 0 && r.height > 0,
        modal: dlg.getAttribute('aria-modal'),
        etiqueta: dlg.getAttribute('aria-label'),
        src: img ? img.getAttribute('src') : null,
        alt: img ? img.getAttribute('alt') : null,
        bloqueado: bloqueo(document.body) || bloqueo(document.documentElement),
      };
    `);
  },
  async dudas() {
    return ev(page, `
      return [...document.querySelectorAll('#preguntas details')].map((d) => ({
        pregunta: L.texto(d.querySelector('summary')),
        abierta: d.open,
      }));
    `);
  },
  async pista() {
    return estado.medidas.pista || fallar('No pasó el tiempo');
  },
  async ciclo() {
    return ev(page, `
      const region = L.regionDeResenas(document);
      if (!region) throw new Error('No hay región de reseñas');
      region.scrollIntoView({ block: 'center', behavior: 'instant' });
      const tarjetas = L.tarjetasDeResenas(region, arg.autores);
      const animaciones = region.getAnimations({ subtree: true }).filter((a) => a.effect.getComputedTiming().iterations === Infinity);
      if (animaciones.length === 0 || tarjetas.length < 2) return { tarjetas: tarjetas.length, animaciones: animaciones.length };
      const ancho = tarjetas[0].getBoundingClientRect().width;
      const posiciones = () => tarjetas.map((t) => t.getBoundingClientRect().left);
      for (const a of animaciones) { a.pause(); a.currentTime = 0; }
      const inicio = posiciones();
      const separacion = tarjetas[1].getBoundingClientRect().left - (inicio[0] + ancho);
      for (const a of animaciones) a.currentTime = a.effect.getComputedTiming().duration - 0.001;
      const fin = posiciones();
      return { tarjetas: tarjetas.length, animaciones: animaciones.length, ancho, separacion, inicio, fin };
    `, args);
  },
  async color() {
    // Color de fondo o de texto de un elemento, como [r, g, b].
    return ev(page, `
      const rgba = (s) => { const m = s.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
      const fondo = (el) => {
        let capas = [];
        for (let e = el; e; e = e.parentElement) {
          const c = rgba(getComputedStyle(e).backgroundColor);
          if (c && c.a > 0) { capas.push(c); if (c.a === 1) break; }
        }
        let base = { r: 255, g: 255, b: 255 };
        for (const c of capas.reverse()) base = { r: c.r * c.a + base.r * (1 - c.a), g: c.g * c.a + base.g * (1 - c.a), b: c.b * c.a + base.b * (1 - c.a) };
        return [Math.round(base.r), Math.round(base.g), Math.round(base.b)];
      };
      let el;
      if (arg.elemento === 'pagina') el = document.body;
      else if (arg.elemento === 'hero') el = L.heroDe(document);
      else if (arg.elemento === 'panel') el = document.querySelector('nav[aria-label="Menú principal"]');
      else if (arg.elemento === 'enlaceActivo') el = L.enlacesDelMenu(document).find((a) => a.classList.contains('active'));
      else if (arg.elemento === 'texto') el = document.body;
      if (!el) return { existe: false };
      if (arg.propiedad === 'fondo') return { existe: true, rgb: fondo(el) };
      const c = rgba(getComputedStyle(el).color);
      return { existe: true, rgb: [c.r, c.g, c.b], alfa: c.a };
    `, args);
  },
  async contraste() {
    return ev(page, `
      const rgba = (s) => { const m = s.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
      const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
      const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const mezcla = (sobre, c) => ({ r: c.r * c.a + sobre.r * (1 - c.a), g: c.g * c.a + sobre.g * (1 - c.a), b: c.b * c.a + sobre.b * (1 - c.a), a: 1 });
      // Fondos posibles detrás del elemento: uno por cada color de un degradado; null si hay una imagen.
      const fondos = (el) => {
        let capas = [];
        for (let e = el; e; e = e.parentElement) {
          const cs = getComputedStyle(e);
          if (cs.backgroundImage !== 'none') {
            if (cs.backgroundImage.includes('url(')) return null;
            const colores = [...cs.backgroundImage.matchAll(/rgba?\\([^)]+\\)/g)].map((m) => rgba(m[0]));
            capas.push(colores);
            break;
          }
          const c = rgba(cs.backgroundColor);
          if (c && c.a > 0) { capas.push([c]); if (c.a === 1) break; }
        }
        let bases = [{ r: 255, g: 255, b: 255, a: 1 }];
        for (const opciones of capas.reverse()) bases = bases.flatMap((b) => opciones.map((c) => mezcla(b, c)));
        return bases;
      };
      const opacidad = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
      const grupos = { normal: [], grande: [], grandeNegrita: [] };
      const omitidos = [];
      const analizar = () => {
        for (const el of document.body.querySelectorAll('*')) {
          const propio = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() !== '');
          if (!propio) continue;
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          if (cs.display === 'none' || cs.visibility !== 'visible' || r.width === 0 || r.height === 0) continue;
          if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) continue;
          if (opacidad(el) === 0) continue;
          const cerrada = el.closest('details:not([open])');
          if (cerrada && !el.closest('summary')) continue;
          const tamano = parseFloat(cs.fontSize);
          const negrita = Number(cs.fontWeight) >= 700;
          const grande = tamano >= 24;
          const grandeNegrita = negrita && tamano >= 18.66;
          const fs = fondos(el);
          if (!fs) { omitidos.push(L.texto(el).slice(0, 30)); continue; }
          const c = rgba(cs.color);
          const alfa = c.a * opacidad(el);
          let peor = Infinity;
          for (const f of fs) peor = Math.min(peor, ratio(mezcla(f, { ...c, a: alfa }), f));
          const dato = { texto: L.texto(el).slice(0, 40), tamano, negrita, contraste: Math.round(peor * 100) / 100, color: cs.color };
          if (!grande && !grandeNegrita) grupos.normal.push(dato);
          if (grande) grupos.grande.push(dato);
          if (grandeNegrita) grupos.grandeNegrita.push(dato);
        }
      };
      analizar();
      return { grupos, omitidos };
    `);
  },
  async etiqueta() {
    return ev(page, `
      const rgba = (s) => { const m = s.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
      const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
      const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const seccion = document.getElementById(arg.id);
      const el = seccion && L.etiquetaDeSeccion(seccion);
      if (!el) return { existe: false };
      let capas = [];
      for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { capas.push(c); if (c.a === 1) break; } }
      let base = { r: 255, g: 255, b: 255 };
      for (const c of capas.reverse()) base = { r: c.r * c.a + base.r * (1 - c.a), g: c.g * c.a + base.g * (1 - c.a), b: c.b * c.a + base.b * (1 - c.a) };
      const color = rgba(getComputedStyle(el).color);
      const fondo = { r: Math.round(base.r), g: Math.round(base.g), b: Math.round(base.b) };
      return { existe: true, rgb: [color.r, color.g, color.b], alfa: color.a, fondo: [fondo.r, fondo.g, fondo.b], contraste: ratio(color, fondo) };
    `, args);
  },
  async tipografia() {
    return ev(page, `
      const visible = (el) => { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility === 'visible' && r.width > 0 && r.height > 0; };
      const familias = new Set();
      const chicos = [];
      for (const el of document.body.querySelectorAll('*')) {
        if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) continue;
        const propio = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() !== '');
        if (!propio || !visible(el)) continue;
        const cs = getComputedStyle(el);
        familias.add(cs.fontFamily.split(',')[0].replace(/["']/g, '').trim().toLowerCase());
        if (parseFloat(cs.fontSize) < 12) chicos.push({ texto: L.texto(el).slice(0, 30), tamano: cs.fontSize });
      }
      const corrido = [...document.querySelectorAll('p, blockquote, details > :not(summary), details > :not(summary) *')]
        .filter((el) => L.texto(el) !== '' && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() !== ''));
      const chicosCorridos = corrido.map((el) => ({ texto: L.texto(el).slice(0, 30), tamano: parseFloat(getComputedStyle(el).fontSize) })).filter((x) => x.tamano < 16);
      const tamanos = (selector) => [...document.querySelectorAll(selector)].filter(visible).map((el) => parseFloat(getComputedStyle(el).fontSize));
      return {
        familias: [...familias],
        chicos,
        corridos: corrido.length,
        chicosCorridos,
        h1: tamanos('h1'), h2: tamanos('h2'), h3: tamanos('h3'),
        cuerpo: parseFloat(getComputedStyle(document.body).fontSize),
      };
    `);
  },
  async espaciado() {
    return ev(page, `
      const secciones = ['coordinacion', 'registros', 'preguntas', 'encuentros', 'comunidad'].map((id) => document.getElementById(id));
      return {
        secciones: secciones.map((s) => { const cs = getComputedStyle(s); return { arriba: cs.paddingTop, abajo: cs.paddingBottom, margenArriba: cs.marginTop, margenAbajo: cs.marginBottom }; }),
        anchoVentana: window.innerWidth,
        ancho: document.documentElement.scrollWidth,
        anchoCuerpo: document.body.scrollWidth,
      };
    `);
  },
  async parrafo() {
    return ev(page, `
      const nombre = arg.cual;
      let elementos = [];
      const palabras = (el) => L.texto(el).split(' ').length;
      if (nombre === 'biografia') elementos = [...document.querySelectorAll('#coordinacion p')].filter((p) => palabras(p) >= 12);
      else if (nombre === 'respuesta') {
        const d = document.querySelector('#preguntas details');
        d.open = true;
        elementos = [...d.querySelectorAll(':scope > :not(summary)')].filter((p) => L.texto(p) !== '');
        const ps = d.querySelectorAll('p');
        if (ps.length) elementos = [...ps];
      } else if (nombre === 'resena') {
        const region = L.regionDeResenas(document);
        elementos = [...region.querySelectorAll('p')];
      } else if (nombre === 'inscripcion') {
        const t = L.tarjetaDeInscripcion(document);
        elementos = t ? [...t.querySelectorAll('p')] : [];
      }
      const medidas = elementos.map((el) => {
        const sonda = document.createElement('span');
        sonda.style.cssText = 'display:inline-block;width:1ch;position:absolute;visibility:hidden';
        el.appendChild(sonda);
        const ch = sonda.getBoundingClientRect().width;
        sonda.remove();
        const ancho = el.getBoundingClientRect().width;
        let limite = null;
        for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
          const mw = getComputedStyle(e).maxWidth;
          if (mw !== 'none') { const px = parseFloat(mw); if (!Number.isNaN(px) && mw.endsWith('px')) limite = limite === null ? px : Math.min(limite, px); }
        }
        return { texto: L.texto(el).slice(0, 30), ch, ancho: ancho / ch, limite: limite === null ? null : limite / ch };
      });
      return { cantidad: elementos.length, medidas };
    `, args);
  },
};

// ---------------------------------------------------------------------------
let resultado;
let fallo = null;
try {
  await page.goto(`${ORIGEN}/`);
  await asentar(page);
  const inicial = await ev(page, `
    const hero = L.heroDe(document);
    return { alto: hero.getBoundingClientRect().height, historial: history.length };
  `);
  estado.heroAltoInicial = inicial.alto;
  estado.historialInicial = inicial.historial;
  for (const op of ops) await operar(op);
  if (!SONDAS[probe]) fallar(`Sonda desconocida: ${probe}`);
  resultado = await SONDAS[probe]();
} catch (e) {
  fallo = e && e.message ? e.message : String(e);
}
await navegador.close();
process.stdout.write(JSON.stringify(fallo === null ? { ok: resultado } : { error: fallo }));
