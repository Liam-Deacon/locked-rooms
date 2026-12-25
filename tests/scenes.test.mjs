// The pictures: every place has one, everything in it can be pressed, and none
// of them shows something before the player may know it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawClose, drawPerson, drawRoom } from '../src/art/index.js';
import { createGame } from '../src/game.js';
import { seeOf } from '../src/pictures.js';
import { scenarios } from '../src/scenarios/index.js';
import { puzzlesIn, spotsOf } from '../src/stage.js';
import { ancestors, newEngine, newStorage } from './helpers.mjs';
import { solutions } from './solutions.mjs';

// The lowest a picture is ever shown, on a phone held sideways, in its own units:
// 900 high in 390 pixels. Smaller things grow to 44 pixels when shown.
const SMALLEST = 44 / (390 / 900);

const rooms = (scenario) => scenario.locations.map((location) => location.id);
const nothing = { shown: () => false, taken: () => false, solved: () => false, ready: () => false };
const wordsIn = (markup) => markup.replace(/<style>.*?<\/style>/gs, '').replace(/<[^>]*>/g, '').toUpperCase().replace(/[^A-Z]/g, '');

// Plays a story through, calling `visit` before each puzzle, and at the end. At
// each stop the player has seen nothing new, and then everything.
async function play(scenario, visit) {
  const game = createGame(await newEngine(), scenario, newStorage());
  game.start();
  const stop = (next) => {
    visit(game, next);
    for (const object of scenario.objects.filter(game.objectOpen)) {
      game.examine(object);
      for (const topic of game.openTopics(object)) game.ask(object, topic);
    }
    visit(game, next);
  };
  for (const puzzle of [...scenario.puzzles].sort((a, b) => a.index - b.index)) {
    stop(puzzle.id);
    game.submit(puzzle, solutions[scenario.id][puzzle.id]);
    assert.ok(game.isSolved(puzzle), puzzle.id);
  }
  stop('the end');
}

const openRooms = (game) => rooms(game.scenario).filter(game.locationOpen);

// Drawn once for each thing the player may know, just as the game does.
const drawn = new Map();
function draw(game, place) {
  const see = seeOf(game);
  const key = `${game.scenario.id}/${place}/${see.key}`;
  if (!drawn.has(key)) drawn.set(key, drawRoom(game.scenario.id, place, see));
  return drawn.get(key);
}

test('every place has a picture of its own', () => {
  const all = scenarios.flatMap((scenario) => rooms(scenario).map((place) => drawRoom(scenario.id, place, nothing)));
  assert.equal(all.length, 19);
  assert.ok(all.every(Boolean));
  assert.equal(new Set(all.map((picture) => picture.markup)).size, 19);
  for (const { markup, width, height } of all) {
    assert.deepEqual([width, height], [1600, 900]);
    // Rich enough to be a painting of somewhere, and not a backdrop.
    assert.ok(markup.match(/<(path|rect|circle|ellipse|polygon|line|text|use)\b/g).length > 200);
  }
});

test('the pictures need nothing from anywhere else', () => {
  for (const scenario of scenarios) {
    const all = [
      ...rooms(scenario).map((place) => drawRoom(scenario.id, place, nothing)),
      ...scenario.objects.map((object) => drawClose(scenario.id, object.id, nothing)),
      ...scenario.objects.map((object) => drawPerson(scenario.id, object.id)),
    ].filter(Boolean);
    for (const { markup } of all) {
      assert.doesNotMatch(markup.replaceAll('http://www.w3.org/2000/svg', ''), /https?:|<image|<script|@import|@font-face/);
      assert.doesNotMatch(markup, /NaN|undefined|\p{Extended_Pictographic}/u);
    }
  }
});

