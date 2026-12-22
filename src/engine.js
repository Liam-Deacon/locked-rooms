// Thin, typed-by-convention bridge to engine.wasm. All rules live in the WASM
// module; this file only moves text and numbers across the boundary.

export const RESULT = Object.freeze({
  INVALID: -1,
  WRONG: 0,
  SOLVED: 1,
  LOCKED: 2,
  ALREADY_SOLVED: 3,
});

export const MAX_HINTS = 3;

export class EngineError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = 'EngineError';
  }
}

export async function createEngine(source) {
  let instance;
  try {
    const result = await WebAssembly.instantiate(source, {});
    instance = result.instance ?? result;
  } catch (cause) {
    throw new EngineError('The puzzle engine could not start in this browser.', { cause });
  }
  return wrap(instance.exports);
}

export async function loadEngine(url) {
  if (typeof WebAssembly !== 'object') {
    throw new EngineError(
      'This browser does not support WebAssembly, or it has been switched off. The rooms need it to check your answers.',
    );
  }
  let response;
  try {
    response = await fetch(url);
  } catch (cause) {
    throw new EngineError('The puzzle engine could not be loaded. Check your connection and try again.', { cause });
  }
  if (!response.ok) {
    throw new EngineError(`The puzzle engine file is missing (status ${response.status}).`);
  }
  return createEngine(await response.arrayBuffer());
}

function wrap(wasm) {
  const encoder = new TextEncoder();
  const capacity = wasm.input_capacity();

  // Returns the byte length written, or 0 when the text cannot be an answer.
  function write(text) {
    const bytes = encoder.encode(text);
    if (bytes.length > capacity) return 0;
    new Uint8Array(wasm.memory.buffer, wasm.input_ptr(), capacity).set(bytes);
    return bytes.length;
  }

  return Object.freeze({
    puzzleCount: (s) => wasm.puzzle_count(s),
    prereq: (s, p) => wasm.prereq(s, p),
    solvedMask: (s) => wasm.solved_mask(s),
    solvedCount: (s) => wasm.solved_count(s),
    hasAll: (s, mask) => wasm.has_all(s, mask) === 1,
    isSolved: (s, p) => wasm.is_solved(s, p) === 1,
    isUnlocked: (s, p) => wasm.is_unlocked(s, p) === 1,
    isComplete: (s) => wasm.is_complete(s) === 1,
    progress: (s) => wasm.progress(s),
    attempts: (s, p) => wasm.attempts(s, p),
    submit: (s, p, text) => wasm.submit(s, p, write(text)),
    matchingParts: (s, p, text) => wasm.matching_parts(s, p, write(text)),
    hintLevel: (s, p) => wasm.hint_level(s, p),
    takeHint: (s, p) => wasm.take_hint(s, p),
    hintsUsed: (s) => wasm.hints_used(s),
    reset: (s) => wasm.reset(s),
    restore(s, { solved = 0, hints = [], attempts = [] } = {}) {
      wasm.reset(s);
      const accepted = wasm.restore_solved(s, solved | 0);
      for (let p = 0; p < wasm.puzzle_count(s); p += 1) {
        wasm.restore_puzzle(s, p, (hints[p] ?? 0) | 0, (attempts[p] ?? 0) | 0);
      }
      return accepted;
    },
    snapshot(s) {
      const count = wasm.puzzle_count(s);
      return {
        solved: wasm.solved_mask(s),
        hints: Array.from({ length: count }, (_, p) => wasm.hint_level(s, p)),
        attempts: Array.from({ length: count }, (_, p) => wasm.attempts(s, p)),
      };
    },
  });
}
