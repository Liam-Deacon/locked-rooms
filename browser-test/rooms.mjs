// Draws each place at the start of the story and at the end of it, and every
// close-up, so that they can be checked by eye in .shots/.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawClose, drawRoom } from '../src/art/index.js';
import { scenarioById } from '../src/scenarios/index.js';
import { withStudio } from './studio.mjs';

const early = (scenario) => ({
  shown: (id) => !scenario.objects.find((object) => object.id === id).requires?.length,
  taken: () => false,
  solved: () => false,
  ready: () => false,
});
const late = { shown: () => true, taken: () => false, solved: () => false, ready: () => true };
const done = { shown: () => true, taken: () => true, solved: () => true, ready: () => false };

// Outlines each pressable place, to check them by eye.
const marked = ({ markup, spots }) =>
  markup.replace(
    /<\/svg>$/,
    `${Object.entries(spots)
      .map(([id, [x, y, w, h]]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#0ff" stroke-width="2"/><text x="${x + 4}" y="${y + 18}" fill="#0ff" font-size="17" font-family="sans-serif">${id}</text>`)
      .join('')}</svg>`,
  );

export function checkRooms(id) {
  const scenario = scenarioById(id);
  for (const location of scenario.locations) {
    test(`${id}/${location.id}`, { timeout: 40000 }, () =>
      withStudio(async (show) => {
        const views = { early: early(scenario), late, done };
        for (const [name, see] of Object.entries(views)) {
          const room = drawRoom(id, location.id, see);
          assert.ok(room, 'this place has no picture');
          const [size] = await show(`${id}-${location.id}-${name}`, [name === 'late' ? marked(room) : room.markup], 1600);
          assert.deepEqual([size.width, size.height], [room.width, room.height]);
        }
      }),
    );
  }
}

// Things to look at, solved puzzles and things to carry.
export function checkCloseUps(id) {
  const scenario = scenarioById(id);
  test(`${id}/close-ups`, { timeout: 40000 }, () =>
    withStudio(async (show) => {
      const names = scenario.objects.filter((object) => ['observe', 'item'].includes(object.kind)).map((object) => object.id);
      const drawn = names.map((name) => drawClose(id, name, late));
      assert.deepEqual(names.filter((_, i) => !drawn[i]), [], 'these have no close-up');
      for (let i = 0; i < drawn.length; i += 6) await show(`${id}-close-${i / 6 + 1}`, drawn.slice(i, i + 6).map((one) => one.markup), 533);
      const solved = scenario.puzzles.map((puzzle) => drawClose(id, puzzle.id, done));
      assert.deepEqual(scenario.puzzles.map((puzzle) => puzzle.id).filter((_, i) => !solved[i]), [], 'these have no solved picture');
      const ending = drawClose(id, 'ending', done);
      if (ending) solved.push(ending);
      for (let i = 0; i < solved.length; i += 6) await show(`${id}-solved-${i / 6 + 1}`, solved.slice(i, i + 6).map((one) => one.markup), 533);
      const items = Object.keys(scenario.items);
      const carried = items.map((name) => drawClose(id, `item:${name}`, late));
      assert.deepEqual(items.filter((_, i) => !carried[i]), [], 'these have no picture to carry');
      await show(`${id}-items`, carried.map((one) => one.markup), 260);
    }),
  );
}
