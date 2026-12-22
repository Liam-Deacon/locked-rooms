// Independent, local-only saves: one localStorage key per room.
// Falls back to memory when storage is blocked, so the game stays playable.

const PREFIX = 'the-locked-rooms:v1:';
const NOTES_LIMIT = 20000;

export function emptySave() {
  return {
    started: false,
    solved: 0,
    hints: [],
    attempts: [],
    seen: [],
    asked: [],
    location: null,
    notes: '',
  };
}

const strings = (value) =>
  Array.isArray(value) ? [...new Set(value.filter((entry) => typeof entry === 'string'))] : [];

const counts = (value) =>
  Array.isArray(value) ? value.slice(0, 16).map((n) => (Number.isInteger(n) && n >= 0 ? n : 0)) : [];

// Anything unexpected in a stored save becomes a safe default.
export function cleanSave(raw) {
  const save = emptySave();
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return save;
  save.started = raw.started === true;
  save.solved = Number.isInteger(raw.solved) && raw.solved >= 0 ? raw.solved : 0;
  save.hints = counts(raw.hints);
  save.attempts = counts(raw.attempts);
  save.seen = strings(raw.seen);
  save.asked = strings(raw.asked);
  save.location = typeof raw.location === 'string' ? raw.location : null;
  save.notes = typeof raw.notes === 'string' ? raw.notes.slice(0, NOTES_LIMIT) : '';
  return save;
}

export function createStorage(backend) {
  const memory = new Map();
  let persistent = Boolean(backend);

  return {
    get persistent() {
      return persistent;
    },
    load(id) {
      const key = PREFIX + id;
      if (memory.has(key)) return cleanSave(JSON.parse(memory.get(key)));
      try {
        const text = backend?.getItem(key);
        return cleanSave(text ? JSON.parse(text) : null);
      } catch {
        return emptySave();
      }
    },
    save(id, data) {
      const key = PREFIX + id;
      const text = JSON.stringify(cleanSave(data));
      try {
        if (!backend) throw new Error('No storage available');
        backend.setItem(key, text);
        memory.delete(key);
        persistent = true;
      } catch {
        memory.set(key, text);
        persistent = false;
      }
    },
    clear(id) {
      const key = PREFIX + id;
      memory.delete(key);
      try {
        backend?.removeItem(key);
      } catch {
        // Storage is blocked. An empty in-memory save hides any older one.
        memory.set(key, JSON.stringify(emptySave()));
      }
    },
  };
}

// Merely reading window.localStorage can throw when site data is blocked.
export function browserBackend() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
