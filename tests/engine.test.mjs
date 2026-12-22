import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEngine, EngineError, RESULT } from '../src/engine.js';
import { newEngine } from './helpers.mjs';

const MANOR = 0;
const SHIP = 1;
const TRAIN = 2;
const BELLS = 'blue,conservatory,dining,music';

test('starts empty, with only the first puzzle open in each room', async () => {
  const engine = await newEngine();
  assert.deepEqual([MANOR, SHIP, TRAIN].map(engine.puzzleCount), [9, 8, 8]);
  for (const s of [MANOR, SHIP, TRAIN]) {
    assert.equal(engine.solvedMask(s), 0);
    assert.equal(engine.progress(s), 0);
    assert.equal(engine.isComplete(s), false);
    for (let p = 0; p < engine.puzzleCount(s); p += 1) assert.equal(engine.isUnlocked(s, p), p === 0);
  }
});

test('accepts a correct answer once and opens what depends on it', async () => {
  const engine = await newEngine();
  assert.equal(engine.submit(MANOR, 0, BELLS), RESULT.SOLVED);
  assert.equal(engine.isSolved(MANOR, 0), true);
  assert.equal(engine.isUnlocked(MANOR, 1), true);
  assert.equal(engine.isUnlocked(MANOR, 2), false);
  assert.equal(engine.submit(MANOR, 0, BELLS), RESULT.ALREADY_SOLVED);
  assert.equal(engine.attempts(MANOR, 0), 1);
  assert.equal(engine.progress(MANOR), 11);
});

test('rejects wrong, partial, extended, empty and oversized answers', async () => {
  const engine = await newEngine();
  const wrong = ['library,dining', 'blue', `${BELLS},library`, BELLS.toUpperCase(), '', 'x'.repeat(500)];
  for (const answer of wrong) assert.equal(engine.submit(MANOR, 0, answer), RESULT.WRONG, answer);
  assert.equal(engine.solvedMask(MANOR), 0);
  assert.equal(engine.attempts(MANOR, 0), wrong.length);
});

test('refuses a correct answer while prerequisites are unsolved', async () => {
  const engine = await newEngine();
  assert.equal(engine.submit(MANOR, 5, 'homes'), RESULT.LOCKED);
  assert.equal(engine.attempts(MANOR, 5), 0);
  assert.equal(engine.solvedMask(MANOR), 0);
});

test('needs every prerequisite, not just one of them', async () => {
  const engine = await newEngine();
  const upToWritingBox = 0b000111111;
  engine.restore(MANOR, { solved: upToWritingBox });
  assert.equal(engine.isUnlocked(MANOR, 7), false);
  engine.restore(MANOR, { solved: upToWritingBox | 0b001000000 });
  assert.equal(engine.isUnlocked(MANOR, 7), true);
});

test('handles invalid scenario and puzzle numbers safely', async () => {
  const engine = await newEngine();
  for (const [s, p] of [[-1, 0], [3, 0], [0, 9], [1, 8], [0, -1]]) {
    assert.equal(engine.submit(s, p, BELLS), RESULT.INVALID);
    assert.equal(engine.isUnlocked(s, p), false);
    assert.equal(engine.takeHint(s, p), 0);
  }
  assert.equal(engine.puzzleCount(3), 0);
  assert.equal(engine.isComplete(3), false);
});

test('keeps the three rooms separate', async () => {
  const engine = await newEngine();
  engine.submit(MANOR, 0, BELLS);
  engine.takeHint(MANOR, 1);
  engine.submit(SHIP, 0, 'nonsense');

  assert.deepEqual([MANOR, SHIP, TRAIN].map(engine.solvedMask), [1, 0, 0]);
  assert.deepEqual([MANOR, SHIP, TRAIN].map(engine.hintsUsed), [1, 0, 0]);
  assert.deepEqual([MANOR, SHIP, TRAIN].map((s) => engine.attempts(s, 0)), [1, 1, 0]);
  assert.equal(engine.submit(TRAIN, 0, BELLS), RESULT.WRONG, 'another room’s answer does not work here');

  engine.reset(MANOR);
  assert.equal(engine.solvedMask(MANOR), 0);
  assert.equal(engine.hintsUsed(MANOR), 0);
  assert.equal(engine.attempts(SHIP, 0), 1, 'resetting one room leaves the others alone');
});

test('counts hints up to three, and never for locked or solved puzzles', async () => {
  const engine = await newEngine();
  assert.deepEqual([1, 2, 3, 4].map(() => engine.takeHint(TRAIN, 0)), [1, 2, 3, 3]);
  assert.equal(engine.takeHint(TRAIN, 1), 0);
  engine.submit(SHIP, 0, '6,3,2,3,0');
  assert.equal(engine.takeHint(SHIP, 0), 0);
  assert.equal(engine.hintsUsed(TRAIN), 3);
  assert.equal(engine.hintsUsed(SHIP), 0);
});

test('reports matching parts only after two attempts', async () => {
  const engine = await newEngine();
  engine.restore(SHIP, { solved: 1 });
  const guess = 'imara,pell,suri,dov,juno';
  assert.equal(engine.matchingParts(SHIP, 1, guess), -1);
  engine.submit(SHIP, 1, guess);
  assert.equal(engine.matchingParts(SHIP, 1, guess), -1);
  engine.submit(SHIP, 1, guess);
  assert.equal(engine.matchingParts(SHIP, 1, guess), 3);
  assert.equal(engine.matchingParts(SHIP, 1, 'imar,pelle,juno,x,'), 1, 'parts must match in full');
  assert.equal(engine.matchingParts(SHIP, 2, guess), -1, 'locked puzzles reveal nothing');
});

test('restores a snapshot exactly', async () => {
  const first = await newEngine();
  first.submit(MANOR, 0, BELLS);
  first.submit(MANOR, 1, 'wrong');
  first.takeHint(MANOR, 1);
  const snapshot = first.snapshot(MANOR);

  const second = await newEngine();
  second.restore(MANOR, JSON.parse(JSON.stringify(snapshot)));
  assert.deepEqual(second.snapshot(MANOR), snapshot);
});

test('repairs an impossible or damaged save', async () => {
  const engine = await newEngine();
  assert.equal(engine.restore(MANOR, { solved: 1 << 8 }), 0, 'the finale alone is unreachable');
  assert.equal(engine.restore(MANOR, { solved: 0b101 }), 0b001);
  assert.equal(engine.restore(MANOR, { solved: 1 | (1 << 12) }), 1, 'unknown bits are dropped');
  engine.restore(MANOR, { solved: 0, hints: [99, 2], attempts: [-5, 4] });
  assert.equal(engine.hintLevel(MANOR, 0), 0);
  assert.equal(engine.hintLevel(MANOR, 1), 0, 'locked puzzles cannot carry hints');
  assert.equal(engine.attempts(MANOR, 0), 0);
});

test('gives a readable error when the module is damaged', async () => {
  await assert.rejects(createEngine(new Uint8Array([1, 2, 3, 4])), EngineError);
});
