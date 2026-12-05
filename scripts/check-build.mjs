import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');

if (!fs.existsSync(distDir)) {
  console.error('check:build: dist/ no existe; corré astro build primero.');
  process.exit(1);
}

const config = (await import(pathToFileURL(path.join(root, 'astro.config.mjs')).href)).default;
const base = (config?.base || '/').replace(/\/+$/, '');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const files = walk(distDir);
const broken = [];

function checkUrl(raw, sourceFile, sourceDir) {
  if (!raw) return;
  const value = raw.trim();
  if (/^(https?:)?\/\//i.test(value)) return;
  if (/^(data|mailto|tel|javascript):/i.test(value)) return;
  if (value.startsWith('#')) return;

  const [pathname] = value.split(/[?#]/);
  if (!pathname) return;

  let relative = decodeURIComponent(pathname);
  if (base && (relative === base || relative.startsWith(`${base}/`))) {
    relative = relative.slice(base.length) || '/';
  }

  const fromRoot = relative.startsWith('/');
  relative = relative.replace(/^\/+/, '');
  if (!relative) relative = 'index.html';

  let target = fromRoot
    ? path.join(distDir, relative)
    : path.resolve(sourceDir, relative);

  if (relative.endsWith('/')) target = path.join(target, 'index.html');
  if (!fs.existsSync(target) && !path.extname(target) && fs.existsSync(`${target}.html`)) {
    return;
  }
  if (!fs.existsSync(target)) {
    broken.push(`${sourceFile}: ${value} -> ${path.relative(root, target)}`);
  }
}

const htmlFiles = files.filter((file) => file.endsWith('.html'));
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf-8');
  for (const match of html.matchAll(/\b(?:src|href)\s*=\s*(["'])(.*?)\1/gi)) {
    checkUrl(match[2], path.relative(root, file), path.dirname(file));
  }
}

const cssFiles = files.filter((file) => file.endsWith('.css'));
for (const file of cssFiles) {
  const css = fs.readFileSync(file, 'utf-8');
  for (const match of css.matchAll(/url\(\s*(["']?)([^)'"]+)\1\s*\)/gi)) {
    checkUrl(match[2], path.relative(root, file), path.dirname(file));
  }
}

if (broken.length) {
  console.error(`check:build: ${broken.length} enlace(s) local(es) sin archivo:`);
  for (const item of broken) console.error(`  ${item}`);
  process.exit(1);
}

console.log(`check:build: OK (${htmlFiles.length} HTML, ${cssFiles.length} CSS; base='${base || '/'}').`);
