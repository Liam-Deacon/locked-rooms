import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGame } from '../src/game.js';
import { cleanSave, createStorage, emptySave } from '../src/storage.js';
import { scenarios, scenarioById } from '../src/scenarios/index.js';
import { memoryBackend, newEngine, newStorage } from './helpers.mjs';
import { solutions } from './solutions.mjs';

const solveFirst = (game) => {
  const [puzzle] = game.scenario.puzzles;
  return game.submit(puzzle, solutions[game.scenario.id][puzzle.id]);
};

test('each room has its own save', async () => {
  const backend = memoryBackend();
  const storage = createStorage(backend);
  const engine = await newEngine();
  const [manor, ship, train] = scenarios.map((scenario) => createGame(engine, scenario, storage));

  solveFirst(manor);
  solveFirst(ship);
  manor.setNotes('The butler is hiding something.');
  assert.equal(backend.data.size, 2);

  manor.reset();
  assert.equal(backend.data.size, 1);
  assert.equal(manor.solvedCount(), 0);
  assert.equal(manor.save.notes, '');
  assert.equal(ship.solvedCount(), 1);
  assert.equal(train.solvedCount(), 0);
});

test('progress, clues, items, notes and hints survive a reload', async () => {
  const storage = newStorage();
  const manor = scenarioById('manor');
  const game = createGame(await newEngine(), manor, storage);
  game.start();
  game.examine(game.object('programme'));
  game.takeHint(manor.puzzles[0]);
  solveFirst(game);
  game.moveTo('dining');
  game.setNotes('Ask about the soup');

  const reloaded = createGame(await newEngine(), manor, storage);
  assert.equal(reloaded.save.started, true);
  assert.equal(reloaded.currentLocation(), 'dining');
  assert.equal(reloaded.solvedCount(), 1);
  assert.equal(reloaded.hintsUsed(), 1);
  assert.equal(reloaded.save.notes, 'Ask about the soup');
  assert.deepEqual(reloaded.clues().map((clue) => clue.id), ['programme']);
});

test('damaged saves become safe ones', () => {
  for (const bad of [null, 7, 'text', [], { solved: 'yes', hints: 'no', seen: [1, null], notes: {} }]) {
    assert.deepEqual(cleanSave(bad), emptySave());
  }
  const broken = memoryBackend({ 'the-locked-rooms:v1:manor': '{not json' });
  assert.deepEqual(createStorage(broken).load('manor'), emptySave());
});

test('a saved location that is still locked falls back to the first one', async () => {
  const storage = newStorage();
  storage.save('manor', { ...emptySave(), started: true, location: 'study' });
  assert.equal(createGame(await newEngine(), scenarioById('manor'), storage).currentLocation(), 'hall');
});

test('the game stays playable when storage is blocked', async () => {
  const fail = () => {
    throw new Error('blocked');
  };
  for (const backend of [null, { getItem: fail, setItem: fail, removeItem: fail }]) {
    const storage = createStorage(backend);
    const game = createGame(await newEngine(), scenarioById('manor'), storage);
    solveFirst(game);
    assert.equal(game.solvedCount(), 1);
    assert.equal(storage.persistent, false);
    assert.equal(storage.load('manor').solved, 1, 'kept in memory for this visit');
    game.reset();
    assert.equal(storage.load('manor').solved, 0);
  }
});