for (const scenario of scenarios) {
  test(`${scenario.id}: everything open can be pressed, and nothing else`, async () => {
    const wrong = new Set();
    await play(scenario, (game, next) => {
      for (const place of openRooms(game)) {
        const picture = draw(game, place);
        const say = (what) => wrong.add(`${place} before ${next}: ${what}`);
        const known = [...game.objectsIn(place), ...puzzlesIn(game, place)].map((one) => one.id);
        const pressable = spotsOf(game, place, picture).map((spot) => spot.id);
        for (const { id } of [...game.objectsIn(place), ...game.openPuzzles().filter((puzzle) => puzzle.location === place)]) {
          if (!pressable.includes(id)) say(`${id} cannot be pressed`);
        }
        for (const id of Object.keys(picture.spots)) {
          if (!known.includes(id) && !id.startsWith('to:')) say(`${id} is marked too soon`);
        }
      }
    });
    assert.deepEqual([...wrong], []);
  });

  test(`${scenario.id}: places to press are in the picture, large enough, and not hidden behind each other`, async () => {
    const wrong = new Set();
    await play(scenario, (game, next) => {
      for (const place of openRooms(game)) {
        const picture = draw(game, place);
        const spots = spotsOf(game, place, picture);
        const area = ({ box }) => box[2] * box[3];
        for (const spot of spots) {
          const [x, y, w, h] = spot.box;
          const say = (what) => wrong.add(`${place} before ${next}: ${spot.id} ${what}`);
          if (x < 0 || y < 0 || x + w > picture.width || y + h > picture.height) say('leaves the picture');
          if (Math.min(w, h) < 40) say('is too small to see');
          // Smaller things lie on top, as they do in stage.js. The mark in the
          // middle must belong to the thing that it opens.
          const [cx, cy] = [x + w / 2, y + h / 2];
          const over = spots.find((other) => {
            const [ox, oy, ow, oh] = other.box;
            const [gw, gh] = [Math.max(ow, SMALLEST), Math.max(oh, SMALLEST)];
            return other !== spot && area(other) < area(spot) && Math.abs(cx - ox - ow / 2) < gw / 2 && Math.abs(cy - oy - oh / 2) < gh / 2;
          });
          if (over) say(`is behind ${over.id}`);
        }
      }
    });
    assert.deepEqual([...wrong], []);
  });

  test(`${scenario.id}: every open place can be walked to`, async () => {
    await play(scenario, (game, next) => {
      const open = openRooms(game);
      const reached = new Set([open[0]]);
      for (const place of reached) {
        for (const spot of spotsOf(game, place, draw(game, place))) {
          if (spot.kind !== 'exit') continue;
          assert.equal(spot.locked, !game.locationOpen(spot.place));
          if (!spot.locked) reached.add(spot.place);
        }
      }
      assert.deepEqual([...reached].sort(), [...open].sort(), `before ${next}`);
    });
  });

  test(`${scenario.id}: things appear only when they open, and what is taken goes`, () => {
    const wrong = [];
    for (const object of scenario.objects) {
      const needed = ancestors(scenario, { requires: object.requires ?? [] });
      const everything = { ...nothing, shown: () => true, solved: (id) => needed.includes(id), ready: (id) => !needed.includes(id) };
      const before = drawRoom(scenario.id, object.location, { ...everything, shown: (id) => id !== object.id });
      const after = drawRoom(scenario.id, object.location, everything);
      if (object.requires?.length) {
        if (object.id in before.spots) wrong.push(`${object.id} is marked too soon`);
        if (before.markup === after.markup) wrong.push(`${object.id} is drawn too soon`);
      }
      if (object.kind === 'item') {
        const gone = drawRoom(scenario.id, object.location, { ...everything, taken: (id) => id === object.id });
        if (gone.markup === after.markup) wrong.push(`${object.id} is still there once taken`);
      }
    }
    assert.deepEqual(wrong, []);
  });

  // Each puzzle with everything before it solved, and then with it solved too.
  test(`${scenario.id}: solving a puzzle changes its room, and draws what happened`, () => {
    const same = [];
    for (const puzzle of scenario.puzzles) {
      const earlier = new Set(ancestors(scenario, puzzle));
      const base = { ...nothing, shown: () => true, solved: (id) => earlier.has(id), ready: (id) => id === puzzle.id };
      const before = drawRoom(scenario.id, puzzle.location, base);
      const after = drawRoom(scenario.id, puzzle.location, { ...base, ready: () => false, solved: (id) => earlier.has(id) || id === puzzle.id });
      if (before.markup === after.markup) same.push(puzzle.id);
      assert.ok(drawClose(scenario.id, puzzle.id, { ...base, solved: () => true }), puzzle.id);
    }
    assert.deepEqual(same, []);
  });

  test(`${scenario.id}: everything to look at, carry or talk to has a close-up`, () => {
    for (const object of scenario.objects) {
      if (['observe', 'item'].includes(object.kind)) assert.ok(drawClose(scenario.id, object.id, nothing), object.id);
      if (object.kind === 'person') assert.ok(drawClose(scenario.id, object.id, nothing) ?? drawPerson(scenario.id, object.id), object.id);
    }
    for (const id of Object.keys(scenario.items)) assert.ok(drawClose(scenario.id, `item:${id}`, nothing), id);
  });

  test(`${scenario.id}: no picture spells out an answer before it is found`, async () => {
    await play(scenario, (game) => {
      const answers = scenario.puzzles.filter((puzzle) => puzzle.type === 'text' && !game.isSolved(puzzle)).map((puzzle) => solutions[scenario.id][puzzle.id].toUpperCase());
      const see = seeOf(game);
      const pictures = [
        ...openRooms(game).map((place) => draw(game, place)),
        ...scenario.objects.filter(game.objectOpen).map((object) => drawClose(scenario.id, object.id, see)),
        ...game.inventory().map((item) => drawClose(scenario.id, `item:${item.id}`, see)),
      ];
      for (const picture of pictures.filter(Boolean)) {
        const words = wordsIn(picture.markup);
        for (const answer of answers) assert.ok(!words.includes(answer), answer);
      }
    });
  });
}
