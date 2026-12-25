// The room you stand in: its picture, the places in it that can be pressed, and
// the movement from one view to the next.
import { button, h } from './dom.js';
import { lights } from './scenery.js';

const percent = (part, whole) => `${((100 * part) / whole).toFixed(2)}%`;

// Narrow screens show part of a room at a time. Each room remembers how far along
// it was, as a fraction, so that nothing jumps when the view is rebuilt.
const looking = new Map();

// Some puzzles would give the story away, so they stay hidden until ready.
export function puzzlesIn(game, locationId) {
  const last = game.scenario.puzzles.at(-1);
  return game.scenario.puzzles.filter(
    (puzzle) =>
      puzzle.location === locationId &&
      (game.isUnlocked(puzzle) || game.isSolved(puzzle) || (puzzle.type !== 'combine' && puzzle !== last)),
  );
}

// Lists the things in a place that can be pressed, and where. The puzzles come
// first, then things and people, then the ways out.
export function spotsOf(game, locationId, picture) {
  const entry = (id, more) => ({ id, box: picture.spots[id], ...more });
  return [
    ...puzzlesIn(game, locationId).map((puzzle) => {
      const solved = game.isSolved(puzzle);
      return entry(puzzle.id, {
        kind: 'puzzle',
        verb: solved ? 'Solved' : 'Puzzle',
        name: puzzle.name,
        fresh: !solved && game.isUnlocked(puzzle),
        locked: !solved && !game.isUnlocked(puzzle),
        view: { type: 'puzzle', id: puzzle.id },
      });
    }),
    ...game.objectsIn(locationId).map((object) =>
      entry(object.id, {
        kind: object.kind,
        verb: verbFor(game, object),
        name: object.name,
        fresh: game.isNew(object),
        view: { type: 'object', id: object.id },
      }),
    ),
    ...game.scenario.locations
      .filter((location) => picture.spots[`to:${location.id}`])
      .map((location) =>
        entry(`to:${location.id}`, {
          kind: 'exit',
          verb: 'Go to',
          name: location.name,
          fresh: false,
          locked: !game.locationOpen(location.id),
          place: location.id,
        }),
      ),
  ].filter((spot) => spot.box);
}

const VERBS = { document: 'Read', observe: 'Look at', person: 'Talk to', item: 'Take' };

// What has been taken leaves its place behind, to look at again.
export const verbFor = (game, object) => (object.kind === 'item' && !game.isNew(object) ? 'Look again at' : VERBS[object.kind]);

const shortName = (name) => name.split(', ')[0];

function spotButton(spot, layer, { width, height }, press) {
  const [x, y, w, h_] = spot.box;
  const [cx, cy] = [x + w / 2, y + h_ / 2];
  return button(
    h(
      'span',
      { class: 'spot-name' },
      h('small', null, spot.verb, ' '),
      shortName(spot.name),
      spot.locked && h('small', null, ' (locked)'),
      spot.fresh && h('small', { class: 'spot-new' }, ' new'),
    ),
    () => press(spot),
    {
      class: `spot ${spot.kind}${spot.fresh ? ' fresh' : ''}${spot.locked ? ' locked' : ''}`,
      'data-key': `spot-${spot.id}`,
      // Labels stay inside the picture, whichever edge they are near.
      'data-side': cx < width * 0.14 ? 'left' : cx > width * 0.86 ? 'right' : null,
      'data-low': cy > height * 0.72,
      style: `left:${percent(cx, width)};top:${percent(cy, height)};width:${percent(w, width)};height:${percent(h_, height)};z-index:${layer}`,
    },
  );
}

// `near` is the id of whatever is being looked at closely, if anything.
export function buildWorld({ picture, spots, near, press }) {
  // Small things lie in front of large ones.
  const bySize = [...spots].sort((a, b) => b.box[2] * b.box[3] - a.box[2] * a.box[3]);
  const target = near && picture.spots[near];
  const [x, y] = target ? [target[0] + target[2] / 2, target[1] + target[3] / 2] : [picture.width / 2, picture.height / 2];
  return h(
    'div',
    { class: 'world', style: `--zx:${percent(x, picture.width)};--zy:${percent(y, picture.height)}` },
    picture.canvas,
    lights(picture.live, picture),
    h(
      'ul',
      { class: 'spots', 'aria-label': 'In this picture' },
      spots.map((spot) => h('li', null, spotButton(spot, bySize.indexOf(spot) + 1, picture, press))),
    ),
  );
}

// Lets a narrow screen look along the room by touch, wheel, buttons or Tab.
export function buildPan(key, world, { focus = 0.5, inert, smooth }) {
  const pan = h('div', { class: 'pan', inert }, world);
  const step = (way) => () => pan.scrollBy({ left: way * pan.clientWidth * 0.7, behavior: smooth() ? 'smooth' : 'instant' });
  const left = button('‹', step(-1), { class: 'look left', 'aria-label': 'Look left', 'data-key': 'look-left' });
  const right = button('›', step(1), { class: 'look right', 'aria-label': 'Look right', 'data-key': 'look-right' });
  const ends = () => {
    const spare = pan.scrollWidth - pan.clientWidth;
    left.hidden = inert || pan.scrollLeft < 4;
    right.hidden = inert || pan.scrollLeft > spare - 4;
    return spare;
  };
  const settle = () => {
    const spare = pan.scrollWidth - pan.clientWidth;
    if (spare > 0) pan.scrollLeft = (looking.get(key) ?? (focus * pan.scrollWidth - pan.clientWidth / 2) / spare) * spare;
    ends();
  };
  pan.addEventListener('scroll', () => {
    const spare = ends();
    if (spare > 0) looking.set(key, pan.scrollLeft / spare);
  });
  return { nodes: [pan, left, right], settle };
}

// Leaves the view before last on screen for a moment, moving away. `through` is
// the door that was used, so that the picture grows towards it.
export function leaveBehind(stage, canvas, box, through, ready) {
  const frame = stage.getBoundingClientRect();
  const ghost = h(
    'div',
    {
      class: `ghost waiting${through ? ' through' : ''}`,
      'aria-hidden': 'true',
      style: `left:${box.left - frame.left}px;top:${box.top - frame.top}px;width:${box.width}px;height:${box.height}px;${through ? `--zx:${through[0]};--zy:${through[1]}` : ''}`,
      onanimationend: () => ghost.remove(),
    },
    canvas,
  );
  stage.append(ghost);
  ready.then(() => ghost.classList.remove('waiting'));
}

export const doorway = (picture, place) => {
  const box = picture?.spots[`to:${place}`];
  return box ? [percent(box[0] + box[2] / 2, picture.width), percent(box[1] + box[3] / 2, picture.height)] : null;
};
