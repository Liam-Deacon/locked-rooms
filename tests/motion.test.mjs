import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { mergeShared, wireSnapshot } from '../lan/state.mjs';
import { createGame } from '../src/game.js';
import { createMotion, cueFor, handAt, optionAt, turnTo, viewOf } from '../src/motion.js';
import { scenarioById } from '../src/scenarios/index.js';
import { memoryBackend, newEngine, newStorage } from './helpers.mjs';
import { solutions } from './solutions.mjs';

const css = await readFile(new URL('../src/motion.css', import.meta.url), 'utf8');

const newGame = async (id = 'manor', storage = newStorage()) =>
  createGame(await newEngine(), scenarioById(id), storage);

// Follows one screen the way main.js does: each view is compared with the last.
function screen(game) {
  let shown = null;
  return (open, byPlayer = true) => {
    const view = viewOf(game, open);
    const cue = cueFor(shown, view, byPlayer);
    shown = view;
    return cue;
  };
}

const solve = (game, puzzle) => game.submit(puzzle, solutions[game.scenario.id][puzzle.id]);

test('each step the player takes has its own movement', async () => {
  const game = await newGame();
  const [bells] = game.scenario.puzzles;
  const look = screen(game);
  const puzzle = { type: 'puzzle', id: bells.id };

  assert.equal(look(null), 'arrive');
  game.start();
  assert.equal(look(null), 'enter');
  assert.equal(look({ type: 'object', id: 'programme' }), 'approach');
  assert.equal(look(null), 'withdraw');
  game.moveTo('passage');
  assert.equal(look(null), 'onward');
  assert.equal(look(puzzle), 'approach');
  solve(game, bells);
  assert.equal(look(puzzle), 'unlock');
  assert.equal(look(null), 'withdraw');
  game.moveTo('hall');
  assert.equal(look(null), 'back');
  assert.equal(look(null), null, 'staying put moves nothing');
  assert.equal(cueFor(viewOf(game, null), null, true), null, 'the lobby is still');
});

test('a wrong or unfinished answer never unlocks', async () => {
  const game = await newGame();
  const [bells] = game.scenario.puzzles;
  const look = screen(game);
  game.start();
  look({ type: 'puzzle', id: bells.id });
  for (const answer of [[], ['library']]) {
    game.submit(bells, answer);
    assert.equal(look({ type: 'puzzle', id: bells.id }), null);
  }
});

test('a restored save appears without celebration, then or later', async () => {
  const storage = newStorage();
  const before = await newGame('manor', storage);
  const [bells] = before.scenario.puzzles;
  before.start();
  solve(before, bells);

  const look = screen(await newGame('manor', storage));
  assert.equal(look(null, false), null);
  assert.equal(look({ type: 'puzzle', id: bells.id }), 'approach', 'reading it again is not solving it');
});

test('a puzzle solved by a partner appears without celebration, then or later', async () => {
  const mine = await newGame();
  const theirs = await newGame();
  const [bells] = mine.scenario.puzzles;
  const puzzle = { type: 'puzzle', id: bells.id };
  const look = screen(mine);
  mine.start();
  look(puzzle);

  solve(theirs, bells);
  mine.restoreSession(mergeShared(mine.save, wireSnapshot(theirs.save), mine.scenario.puzzles.length));
  assert.equal(mine.isSolved(bells), true);
  assert.equal(look(puzzle, false), null);
  assert.equal(look(puzzle), null);
  assert.equal(look(null), 'withdraw');
  assert.equal(look(puzzle), 'approach');
});

test('choosing a movement leaves the save alone', async () => {
  const game = await newGame();
  game.start();
  const before = structuredClone(game.save);
  screen(game)({ type: 'puzzle', id: game.scenario.puzzles[0].id });
  assert.deepEqual(game.save, before);
});

test('the device setting wins, and the player’s choice is remembered', () => {
  const backend = memoryBackend();
  const device = { matches: false };
  const motion = createMotion(backend, device);
  assert.equal(motion.reduced, false);

  motion.choose(true);
  assert.equal(motion.reduced, true);
  assert.equal(createMotion(backend, device).reduced, true);

  motion.choose(false);
  assert.equal(createMotion(backend, device).reduced, false);
  assert.equal(backend.data.size, 0);

  device.matches = true;
  assert.equal(motion.reduced, true);
  assert.equal(motion.byDevice, true);
});

test('the motion choice still works when storage is blocked', () => {
  const fail = () => {
    throw new Error('blocked');
  };
  for (const backend of [null, { getItem: fail, setItem: fail, removeItem: fail }]) {
    const motion = createMotion(backend, { matches: false });
    motion.choose(true);
    assert.equal(motion.reduced, true);
    motion.choose(false);
    assert.equal(motion.reduced, false);
  }
});

test('dials turn the shorter way and stop on the right mark', () => {
  assert.equal(turnTo(0, 30), 30);
  assert.equal(turnTo(0, 330), -30);
  assert.equal(turnTo(330, 0), 360);
  assert.equal(turnTo(-30, 300), -60);
  for (const from of [-750, -30, 0, 200, 1110]) {
    for (let to = 0; to < 360; to += 12) {
      const end = turnTo(from, to);
      assert.ok(Math.abs(end - from) <= 180);
      assert.equal((((end - to) % 360) + 360) % 360, 0);
    }
  }
});

test('dragging a dial picks the option it points at', () => {
  assert.equal(optionAt(0, 12), 0);
  assert.equal(optionAt(-0.25, 12), 9);
  assert.equal(optionAt(0.99, 12), 0);
  for (const [count, offset] of [[3, 0], [12, 0], [12, 1], [30, 0]]) {
    for (let at = 0; at < count; at += 1) assert.equal(optionAt((at + offset) / count, count, offset), at);
  }
});

test('every movement has a style, and no loop is fast enough to flash', () => {
  for (const cue of ['arrive', 'enter', 'approach', 'withdraw', 'onward', 'back', 'unlock']) {
    assert.ok(css.includes(`[data-cue='${cue}']`), cue);
  }
  const loops = [...css.matchAll(/animation: [\w-]+ ([\d.]+)s[^;]*infinite/g)].map(([, seconds]) => Number(seconds));
  assert.equal(loops.length, css.match(/infinite/g).length);
  assert.ok(Math.min(...loops) >= 2);
});


test('left, middle and right dial hints point in their labelled direction', () => {
  const bird = scenarioById('night-train').puzzles.find((p) => p.id === 'nightingale');
  for (const row of bird.rows.slice(0, 2)) {
    assert.equal(row.offset, -1);
    assert.equal(optionAt(-0.25, 3, row.offset), 0);
    assert.equal(optionAt(0, 3, row.offset), 1);
    assert.equal(optionAt(0.25, 3, row.offset), 2);
  }
});

test('clock selects the visible hand, including minute shaft and hour tip', () => {
  const hour = { reach: 14, angle: 0, at: 11 };
  const minute = { reach: 22, angle: 90, at: 15 };
  const hands = [hour, minute];
  assert.equal(handAt(0, -15.5, hands), hour);
  assert.equal(handAt(10, 0, hands), minute);
  assert.equal(handAt(22, 0, hands), minute);
  assert.equal(handAt(0, -17, hands), hour);
  assert.equal(handAt(0, 20, hands), minute);
  hour.at = minute.at = -1;
  assert.equal(handAt(0, -17, hands), hour);
  assert.equal(handAt(0, -20, hands), minute);
  assert.equal(handAt(30, 0, [hour]), hour);
});
