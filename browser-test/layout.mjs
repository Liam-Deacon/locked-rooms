// Checks that everything fits, and can be pressed, at one size of screen. Visits
// every room, everything in it and every puzzle before it is solved.
import assert from 'node:assert/strict';
import { scenarios } from '../src/scenarios/index.js';
import { saveAfter } from './saves.mjs';
import { begin } from './site.mjs';

const FINGER = 44; // The smallest side of anything pressed with a thumb, in pixels.

// Lists what is too wide, too small or out of reach in the view on screen.
const misfits = (page, finger) =>
  page.run((least) => {
    const found = [];
    const nameOf = (node) => node.dataset.key ?? (node.id || `${node.tagName.toLowerCase()}.${node.className} “${node.textContent.trim().slice(0, 24)}”`);
    if (document.documentElement.scrollWidth > window.innerWidth) found.push('the page scrolls sideways');
    const near = document.querySelector('.near');
    if (near && near.scrollWidth > near.clientWidth) found.push('the close-up scrolls sideways');

    const scope = near ?? document.querySelector('.game');
    for (const node of scope.querySelectorAll('a, button, input, textarea, summary')) {
      if (!node.checkVisibility({ visibilityProperty: true })) continue;
      const target = node.matches('[type=radio], [type=checkbox]') ? node.closest('label') ?? node.labels[0] : node;
      const box = target.getBoundingClientRect();
      if (Math.min(box.width, box.height) < least - 0.5) found.push(`${nameOf(node)} is only ${Math.round(box.width)} × ${Math.round(box.height)}`);
      if (near && (box.left < -0.5 || box.right > window.innerWidth + 0.5)) found.push(`${nameOf(node)} is off the side`);
      // Words and moving parts stay inside whatever they are on.
      for (const part of near ? [target, ...target.querySelectorAll('span, strong, small')] : []) {
        const words = document.createRange();
        words.selectNodeContents(part);
        for (const line of part.textContent.trim() && !part.querySelector('svg, img') ? words.getClientRects() : []) {
          if (line.left < box.left - 1 || line.right > box.right + 1) found.push(`something on ${nameOf(node)} spills out`);
        }
      }
    }
    // Words are not cut off by the edge of the panel.
    for (const node of near?.querySelectorAll('p, li, h2, h3, dt, dd, td, th, label') ?? []) {
      const box = node.getBoundingClientRect();
      if (box.width && (box.left < -0.5 || box.right > window.innerWidth + 0.5)) found.push(`${nameOf(node)} runs off the side`);
      if (Number.parseFloat(getComputedStyle(node).fontSize) < 13) found.push(`${nameOf(node)} is too small to read`);
    }
    return [...new Set(found)];
  }, finger);

// Every place to press must have enough of itself showing, once looked at.
const covered = (page) =>
  page.run(() => {
    const found = [];
    const pan = document.querySelector('.pan');
    for (const spot of document.querySelectorAll('.spot')) {
      const first = spot.getBoundingClientRect();
      const view = pan.getBoundingClientRect();
      pan.scrollLeft += first.left + first.width / 2 - view.left - view.width / 2;
      const box = spot.getBoundingClientRect();
      const across = 12;
      let hits = 0;
      for (let i = 0.5; i < across; i += 1) {
        for (let j = 0.5; j < across; j += 1) {
          if (document.elementFromPoint(box.left + (box.width * i) / across, box.top + (box.height * j) / across)?.closest('.spot') === spot) hits += 1;
        }
      }
      const area = (hits / across ** 2) * box.width * box.height;
      if (area < 24 * 24) found.push(`${spot.dataset.key} has ${Math.round(area)} square pixels showing`);
    }
    return found;
  });

// The bars round the picture keep clear of each other, and say where you are.
const bars = (page) =>
  page.run(() => {
    const found = [];
    const here = document.querySelector('#places [aria-current]').getBoundingClientRect();
    if (here.left < -1 || here.right > window.innerWidth + 1 || here.top < -1 || here.bottom > window.innerHeight + 1) found.push('the current place is out of sight');
    const stage = document.querySelector('.stage').getBoundingClientRect();
    const share = (stage.width * stage.height) / (window.innerWidth * window.innerHeight);
    if (share < 0.66) found.push(`the picture has only ${Math.round(share * 100)}% of the screen`);
    const controls = [...document.querySelectorAll('.hud > a, .hud > button, .hud .place, .hud .progress, .hud .menu > summary')]
      .filter((node) => node.checkVisibility({ visibilityProperty: true }))
      .map((node) => [node, node.getBoundingClientRect()]);
    for (const [i, [one, a]] of controls.entries()) {
      for (const [other, b] of controls.slice(i + 1)) {
        if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) found.push(`${one.id || one.className} lies over ${other.id || other.className}`);
      }
    }
    return found;
  });

