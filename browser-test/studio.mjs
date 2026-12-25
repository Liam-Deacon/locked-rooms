// Draws pictures on a blank page and saves them in .shots/, for looking at.
import { mkdir } from 'node:fs/promises';
import { launch } from './browser.mjs';

// Opens a browser for one job and always closes it again.
export async function withStudio(job, size = { width: 1600, height: 900 }) {
  await mkdir('.shots', { recursive: true });
  const browser = await launch();
  try {
    const page = await browser.page(size);
    await page.open('data:text/html,<style>body{margin:0;background:%23222;display:flex;flex-wrap:wrap;align-items:start}</style>');
    return await job(async (name, pictures, width) => {
      const sizes = await page.run(async (list, across) => {
        document.body.replaceChildren();
        const found = [];
        for (const markup of list) {
          const image = new Image();
          image.width = across;
          image.src = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
          document.body.append(image);
          const start = performance.now();
          await image.decode();
          found.push({ width: image.naturalWidth, height: image.naturalHeight, took: Math.round(performance.now() - start) });
        }
        return found;
      }, pictures, width);
      if (name) await page.shot(`.shots/${name}.jpg`, { quality: 88 });
      return sizes;
    });
  } finally {
    await browser.close();
  }
}
