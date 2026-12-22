import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { RESULT } from '../src/engine.js';
import { createGame, encodeAnswer, emptyValue, whyNotReady } from '../src/game.js';
import { scenarios, scenarioById } from '../src/scenarios/index.js';
import { ancestors, bitsOf, newEngine, newStorage, permutations } from './helpers.mjs';
import { solutions } from './solutions.mjs';

const objectIn = (scenario, id) => scenario.objects.find((object) => object.id === id);
const tableOf = (scenario, id) => objectIn(scenario, id).body.find((block) => block.table).table;
const unique = (list) => assert.equal(new Set(list).size, list.length, `duplicates in ${list}`);

// Reads, asks and collects everything that is currently reachable.
function exploreAll(game) {
  for (const location of game.scenario.locations) {
    if (!game.locationOpen(location.id)) continue;
    for (const object of game.objectsIn(location.id)) {
      game.examine(object);
      for (const topic of game.openTopics(object)) game.ask(object, topic);
    }
  }
}

for (const [index, scenario] of scenarios.entries()) {
  describe(scenario.title, () => {
    test('story data is complete and consistent', async () => {
      const engine = await newEngine();
      const puzzleIds = scenario.puzzles.map((puzzle) => puzzle.id);
      const locationIds = scenario.locations.map((location) => location.id);

      assert.equal(scenario.index, index);
      assert.ok(puzzleIds.length >= 7 && puzzleIds.length <= 9);
      assert.equal(engine.puzzleCount(index), puzzleIds.length);
      unique(puzzleIds);
      unique(locationIds);
      unique(scenario.objects.map((object) => object.id));

      const checkRequires = (ids = []) => ids.forEach((id) => assert.ok(puzzleIds.includes(id), id));
      scenario.locations.forEach((location) => checkRequires(location.requires));
      for (const object of scenario.objects) {
        assert.ok(locationIds.includes(object.location), object.id);
        checkRequires(object.requires);
        if (object.item) assert.ok(scenario.items[object.item], object.item);
        if (object.kind !== 'person') {
          assert.ok(object.body.length, object.id);
          continue;
        }
        assert.ok(object.greeting.length && object.topics.length, object.id);
        unique(object.topics.map((topic) => topic.id));
        for (const topic of object.topics) {
          checkRequires(topic.requires);
          if (topic.item) assert.ok(scenario.items[topic.item], topic.item);
        }
      }

      scenario.puzzles.forEach((puzzle, i) => {
        assert.equal(puzzle.index, i);
        assert.ok(locationIds.includes(puzzle.location), puzzle.id);
        assert.equal(engine.prereq(index, i), bitsOf(scenario, puzzle.requires), `${puzzle.id} prerequisites match WASM`);
        assert.equal(puzzle.hints.length, 3, puzzle.id);
        assert.ok(puzzle.wrong.length && puzzle.success.length && puzzle.action, puzzle.id);
        (puzzle.grants ?? []).forEach((id) => assert.ok(scenario.items[id], id));
      });
      assert.ok(scenario.ending.text.length);
    });

    test('puzzles vary, and few are typed answers', () => {
      assert.ok(new Set(scenario.puzzles.map((puzzle) => puzzle.type)).size >= 5);
      assert.ok(scenario.puzzles.filter((puzzle) => puzzle.type === 'text').length <= 1);
    });

    test('every clue can be reached by the time its puzzle opens', async () => {
      for (const puzzle of scenario.puzzles) {
        const engine = await newEngine();
        const game = createGame(engine, scenario, newStorage());
        engine.restore(index, { solved: bitsOf(scenario, ancestors(scenario, puzzle)) });
        assert.ok(game.isUnlocked(puzzle), `${puzzle.id} is reachable`);
        assert.ok(puzzle.evidence.length >= 2, `${puzzle.id} combines at least two sources`);
        for (const reference of puzzle.evidence) assert.ok(game.evidenceOpen(reference), `${puzzle.id}: ${reference}`);

        exploreAll(game);
        for (const reference of puzzle.evidence) assert.ok(game.evidenceFound(reference), `${puzzle.id}: ${reference}`);
      }
    });

    test('can be played from start to finish', async () => {
      const engine = await newEngine();
      const storage = newStorage();
      const game = createGame(engine, scenario, storage);
      game.start();

      for (const [step, puzzle] of scenario.puzzles.entries()) {
        exploreAll(game);
        const solution = solutions[scenario.id][puzzle.id];
        assert.ok(game.openPuzzles().includes(puzzle), `${puzzle.id} is open`);
        assert.equal(whyNotReady(puzzle, solution), null, puzzle.id);
        if (puzzle.type === 'combine') {
          const carried = game.inventory().map((item) => item.id);
          solution.forEach((id) => assert.ok(carried.includes(id), `carrying ${id}`));
          assert.ok(carried.length > solution.length, 'there are other things to choose from');
        }
        assert.equal(game.submit(puzzle, solution).result, RESULT.SOLVED, puzzle.id);
        assert.equal(game.solvedCount(), step + 1);
      }

      assert.equal(game.isComplete(), true);
      assert.equal(game.progress(), 100);
      assert.equal(game.openPuzzles().length, 0);
      assert.equal(game.hintsUsed(), 0);
      assert.equal(game.clues().every((clue) => typeof clue.text === 'string'), true);

      // A fresh page load picks up the finished game.
      const reloaded = createGame(await newEngine(), scenario, storage);
      assert.equal(reloaded.isComplete(), true);

      for (const other of scenarios) if (other !== scenario) assert.equal(engine.solvedMask(other.index), 0);
    });

    test('unfinished answers are not counted as attempts', async () => {
      const game = createGame(await newEngine(), scenario, newStorage());
      const [first] = scenario.puzzles;
      const { result, message } = game.submit(first, emptyValue(first));
      assert.equal(result, null);
      assert.ok(message);
      assert.equal(game.attempts(first), 0);
    });

    test('solutions only use options that are on screen', () => {
      for (const puzzle of scenario.puzzles) {
        const solution = solutions[scenario.id][puzzle.id];
        const has = (options, id) => assert.ok(options.some((option) => option.id === id), `${puzzle.id}: ${id}`);
        if (puzzle.type === 'sequence') {
          solution.forEach((id) => has(puzzle.options, id));
          assert.ok(solution.length <= puzzle.max);
        }
        if (puzzle.type === 'assign' || puzzle.type === 'dials') {
          assert.deepEqual(Object.keys(solution), puzzle.rows.map((row) => row.id));
          puzzle.rows.forEach((row) => has(row.options ?? puzzle.options, solution[row.id]));
        }
        assert.ok(new TextEncoder().encode(encodeAnswer(puzzle, solution)).length <= 63);
      }
    });
  });
}

