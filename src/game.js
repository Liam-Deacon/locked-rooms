// Connects one scenario's story data to the WASM engine and a save.
// No DOM access, so the whole game can be played through in unit tests.
import { RESULT } from './engine.js';
import { cleanSave, emptySave } from './storage.js';

// Turns a widget's value into the text the engine compares.
export function encodeAnswer(puzzle, value) {
  switch (puzzle.type) {
    case 'sequence':
    case 'route':
      return value.join(',');
    case 'combine':
      return [...value].sort().join(',');
    case 'text':
      return value
        .normalize('NFD')
        .toLowerCase()
        .replace(/[^a-z]/g, '');
    case 'toggle':
      return puzzle.rows.map((row) => (value[row.id] ? 1 : 0)).join(',');
    case 'assign':
    case 'dials':
    case 'allocate':
      return puzzle.rows.map((row) => value[row.id] ?? '').join(',');
    default:
      throw new Error(`Unknown puzzle type: ${puzzle.type}`);
  }
}

export function emptyValue(puzzle) {
  switch (puzzle.type) {
    case 'sequence':
    case 'route':
    case 'combine':
      return [];
    case 'text':
      return '';
    case 'allocate':
      return Object.fromEntries(puzzle.rows.map((row) => [row.id, 0]));
    default:
      return {};
  }
}

// Returns a message when the answer is unfinished, so that an incomplete
// attempt is never counted as a wrong one.
export function whyNotReady(puzzle, value) {
  switch (puzzle.type) {
    case 'sequence':
      return value.length ? null : 'Choose at least one first.';
    case 'route':
      return value.at(-1) === puzzle.end ? null : 'Your course has not reached its destination yet.';
    case 'combine':
      return value.length >= 2 ? null : 'Choose at least two things to bring together.';
    case 'text':
      return encodeAnswer(puzzle, value).length === puzzle.maxLength
        ? null
        : `This needs ${puzzle.maxLength} letters.`;
    case 'assign':
    case 'dials':
      return puzzle.rows.every((row) => value[row.id]) ? null : 'Fill in every line first.';
    case 'allocate': {
      const spent = puzzle.rows.reduce((sum, row) => sum + value[row.id], 0);
      return spent === puzzle.total
        ? null
        : `You have shared out ${spent} of ${puzzle.total} ${puzzle.unit}. Use all of them.`;
    }
    default:
      return null;
  }
}

