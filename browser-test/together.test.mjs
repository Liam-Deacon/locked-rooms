// Two players on two devices, joined through the real host on the local network.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { copyFile, cp, mkdir, mkdtemp, rm } from 'node:fs/promises';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { scenarioById } from '../src/scenarios/index.js';
import { answer, at, back, explore, near, pressSpot, walk } from './play.mjs';
import { begin, DESKTOP, PORTRAIT, withSite } from './site.mjs';

const freePort = () =>
  new Promise((resolve, reject) => {
    const server = net.createServer();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

// Runs the host as `npm run lan` does, from a copy with the built game beside it.
async function withHost(folder, job) {
  const root = await mkdtemp(join(tmpdir(), 'locked-rooms-together-'));
  let host;
  try {
    await mkdir(join(root, 'lan'));
    await copyFile(new URL('../lan/host.mjs', import.meta.url), join(root, 'lan', 'host.mjs'));
    await cp(folder, join(root, 'dist'), { recursive: true });
    const port = await freePort();
    host = spawn(process.execPath, [join(root, 'lan', 'host.mjs')], {
      env: { ...process.env, PORT: String(port), LAN_TEST_LOOPBACK: '1' },
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    const code = await new Promise((resolve, reject) => {
      let output = '';
      host.stdout.on('data', (part) => {
        output += part;
        const found = /Room invite code: ([\w-]{8})/.exec(output);
        if (found) resolve(found[1]);
      });
      host.on('exit', () => reject(new Error(`The host stopped.\n${output}`)));
    });
    return await job(`http://127.0.0.1:${port}/`, code);
  } finally {
    host?.kill();
    await rm(root, { recursive: true, force: true });
  }
}

async function join_(page, code) {
  await page.press('#menu-toggle');
  await page.press('#lan-launch');
  await page.press('#lan-code');
  await page.type(code);
  await page.press('.lan-dialog button', 'Join room');
  await page.until(() => document.querySelector('#lan-feedback').textContent.startsWith('Connected to'));
  await page.press('.lan-dialog button', 'Keep playing');
}

test('two players share what they find and solve, and look where they like', { timeout: 90000 }, () =>
  withSite(({ browser, folder }) =>
    withHost(folder, async (url, code) => {
      const site = { browser, url };
      const [one, two] = await Promise.all([begin(site, 'manor', DESKTOP), begin(site, 'manor', PORTRAIT)]);
      await Promise.all([one.hurry(10), two.hurry(10)]);
      await join_(one, code);
      await join_(two, code);
      const badge = (page) => page.run(() => document.querySelector('.hud #lan-launch')?.textContent);
      assert.deepEqual([await badge(one), await badge(two)], ['Co-op connected', 'Co-op connected']);

      const clues = (page) => page.run(() => document.querySelectorAll('#notebook .clues li').length);
      assert.equal(await clues(two), 0);

      // The first player looks round the hall. The second stays with one thing.
      await pressSpot(two, 'honoria');
      await near(two);
      await explore(one, []);
      const found = await clues(one);
      assert.ok(found > 1);
      await two.until((count) => document.querySelectorAll('#notebook .clues li').length === count, found);
      assert.match(await two.run(() => document.querySelector('.panel h2').textContent), /Honoria/);
      assert.equal(await two.run(() => document.querySelectorAll('.near').length), 1);

      // A puzzle one player solves is solved for both, and opens the same doors.
      const bells = scenarioById('manor').puzzles.find((puzzle) => puzzle.id === 'bells');
      await walk(one, bells.location);
      await explore(one, []);
      await pressSpot(one, 'bells');
      await near(one);
      await answer(one, 'manor', bells);
      await one.until(() => document.querySelector('.panel.solved'));
      await two.until(() => /^1 of 9/.test(document.querySelector('.progress').textContent));
      assert.equal(await at(two), 'The Great Hall');
      const doors = (page) => page.run(() => [...document.querySelectorAll('#places button')].map((place) => place.dataset.key));
      assert.deepEqual(await doors(two), await doors(one));
      await back(two);
      await walk(two, 'passage');
      await pressSpot(two, 'bells');
      await near(two);
      assert.ok(await two.run(() => Boolean(document.querySelector('.panel.solved'))));

      // Leaving goes back to the player's own save, which never changed.
      await two.press('#lan-launch');
      await two.press('.lan-dialog button', 'Leave co-op');
      await two.until(() => /^0 of 9/.test(document.querySelector('.progress')?.textContent ?? ''));
      assert.deepEqual([...one.problems, ...two.problems], []);
    }),
  ));