// These work the answers out from the clues, so a careless edit to the story
// cannot quietly break a puzzle.
describe('answers follow from the clues', () => {
  const manor = scenarioById('manor');
  const ship = scenarioById('starship');
  const train = scenarioById('night-train');

  test('seating has exactly one arrangement', () => {
    const seats = ['head', 'window-upper', 'window-lower', 'foot', 'fire-lower', 'fire-upper'];
    const opposite = {
      head: 'foot',
      foot: 'head',
      'window-upper': 'fire-upper',
      'fire-upper': 'window-upper',
      'window-lower': 'fire-lower',
      'fire-lower': 'window-lower',
    };
    const people = ['honoria', 'edmund', 'cecily', 'julian', 'odette', 'colonel'];
    const valid = permutations(people)
      .map((order) => Object.fromEntries(order.map((person, i) => [person, seats[i]])))
      .filter(
        (at) =>
          at.honoria === 'head' &&
          at.edmund === opposite[at.honoria] &&
          at.odette === 'fire-upper' &&
          at.colonel === opposite[at.odette] &&
          at.julian === opposite[at.cecily] &&
          at.cecily.startsWith('window'),
      );
    assert.equal(valid.length, 1);
    for (const [seat, person] of Object.entries(solutions.manor.seating)) assert.equal(valid[0][person], seat);
  });

  test('the orrery matches the almanac, with two name-plates swapped', () => {
    const { head, rows } = tableOf(manor, 'almanac');
    const row = rows.find(([night]) => night === '28 Sept 1879');
    const sky = Object.fromEntries(head.slice(1).map((planet, i) => [planet.toLowerCase(), row[i + 1].toLowerCase()]));
    assert.deepEqual(solutions.manor.orrery, { ...sky, venus: sky.mars, mars: sky.venus });
  });

  test('book initials in date order spell the writing box word', () => {
    const dates = [
      ['lake froze', 1881],
      ['bees', 1882],
      ['lightning', 1883],
      ['measles', 1880 + 4],
      ['cottages', 1886],
    ];
    const read = tableOf(manor, 'shelf').rows.filter(([, note]) => note.startsWith('Read to H.'));
    assert.equal(read.length, dates.length);
    const word = dates.map(([event]) => read.find(([, note]) => note.includes(event))[0][0]).join('');
    assert.equal(word.toLowerCase(), solutions.manor.writingbox.toLowerCase());
  });

  test('cold start has exactly one solution', () => {
    const valid = [];
    for (let heat = 0; heat <= 14; heat += 1) {
      for (const doors of [2, 3]) {
        const setting = { air: heat * 2, heat, doors, core: doors + 1, beacon: 0 };
        if (Object.values(setting).reduce((a, b) => a + b) === 14) valid.push(setting);
      }
    }
    assert.deepEqual(valid, [solutions.starship.coldstart]);
  });

  test('sleeping pods have exactly one arrangement', () => {
    const valid = permutations(['imara', 'pell', 'juno', 'dov', 'suri']).filter((order) => {
      const at = (name) => order.indexOf(name) + 1;
      const pellIsBetween = [at('imara'), at('juno')].sort().join() === [at('pell') - 1, at('pell') + 1].join();
      return at('juno') === 3 && at('suri') === 5 && Math.abs(at('dov') - at('suri')) === 1 && pellIsBetween;
    });
    assert.deepEqual(valid, [Object.values(solutions.starship.pods)]);
  });

  test('the distress call decodes backwards', () => {
    const grid = tableOf(ship, 'letter-grid').rows;
    const dots = (text) => text.split('●').length - 1;
    const letters = tableOf(ship, 'pulses').rows.map(([, row, column]) => grid[dots(row) - 1][dots(column)]);
    assert.equal(letters.reverse().join(''), solutions.starship.signal);
  });

  test('only one course obeys both sailing rules', () => {
    const { nodes, edges, start, end } = ship.puzzles.find((puzzle) => puzzle.id === 'course');
    const colours = Object.fromEntries(tableOf(ship, 'catalogue').rows);
    const label = (id) => nodes.find((node) => node.id === id).label;
    const routes = [];
    const walk = (path) => {
      const here = path.at(-1);
      if (here === end) {
        routes.push(path.slice(1));
        return;
      }
      for (const [a, b, length] of edges) {
        const next = a === here ? b : b === here ? a : null;
        if (next && !path.includes(next) && length <= 3 && colours[label(next)] !== 'Red') walk([...path, next]);
      }
    };
    walk([start]);
    assert.deepEqual(routes, [solutions.starship.course]);
  });

  test('the departure has exactly one safe order', () => {
    const steps = solutions.starship.departure;
    const valid = permutations(steps).filter((order) => {
      const at = (step) => order.indexOf(step);
      return (
        at('lamps') === at('lullaby') + 1 &&
        ['antenna', 'sail', 'anchor'].every((step) => at(step) > at('lamps')) &&
        at('antenna') < at('sail') &&
        at('sail') < at('anchor') &&
        at('thrusters') === steps.length - 1
      );
    });
    assert.deepEqual(valid, [steps]);
  });

  test('the starred menu spells the cupboard word in serving order', () => {
    const served = ['Lobster bisque', 'Petits pois', 'Endive salad', 'Cheese soufflé', 'Mint parfait'];
    const stars = Object.fromEntries(tableOf(train, 'dinner-menu').rows);
    const word = served.map((dish) => dish[stars[dish].split('★').length - 2]).join('');
    assert.equal(word.toLowerCase(), solutions['night-train'].menu);
  });

  test('the blackout falls inside the tunnel', () => {
    const minutes = (text) => {
      const [hour, minute] = text.split('.').map(Number);
      return hour * 60 + minute;
    };
    const times = Object.fromEntries(tableOf(train, 'timetable').rows);
    const paris = 22 * 60 + 10 + 8 + 2 + 4;
    const railway = paris + 60;
    const { hour, minute } = solutions['night-train'].clock;
    assert.equal(railway, (Number(hour) + 12) * 60 + Number(minute));
    assert.ok(railway > minutes(times['Col de Vair tunnel, enter']));
    assert.ok(railway < minutes(times['Col de Vair tunnel, leave']));
  });
});