// The menu shows all of itself at once, and offers what it should.
const menu = (page) =>
  page.run(() => {
    document.querySelector('#menu-toggle').click();
    const body = document.querySelector('.menu-body');
    const edge = body.getBoundingClientRect();
    const found = [...body.querySelectorAll('button, label')]
      .filter((node) => {
        const box = node.getBoundingClientRect();
        return node.checkVisibility() && !(box.top >= Math.max(edge.top, 0) && box.bottom <= Math.min(edge.bottom, window.innerHeight) && box.left >= edge.left && box.right <= edge.right);
      })
      .map((node) => `“${node.textContent}” is out of sight in the menu`);
    for (const wanted of ['Sound', 'Play together', 'Reduce motion', 'full story text', 'Reset']) {
      if (!body.innerText.includes(wanted)) found.push(`the menu has no “${wanted}”`);
    }
    document.querySelector('#menu-toggle').click();
    return found;
  });

// A story starts from its opening picture, without scrolling to find the button.
async function covers(site, size) {
  const found = [];
  const page = await site.browser.page({ ...size, reducedMotion: true });
  for (const [i, address] of ['', ...scenarios.map((one) => `?${one.id}#/${one.id}`)].entries()) {
    await page.open(site.url + address);
    await page.until((lobby) => document.querySelector(lobby ? '.lobby' : '.cover'), i === 0);
    if (await page.run(() => document.documentElement.scrollWidth > window.innerWidth)) found.push(`${address || 'the front page'} scrolls sideways`);
    if (i && !(await page.run(() => document.querySelector('.cover .primary').getBoundingClientRect().bottom <= window.innerHeight))) found.push(`${address} hides “Begin”`);
  }
  assert.deepEqual(page.problems, []);
  return found;
}

export async function everythingFits(site, size) {
  const finger = size.touch ? FINGER : 32;
  const wrong = {};
  let [rooms, things, puzzles] = [0, 0, 0];
  const note = (where, list) => {
    if (list.length) wrong[where] = list;
  };
  note('the way in', await covers(site, size));
  await Promise.all(
    scenarios.map(async (scenario) => {
      const ordered = [...scenario.puzzles].sort((a, b) => a.index - b.index);
      const page = await begin(site, scenario.id, { ...size, reducedMotion: true }, await saveAfter(scenario.id, ordered.at(-2).id));
      note(`${scenario.id} menu`, await menu(page));
      for (const { id } of scenario.locations) {
        await page.press(`[data-key="place-${id}"]`);
        rooms += 1;
        note(`${scenario.id} ${id}`, [...(await misfits(page, finger)), ...(await covered(page)), ...(await bars(page))]);
        for (const object of scenario.objects.filter((one) => one.location === id)) {
          await page.run((key) => document.querySelector(`[data-key="spot-${key}"]`).click(), object.id);
          // Every answer is opened, so that all of it is measured.
          await page.run(() => document.querySelectorAll('.topic').forEach((topic) => topic.click()));
          things += 1;
          note(`${scenario.id} ${id} ${object.id}`, await misfits(page, finger));
          await page.key('Escape');
        }
      }
      for (const [i, puzzle] of ordered.entries()) {
        const save = await saveAfter(scenario.id, ordered[i - 1]?.id ?? null, puzzle.location).catch(() => null);
        if (!save) continue;
        const own = await begin(site, scenario.id, { ...size, reducedMotion: true }, save);
        const ready = await own.run((key) => {
          document.querySelector(`[data-key="spot-${key}"]`)?.click();
          return Boolean(document.querySelector('.puzzle-panel'));
        }, puzzle.id);
        assert.ok(ready, `${puzzle.id} did not open`);
        puzzles += 1;
        note(`${scenario.id} ${puzzle.id}`, await misfits(own, finger));
        assert.deepEqual(own.problems, []);
      }
      assert.deepEqual(page.problems, []);
    }),
  );
  assert.deepEqual(wrong, {});
  assert.deepEqual([rooms, things, puzzles], [
    scenarios.flatMap((one) => one.locations).length,
    scenarios.flatMap((one) => one.objects).length,
    scenarios.flatMap((one) => one.puzzles).length,
  ]);
}