// `onEvent` hears about actions taken on this device, after they are saved.
// Loading a save or receiving co-op progress never calls it.
export function createGame(engine, scenario, storage, onEvent = () => {}) {
  const s = scenario.index;
  const puzzleById = new Map(scenario.puzzles.map((puzzle) => [puzzle.id, puzzle]));
  const objectById = new Map(scenario.objects.map((object) => [object.id, object]));
  const locationById = new Map(scenario.locations.map((location) => [location.id, location]));

  let save = storage.load(scenario.id);
  engine.restore(s, save);

  const persist = () => {
    Object.assign(save, engine.snapshot(s));
    storage.save(scenario.id, save);
  };

  const add = (list, id) => {
    if (list.includes(id)) return false;
    list.push(id);
    return true;
  };

  const maskOf = (ids = []) => ids.reduce((mask, id) => mask | (1 << puzzleById.get(id).index), 0);
  const meets = (ids) => engine.hasAll(s, maskOf(ids));

  const locationOpen = (id) => meets(locationById.get(id).requires);
  const objectOpen = (object) => locationOpen(object.location) && meets(object.requires);
  const topicOpen = (object, topic) => objectOpen(object) && meets(topic.requires);
  const topicKey = (object, topic) => `${object.id}#${topic.id}`;

  const isSolved = (puzzle) => engine.isSolved(s, puzzle.index);
  const isUnlocked = (puzzle) => engine.isUnlocked(s, puzzle.index) && locationOpen(puzzle.location);

  // Evidence is written as "object" or "object#topic".
  function evidenceOpen(reference) {
    const [objectId, topicId] = reference.split('#');
    const object = objectById.get(objectId);
    if (!topicId) return objectOpen(object);
    return topicOpen(object, object.topics.find((topic) => topic.id === topicId));
  }

  const evidenceFound = (reference) =>
    reference.includes('#') ? save.asked.includes(reference) : save.seen.includes(reference);

  function inventory() {
    const ids = [];
    for (const object of scenario.objects) {
      if (object.item && objectOpen(object) && save.seen.includes(object.id)) add(ids, object.item);
      for (const topic of object.topics ?? []) {
        if (topic.item && topicOpen(object, topic) && save.asked.includes(topicKey(object, topic))) {
          add(ids, topic.item);
        }
      }
    }
    for (const puzzle of scenario.puzzles) {
      if (isSolved(puzzle)) for (const id of puzzle.grants ?? []) add(ids, id);
    }
    return ids.map((id) => ({ id, ...scenario.items[id] }));
  }

  // A clue is spent once every puzzle that relies on it has been solved.
  function isSpent(reference) {
    const users = scenario.puzzles.filter((puzzle) => puzzle.evidence.includes(reference));
    return users.length > 0 && users.every(isSolved);
  }

  function clues() {
    const list = [];
    for (const object of scenario.objects) {
      const place = locationById.get(object.location).name;
      if (object.clue && objectOpen(object) && save.seen.includes(object.id)) {
        list.push({ id: object.id, source: object.name, place, text: object.clue, spent: isSpent(object.id) });
      }
      for (const topic of object.topics ?? []) {
        const key = topicKey(object, topic);
        if (topic.clue && topicOpen(object, topic) && save.asked.includes(key)) {
          list.push({ id: key, source: object.name, place, text: topic.clue, spent: isSpent(key) });
        }
      }
    }
    for (const puzzle of scenario.puzzles) {
      if (puzzle.clue && isSolved(puzzle)) {
        list.push({
          id: `puzzle:${puzzle.id}`,
          source: puzzle.name,
          place: locationById.get(puzzle.location).name,
          text: puzzle.clue,
          spent: engine.isComplete(s),
        });
      }
    }
    return list;
  }

  const openTopics = (object) => (object.topics ?? []).filter((topic) => topicOpen(object, topic));

  function isNew(object) {
    if (!save.seen.includes(object.id)) return true;
    return openTopics(object).some((topic) => !save.asked.includes(topicKey(object, topic)));
  }

  const objectsIn = (locationId) =>
    scenario.objects.filter((object) => object.location === locationId && objectOpen(object));

  function currentLocation() {
    const id = save.location;
    return id && locationById.has(id) && locationOpen(id) ? id : scenario.locations[0].id;
  }

  return {
    scenario,
    get save() {
      return save;
    },
    restoreSession(snapshot) {
      save = cleanSave(snapshot);
      engine.restore(s, save);
      Object.assign(save, engine.snapshot(s));
    },
    puzzle: (id) => puzzleById.get(id),
    object: (id) => objectById.get(id),
    location: (id) => locationById.get(id),
    locationOpen,
    objectOpen,
    evidenceOpen,
    evidenceFound,
    isSolved,
    isUnlocked,
    isNew,
    objectsIn,
    openTopics,
    inventory,
    clues,
    openPuzzles: () => scenario.puzzles.filter((puzzle) => isUnlocked(puzzle) && !isSolved(puzzle)),
    hasNews: (locationId) => locationOpen(locationId) && objectsIn(locationId).some(isNew),
    solvedCount: () => engine.solvedCount(s),
    progress: () => engine.progress(s),
    isComplete: () => engine.isComplete(s),
    hintsUsed: () => engine.hintsUsed(s),
    hintLevel: (puzzle) => engine.hintLevel(s, puzzle.index),
    attempts: (puzzle) => engine.attempts(s, puzzle.index),
    isAsked: (object, topic) => save.asked.includes(topicKey(object, topic)),

    start() {
      const first = !save.started;
      save.started = true;
      persist();
      if (first) onEvent({ type: 'start' });
    },
    moveTo(locationId) {
      if (!locationOpen(locationId)) return false;
      const moved = locationId !== currentLocation();
      save.location = locationId;
      persist();
      if (moved) onEvent({ type: 'move', location: locationById.get(locationId) });
      return true;
    },
    currentLocation,
    // Returns the item found, if this is the first look.
    examine(object) {
      if (!objectOpen(object)) return null;
      const first = add(save.seen, object.id);
      if (first) persist();
      return first && object.item ? scenario.items[object.item] : null;
    },
    ask(object, topic) {
      if (!topicOpen(object, topic)) return null;
      const first = add(save.asked, topicKey(object, topic));
      if (first) persist();
      return first && topic.item ? scenario.items[topic.item] : null;
    },
    submit(puzzle, value) {
      if (!isUnlocked(puzzle)) return { result: RESULT.LOCKED, message: 'This is not open yet.' };
      const unfinished = whyNotReady(puzzle, value);
      if (unfinished) return { result: null, message: unfinished };

      const text = encodeAnswer(puzzle, value);
      const closed = scenario.locations.filter((location) => !locationOpen(location.id));
      const result = engine.submit(s, puzzle.index, text);
      persist();
      if (result === RESULT.SOLVED) {
        const opened = closed.some((location) => locationOpen(location.id));
        onEvent({ type: 'solved', opened, complete: engine.isComplete(s) });
      }
      if (result !== RESULT.WRONG) return { result, message: '' };

      const tries = engine.attempts(s, puzzle.index);
      let message = puzzle.wrong[(tries - 1) % puzzle.wrong.length];
      if (puzzle.partial) {
        const matching = engine.matchingParts(s, puzzle.index, text);
        if (matching >= 0) message += ` (${matching} of ${puzzle.rows.length} ${puzzle.partial}.)`;
      }
      return { result, message };
    },
    takeHint(puzzle) {
      const level = engine.takeHint(s, puzzle.index);
      persist();
      return level;
    },
    setNotes(text) {
      save.notes = text;
      persist();
    },
    reset() {
      engine.reset(s);
      storage.clear(scenario.id);
      save = emptySave();
    },
  };
}
