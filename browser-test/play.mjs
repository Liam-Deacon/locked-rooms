// Plays a whole story in the built site, only by pressing what is on the screen.
import assert from 'node:assert/strict';
import { scenarioById } from '../src/scenarios/index.js';
import { solutions } from '../tests/solutions.mjs';
import { begin, still } from './site.mjs';

const key = (name) => `[data-key="${name}"]`;

export const at = (page) => page.run(() => document.querySelector('#place-title').textContent);

// Waits for the view to stop moving, as anyone would before they press.
const settled = (page) =>
  page.until(() => !document.getAnimations().some((one) => one.playState === 'running' && one.effect.target?.matches('.world, .near, .panel, .paper, .hud, .places')));

// Looks along the room, as a thumb would, until something is clear of the edges.
async function lookTo(page, selector) {
  await settled(page);
  await page.run((query) => {
    const pan = document.querySelector('.pan');
    const spot = document.querySelector(query).getBoundingClientRect();
    const view = pan.getBoundingClientRect();
    pan.scrollLeft += spot.left + spot.width / 2 - view.left - view.width / 2;
  }, selector);
}

export async function pressSpot(page, id) {
  await lookTo(page, key(`spot-${id}`));
  await page.press(key(`spot-${id}`));
}

export async function near(page) {
  await page.until(() => document.querySelector('.near .panel'));
  await settled(page);
}
export const away = (page) => page.until(() => !document.querySelector('.near'));

export async function back(page) {
  await page.press('.panel .back');
  await away(page);
}

// ---- Solving, one kind of puzzle at a time ----

async function pressEach(page, ids, name = (id) => id) {
  for (const id of ids) await page.press(`.widget ${key(name(id))}`);
}

const solvers = {
  sequence: (page, puzzle, answer) => pressEach(page, answer),
  route: (page, puzzle, answer) => pressEach(page, answer),
  toggle: (page, puzzle, answer) => pressEach(page, puzzle.rows.filter((row) => answer[row.id]).map((row) => row.id)),
  combine: (page, puzzle, answer) => pressEach(page, answer, (id) => `${puzzle.id}-${id}`),
  async allocate(page, puzzle, answer) {
    for (const row of puzzle.rows) await pressEach(page, Array(answer[row.id]).fill(row.id), (id) => `${id}-more`);
  },
  async text(page, puzzle, answer) {
    await page.press(`.widget input`);
    await page.type(answer);
  },
  // Each dial goes the shorter way round with its arrow buttons.
  async dials(page, puzzle, answer) {
    for (const [i, row] of puzzle.rows.entries()) {
      const options = row.options ?? puzzle.options;
      const to = options.findIndex((option) => option.id === answer[row.id]);
      const onward = to < options.length / 2;
      const times = onward ? to + 1 : options.length - to;
      await page.run((at, way, count) => {
        const button = [...document.querySelectorAll('.widget .row')][at].querySelectorAll('.stepper button')[way];
        for (let press = 1; press < count; press += 1) button.click();
      }, i, onward ? 1 : 0, times);
      await page.press(`.widget .row:nth-child(${i + 1}) .stepper button:nth-of-type(${onward ? 2 : 1})`);
    }
  },
  async assign(page, puzzle, answer) {
    if (await page.run(() => Boolean(document.querySelector('.widget.statement')))) {
      for (const row of puzzle.rows) await page.press(`#${puzzle.id}-${row.id}-${answer[row.id]}`);
      return;
    }
    // People are always what is moved, whichever way round the answer is.
    for (const row of puzzle.rows) {
      const flip = await page.run((query) => Boolean(document.querySelector(query)), key(`held-${row.id}`));
      const [card, slot] = flip ? [row.id, answer[row.id]] : [answer[row.id], row.id];
      await page.press(key(`held-${card}`));
      await page.press(key(`slot-${slot}`));
    }
  },
};

export async function answer(page, scenarioId, puzzle) {
  await solvers[puzzle.type](page, puzzle, solutions[scenarioId][puzzle.id]);
  await page.press('.try button');
}

