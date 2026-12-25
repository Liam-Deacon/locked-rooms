// Finding the way about: doors, Back, Escape, the browser's own Back, reloading,
// and where the keyboard focus goes each time.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { at, away, back, near, pressSpot } from './play.mjs';
import { saveAfter } from './saves.mjs';
import { begin, DESKTOP, PORTRAIT, withSite } from './site.mjs';

const focused = (page) => page.run(() => document.activeElement.dataset.key ?? document.activeElement.id ?? document.activeElement.tagName);
const focusedText = (page) => page.run(() => document.activeElement.textContent);

test('moving about, near and far', { timeout: 90000 }, () =>
  withSite(async (site) => {
    await test('from the front page into a room, and all the way out again', async () => {
      const page = await site.browser.page(DESKTOP);
      await page.open(site.url);
      await page.until(() => document.querySelector('.lobby'));
      assert.match(await page.run(() => document.querySelector('.how').textContent), /AboutMerry Christmas Sunshine$/);

      await page.press('.room-card a', 'Enter');
      await page.until(() => document.querySelector('.cover'));
      // Only the title, the setting and one line come before the game itself.
      const words = await page.run(() => document.querySelector('.cover-text').innerText.split(/\s+/).length);
      assert.ok(words < 60, `${words} words before the game`);
      assert.equal(await page.run(() => document.querySelector('.tale').open), false);

      await page.press('.cover button', 'Begin');
      await page.until(() => document.querySelector('.world'));
      assert.equal(await focused(page), 'place-title');

      // The browser's Back leaves a close-up first, then the room.
      await pressSpot(page, 'honoria');
      await near(page);
      await page.run(() => window.history.back());
      await away(page);
      assert.equal(await at(page), 'The Great Hall');
      assert.equal(await focused(page), 'spot-honoria');
      await page.run(() => window.history.back());
      await page.until(() => document.querySelector('.lobby'));
      assert.deepEqual(page.problems, []);
    });

    await test('each way back from a close-up returns the focus to what was pressed', async () => {
      const page = await begin(site, 'manor', DESKTOP);
      await page.hurry(10);
      const open = async () => {
        await pressSpot(page, 'honoria');
        await near(page);
        // The name of the thing is read out first.
        assert.match(await focusedText(page), /Honoria/);
      };
      await open();
      await back(page);
      assert.equal(await focused(page), 'spot-honoria');

      await open();
      await page.key('Escape');
      await away(page);
      assert.equal(await focused(page), 'spot-honoria');

      // Back by the page's own button leaves no step behind in the history.
      assert.equal(await page.run(() => window.history.state?.near ?? null), null);
      assert.deepEqual(page.problems, []);
    });

    await test('the keyboard alone is enough', async () => {
      const page = await begin(site, 'manor', DESKTOP);
      await page.hurry(10);
      const tabTo = async (key) => {
        for (let presses = 0; presses < 40; presses += 1) {
          await page.key('Tab');
          if ((await focused(page)) === key) return;
        }
        assert.fail(`Tab never reached ${key}`);
      };
      await tabTo('spot-honoria');
      // What has the focus says what it is.
      assert.equal(await page.run(() => getComputedStyle(document.activeElement.querySelector('.spot-name')).opacity), '1');
      await page.key('Enter');
      await near(page);
      // The room behind a close-up cannot be reached from the keyboard.
      assert.equal(await page.run(() => document.querySelector('.pan').inert), true);
      await tabTo('back');
      await page.key('Enter');
      await away(page);
      await tabTo('spot-to:passage');
      await page.key('Enter');
      await page.until(() => document.querySelector('#place-title').textContent.includes('Passage'));
      assert.equal(await focused(page), 'place-title');
      assert.deepEqual(page.problems, []);
    });

    await test('a locked door says so, and stays shut', async () => {
      const page = await begin(site, 'manor', PORTRAIT);
      await page.hurry(10);
      const locked = await page.run(() => document.querySelector('.spot.exit.locked').dataset.key.replace('spot-', ''));
      await pressSpot(page, locked);
      await page.until(() => document.querySelector('.toast').textContent.includes('is locked'));
      assert.equal(await at(page), 'The Great Hall');
      assert.equal(await page.run(() => document.querySelector('.near')), null);
      assert.deepEqual(page.problems, []);
    });

    await test('a reload keeps the place, the clues and the notes', async () => {
      const save = await saveAfter('starship', 'pods', 'garden');
      const page = await begin(site, 'starship', PORTRAIT, save);
      await page.hurry(10);
      const place = await at(page);
      const solved = await page.run(() => document.querySelector('.progress').textContent);
      await page.press('#notebook-toggle');
      await page.until(() => getComputedStyle(document.querySelector('#notebook')).visibility === 'visible');
      const clues = await page.run(() => document.querySelectorAll('#notebook .clues li').length);
      assert.ok(clues > 3);
      await page.press('#notes');
      await page.type('Ask Wren about the vines');
      await page.press('.notebook-close');
      assert.equal(await focused(page), 'notebook-toggle');

      await page.open(`${site.url}?again#/starship`);
      await page.until(() => document.querySelector('.world'));
      assert.equal(await at(page), place);
      assert.equal(await page.run(() => document.querySelector('.progress').textContent), solved);
      assert.equal(await page.run(() => document.querySelectorAll('#notebook .clues li').length), clues);
      assert.equal(await page.run(() => document.querySelector('#notes').value), 'Ask Wren about the vines');
      assert.deepEqual(page.problems, []);
    });
  }));
