// Little to read unless it is wanted, plain ways to do everything, and movement
// that can be turned off.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { scenarioById } from '../src/scenarios/index.js';
import { answer, away, back, near, pressSpot } from './play.mjs';
import { saveAfter } from './saves.mjs';
import { begin, DESKTOP, LANDSCAPE, PORTRAIT, still, withSite } from './site.mjs';

const text = (page, query) => page.run((selector) => document.querySelector(selector).innerText, query);

test('reading, helping and moving', { timeout: 90000 }, () =>
  withSite(async (site) => {
    await test('everything in the picture is also in a plain list', async () => {
      const page = await begin(site, 'night-train', LANDSCAPE);
      await page.hurry(10);
      const spots = await page.run(() => [...document.querySelectorAll('.spot:not(.exit)')].map((spot) => spot.dataset.key.replace('spot-', '')).sort());
      await page.press('#list-toggle');
      await near(page);
      const cards = await page.run(() => [...document.querySelectorAll('.card')].map((card) => card.dataset.key?.replace('card-', '') ?? 'locked').sort());
      assert.equal(cards.length, spots.length);
      for (const card of cards.filter((one) => one !== 'locked')) assert.ok(spots.includes(card), card);
      await page.shot('.shots/list-landscape.jpg', { quality: 80 });

      // It leads to the same close-up as the picture does.
      const { id, name } = scenarioById('night-train').objects.find((object) => object.id === cards.find((one) => one !== 'locked' && !scenarioById('night-train').puzzles.some((puzzle) => puzzle.id === one)));
      await page.press(`[data-key="card-${id}"]`);
      await page.until((title) => document.querySelector('.panel h2')?.textContent === title, name);
      await back(page);
      assert.deepEqual(page.problems, []);
    });

    await test('a thing says one line, and the rest when asked', async () => {
      const page = await begin(site, 'manor', PORTRAIT, await saveAfter('manor', 'bells', 'dining'));
      await page.hurry(10);
      const object = scenarioById('manor').objects.find((one) => one.location === 'dining' && one.kind === 'observe' && one.clue);
      const whole = object.body.flat(9).filter((block) => typeof block === 'string').join(' ');
      await pressSpot(page, object.id);
      await near(page);
      await still(page);
      await page.shot('.shots/object-portrait.jpg', { quality: 80 });
      assert.equal(await text(page, '.short'), object.clue);
      assert.equal(await page.run(() => document.querySelector('.in-full').open), false);
      await page.press('.in-full summary');
      await page.until(() => document.querySelector('.in-full').open);
      const shown = await text(page, '.panel .story');
      assert.ok(whole && shown.includes(whole.slice(0, 40)), shown);
      await back(page);

      // “Always show the full story text” does what it says, from then on.
      await page.press('#menu-toggle');
      await page.shot('.shots/menu-portrait.jpg', { quality: 80 });
      await page.press('[data-key="words"]');
      await page.press('#menu-toggle');
      await pressSpot(page, object.id);
      await near(page);
      assert.equal(await page.run(() => document.querySelector('.short, .in-full')), null);
      assert.ok((await text(page, '.panel .story')).includes(whole.slice(0, 40)));
      assert.deepEqual(page.problems, []);
    });

    await test('the almanac is all on the page on a phone, each planet beside its sign', async () => {
      const page = await begin(site, 'manor', { ...PORTRAIT, reducedMotion: true }, await saveAfter('manor', 'cabinet', 'library'));
      await pressSpot(page, 'almanac');
      await near(page);
      await page.shot('.shots/almanac-portrait.jpg', { quality: 80 });
      const [{ table }] = scenarioById('manor').objects.find((one) => one.id === 'almanac').body;
      const rows = await page.run(() =>
        [...document.querySelectorAll('.paper tbody tr')].map((row) =>
          [...row.children].map((cell) => {
            const box = cell.getBoundingClientRect();
            const heading = getComputedStyle(cell, '::before').content.replaceAll('"', '');
            return box.left >= 0 && box.right <= window.innerWidth ? [heading, cell.textContent] : 'out of sight';
          }),
        ),
      );
      assert.deepEqual(rows, table.rows.map((row) => row.map((cell, i) => [i ? table.head[i] : 'none', cell])));
      assert.deepEqual(page.problems, []);
    });

    await test('hints come one at a time, and the answer only when it is meant', async () => {
      const puzzle = scenarioById('starship').puzzles.find((one) => one.id === 'coldstart');
      const page = await begin(site, 'starship', PORTRAIT);
      await page.hurry(10);
      await pressSpot(page, 'coldstart');
      await near(page);
      const hints = () => page.run(() => [...document.querySelectorAll('.hints li')].map((hint) => hint.textContent));
      assert.deepEqual(await hints(), []);
      await page.press('.hints button', 'a nudge');
      assert.deepEqual(await hints(), puzzle.hints.slice(0, 1));
      await page.press('.hints button', 'a method');
      assert.deepEqual(await hints(), puzzle.hints.slice(0, 2));
      await page.press('.hints button', 'the answer');
      await page.until(() => document.querySelector('dialog[open]'));
      await page.shot('.shots/hint-portrait.jpg', { quality: 80 });
      await page.press('dialog button', 'Keep thinking');
      assert.deepEqual(await hints(), puzzle.hints.slice(0, 2));
      await page.press('.hints button', 'the answer');
      await page.press('dialog button', 'Show the answer');
      await page.until(() => document.querySelectorAll('.hints li').length === 3);
      assert.deepEqual(await hints(), puzzle.hints);
      assert.deepEqual(page.problems, []);
    });

    await test('with motion, the room comes to rest and stays there', async () => {
      const page = await begin(site, 'manor', DESKTOP);
      await still(page);
      const places = () => page.run(() => [...document.querySelectorAll('.spot, .hud *, .places button')].map((node) => Object.values(node.getBoundingClientRect().toJSON()).map(Math.round).join()));
      const before = await places();
      await new Promise((resolve) => setTimeout(resolve, 1200));
      assert.deepEqual(await places(), before);
      // Only the lamps and the fire go on moving, and nothing that can be pressed.
      const loops = await page.run(() => [...new Set(document.getAnimations().filter((one) => one.playState === 'running').map((one) => one.effect.target.closest('.lights') !== null))]);
      assert.deepEqual(loops, [true]);

      // Up to something, the room swings towards it. Back again, it returns.
      await pressSpot(page, 'honoria');
      assert.equal(await page.run(() => document.querySelector('#app').dataset.cue), 'approach');
      await near(page);
      await back(page);
      assert.equal(await page.run(() => document.querySelector('#app').dataset.cue), 'withdraw');
      await still(page);
      assert.deepEqual(await places(), before);
      // Through a door, the room left behind gives way to the next, and is gone.
      await pressSpot(page, 'to:passage');
      assert.equal(await page.run(() => document.querySelector('#app').dataset.cue), 'onward');
      await still(page);
      assert.equal(await page.run(() => document.querySelectorAll('.world > canvas, .ghost').length), 1);
      assert.deepEqual(page.problems, []);
    });

    await test('with motion turned down nothing moves, and it plays the same', async () => {
      const page = await begin(site, 'manor', { ...PORTRAIT, reducedMotion: true });
      const moving = () => page.run(() => document.getAnimations().filter((one) => one.playState === 'running').length);
      assert.equal(await moving(), 0);
      assert.equal(await page.run(() => document.querySelector('#app').dataset.cue ?? null), null);
      await pressSpot(page, 'to:passage');
      await page.until(() => document.querySelector('#place-title').textContent.includes('Passage'));
      assert.equal(await page.run(() => document.querySelector('.ghost')), null);
      assert.equal(await moving(), 0);
      await pressSpot(page, 'bells');
      await near(page);
      await answer(page, 'manor', scenarioById('manor').puzzles.find((one) => one.id === 'bells'));
      await page.until(() => document.querySelector('.panel.solved'));
      assert.equal(await moving(), 0);
      await page.key('Escape');
      await away(page);
      assert.deepEqual(page.problems, []);

      // The choice in the menu does the same without the device's setting.
      const other = await begin(site, 'manor', DESKTOP);
      await other.press('#menu-toggle');
      await other.press('.motion-choice input');
      assert.equal(await other.run(() => document.documentElement.dataset.motion), 'reduced');
      assert.equal(await other.run(() => document.getAnimations().filter((one) => one.playState === 'running').length), 0);
      await other.press('#menu-toggle');
    });
  }));