// ---- Exploring ----

const newSpots = (page) =>
  page.run(() => [...document.querySelectorAll('.spot.fresh:not(.puzzle)')].map((spot) => spot.dataset.key.replace('spot-', '')));

// Presses everything in the room that has something new to say.
export async function explore(page, seen) {
  for (let list = await newSpots(page); list.length; list = await newSpots(page)) {
    const id = list[0];
    await pressSpot(page, id);
    await near(page);
    seen.push(id);
    const topics = await page.run(() => [...document.querySelectorAll('.topic')].map((topic) => topic.dataset.key));
    for (const topic of topics) {
      if (await page.run((query) => Boolean(document.querySelector(`${query} .new`)), key(topic))) await page.press(key(topic));
    }
    await back(page);
  }
}

// Walks to a place through the doors in the pictures.
export async function walk(page, to) {
  const here = () => page.run(() => document.querySelector('#places [aria-current]').dataset.key.replace('place-', ''));
  const doors = () => page.run(() => [...document.querySelectorAll('.spot.exit:not(.locked)')].map((spot) => spot.dataset.key.replace('spot-to:', '')));
  const start = await here();
  if (start === to) return;
  // Finds the way as a player would, by trying doors and remembering them.
  const visited = new Set([start]);
  const search = async () => {
    const from = await here();
    const ways = await doors();
    if (ways.includes(to)) {
      await pressSpot(page, `to:${to}`);
      return true;
    }
    for (const next of ways.filter((way) => !visited.has(way))) {
      visited.add(next);
      await pressSpot(page, `to:${next}`);
      if (await search()) return true;
      await pressSpot(page, `to:${from}`);
    }
    return false;
  };
  assert.ok(await search(), `there is no way from ${start} to ${to}`);
  assert.equal(await here(), to);
}

// The whole story, from “Begin” to the ending.
export async function playThrough(site, scenarioId, size, name) {
  const scenario = scenarioById(scenarioId);
  const page = await begin(site, scenarioId, size);
  await page.hurry(10);
  const seen = [];
  const look = async () => {
    const news = () => page.run(() => [...document.querySelectorAll('#places button')].filter((place) => place.querySelector('.new')).map((place) => place.dataset.key.replace('place-', '')));
    for (let list = await news(); list.length; list = await news()) {
      await walk(page, list[0]);
      await explore(page, seen);
    }
  };
  for (const puzzle of [...scenario.puzzles].sort((a, b) => a.index - b.index)) {
    await look();
    await walk(page, puzzle.location);
    await pressSpot(page, puzzle.id);
    await near(page);
    // Everything found by looking is enough: nothing that matters was missed.
    const evidence = await page.run(() => document.querySelector('.evidence').textContent);
    assert.match(evidence, /everything that matters/, `${puzzle.id}: ${evidence}`);
    await answer(page, scenarioId, puzzle);
    await page.until(() => document.querySelector('.panel.solved, .feedback.wrong'));
    assert.ok(await page.run(() => Boolean(document.querySelector('.panel.solved'))), `${puzzle.id} was not solved`);
    await still(page);
    await page.shot(`.shots/${name}-${puzzle.id}-solved.jpg`, { quality: 80 });
    if (puzzle !== scenario.puzzles.at(-1)) await back(page);
  }
  await page.press('.panel button', 'See how it ends');
  await page.until(() => document.querySelector('.ending'));
  await still(page);
  await page.shot(`.shots/${name}-ending.jpg`, { quality: 80 });
  assert.deepEqual([...new Set(seen)].sort(), scenario.objects.map((object) => object.id).sort(), 'everything was looked at from the pictures');
  assert.match(await page.run(() => document.querySelector('.ending').textContent), /without a single hint/);
  assert.deepEqual(page.problems, []);
  // Nothing was fetched from anywhere but the site itself.
  const elsewhere = page.requests.filter((url) => !url.startsWith(site.url) && !/^(data|blob):/.test(url));
  assert.deepEqual(elsewhere, []);
}
