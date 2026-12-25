// Builds the game as `npm run build` does, into a temporary folder, and serves it
// from a sub-path the way GitHub Pages does. Then plays it in a real browser.
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { launch } from './browser.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BASE = '/the-locked-rooms/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };

export const DESKTOP = { width: 1440, height: 900 };
export const PORTRAIT = { width: 390, height: 844, touch: true, scale: 2 };
export const LANDSCAPE = { width: 844, height: 390, touch: true, scale: 2 };

export async function withSite(job) {
  const folder = await mkdtemp(join(tmpdir(), 'locked-rooms-site-'));
  const clean = [() => rm(folder, { recursive: true, force: true })];
  try {
    await build({ root: ROOT, logLevel: 'error', build: { outDir: folder, emptyOutDir: true } });
    const server = createServer(async (request, response) => {
      const { pathname } = new URL(request.url, 'http://localhost');
      if (pathname === '/favicon.ico') return response.writeHead(204).end();
      const name = pathname.startsWith(BASE) ? normalize(decodeURIComponent(pathname.slice(BASE.length))) || 'index.html' : '..';
      const file = join(folder, name === '.' ? 'index.html' : name);
      const body = name.startsWith('..') ? null : await readFile(file).catch(() => null);
      if (!body) return response.writeHead(404).end();
      return response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    clean.push(() => new Promise((resolve) => server.close(resolve).closeAllConnections()));
    const browser = await launch();
    clean.push(() => browser.close());
    await mkdir(join(ROOT, '.shots'), { recursive: true });
    return await job({ browser, folder, url: `http://127.0.0.1:${server.address().port}${BASE}` });
  } finally {
    for (const one of clean.reverse()) await one();
  }
}

// Opens a story in a page of its own, from the start or from a save.
export async function begin({ browser, url }, scenario, size, save = null) {
  const page = await browser.page(size);
  await page.open(url);
  if (save) await page.run((key, data) => localStorage.setItem(key, JSON.stringify(data)), `the-locked-rooms:v1:${scenario}`, save);
  await page.open(`${url}?play#/${scenario}`);
  await page.until(() => document.querySelector('.game, .cover'));
  if (!save) {
    await page.press('.cover button', 'Begin');
    await page.until(() => document.querySelector('.world'));
  }
  return page;
}

// Waits until the room is painted and nothing is moving.
export const still = (page) =>
  page.until(() => {
    const canvas = document.querySelector('.world > canvas');
    if (!canvas || document.querySelector('.ghost')) return false;
    const painted = canvas.getContext('2d').getImageData(canvas.width >> 1, canvas.height >> 1, 1, 1).data[3] === 255;
    const moving = document.getAnimations().some((one) => one.playState === 'running' && one.effect.getComputedTiming().iterations !== Infinity);
    return painted && !moving && [...document.images].every((image) => image.complete);
  });
