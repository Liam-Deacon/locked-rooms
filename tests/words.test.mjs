// The short version of the story must never lose a clue.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inShort, materialOf } from '../src/papers.js';
import { scenarios } from '../src/scenarios/index.js';
import { createWords } from '../src/words.js';
import { memoryBackend } from './helpers.mjs';

// Everything told in the story, as main.js tells it: with its short version, or
// without one, in which case it is always shown in full.
const told = (scenario) =>
  scenario.objects.flatMap((object) => [
    ...(object.body ? [{ key: object.id, blocks: object.body, clue: object.kind === 'document' ? null : object.clue }] : []),
    ...(object.topics ?? []).map((topic) => ({ key: `${object.id}#${topic.id}`, blocks: topic.a, clue: topic.clue })),
  ]);

test('nothing is shortened without a clue to stand for it', () => {
  for (const scenario of scenarios) {
    for (const { key, blocks, clue } of told(scenario)) {
      const short = inShort(blocks, clue);
      if (!short) continue;
      assert.equal(short.clue, clue, key);
      assert.ok(clue.length > 10, key);
      // What is written down stays in view, and the rest is one press away.
      assert.deepEqual(blocks.filter((block) => short.written.includes(block) || short.prose.includes(block)), blocks, key);
      assert.ok(short.prose.every((block) => typeof block === 'string'), key);
    }
  }
});

test('evidence is always shown, in short or in full', () => {
  for (const scenario of scenarios) {
    const all = new Map(told(scenario).map((one) => [one.key, one]));
    for (const puzzle of scenario.puzzles) {
      for (const key of puzzle.evidence) {
        const { blocks, clue } = all.get(key);
        assert.ok(blocks.length > 0, key);
        // With no clue, or nothing but writing, the whole of it is on show.
        if (!clue) assert.equal(inShort(blocks, clue), null, key);
      }
    }
  }
});

test('documents are never shortened, and every one is on something', () => {
  for (const scenario of scenarios) {
    const documents = scenario.objects.filter((object) => object.kind === 'document');
    assert.ok(documents.length > 5);
    for (const document of documents) assert.notEqual(materialOf(scenario.id, document.id), 'note', document.id);
  }
});

test('the choice to read everything is remembered', () => {
  const backend = memoryBackend();
  const words = createWords(backend);
  assert.equal(words.full, false);
  words.choose(true);
  assert.equal(createWords(backend).full, true);
  words.choose(false);
  assert.equal(createWords(backend).full, false);
  assert.equal(backend.data.size, 0);
});

test('the choice still works when storage is blocked', () => {
  const fail = () => {
    throw new Error('blocked');
  };
  for (const backend of [null, { getItem: fail, setItem: fail, removeItem: fail }]) {
    const words = createWords(backend);
    words.choose(true);
    assert.equal(words.full, true);
  }
});
