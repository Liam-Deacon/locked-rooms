import { readFile } from 'node:fs/promises';
import { createEngine } from '../src/engine.js';
import { createStorage } from '../src/storage.js';

const wasm = await readFile(new URL('../src/generated/engine.wasm', import.meta.url));

export const newEngine = () => createEngine(wasm);

export function memoryBackend(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
}

export const newStorage = () => createStorage(memoryBackend());

export const bitsOf = (scenario, ids) =>
  ids.reduce((mask, id) => mask | (1 << scenario.puzzles.find((puzzle) => puzzle.id === id).index), 0);

// Every puzzle that must be solved before this one, directly or indirectly.
export function ancestors(scenario, puzzle, found = new Set()) {
  for (const id of puzzle.requires) {
    if (found.has(id)) continue;
    found.add(id);
    ancestors(scenario, scenario.puzzles.find((other) => other.id === id), found);
  }
  return [...found];
}

export function permutations(list) {
  if (list.length < 2) return [list];
  return list.flatMap((entry, i) =>
    permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [entry, ...rest]),
  );
}
