// Turns painted SVG into pictures on the page.
//
// A room is painted once on to a canvas, because it is moved and zoomed, and a
// phone can do that far faster with a finished picture than with thousands of
// shapes. Close-ups stay still, so they are ordinary images.
import { drawClose, drawPerson, drawRoom } from './art/index.js';
import { h } from './dom.js';

const ROOMS_KEPT = 8;
const FILES_KEPT = 60;
const rooms = new Map();
const files = new Map();

// Drops the oldest entries. A Map lists its keys in the order they were added.
function trim(map, limit, drop = () => {}) {
  for (const [key, one] of map) {
    if (map.size <= limit) return;
    map.delete(key);
    drop(one);
  }
}

function touch(map, key) {
  const one = map.get(key);
  if (!one) return null;
  map.delete(key);
  map.set(key, one);
  return one;
}

const fileOf = (markup) => URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));

async function paint(canvas, markup) {
  const url = fileOf(markup);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  } catch {
    // The themed backdrop shows instead. Every place to press still works.
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Sharp enough for this screen, and never large enough to trouble a phone.
function canvasWidth() {
  const across = Math.max(window.screen.width, window.screen.height) * Math.min(2, window.devicePixelRatio || 1);
  return Math.min(1920, Math.max(1280, Math.round(across)));
}

// What the player may know, in the form the painters ask for it. `key` changes
// whenever the answers might.
export function seeOf(game) {
  const taken = (id) => game.save.seen.includes(id) && game.objectOpen(game.object(id));
  const { scenario } = game;
  return {
    shown: (id) => game.objectOpen(game.object(id)),
    taken,
    solved: (id) => game.isSolved(game.puzzle(id)),
    ready: (id) => game.isUnlocked(game.puzzle(id)) && !game.isSolved(game.puzzle(id)),
    key: [
      ...scenario.puzzles.filter(game.isSolved).map((puzzle) => puzzle.id),
      ...scenario.objects.filter((object) => object.item && taken(object.id)).map((object) => object.id),
    ].join(),
  };
}

// The picture of a place as it is now: its canvas, where its things are, its
// moving lights, and a promise that it has been painted.
export function roomPicture(game, locationId) {
  const see = seeOf(game);
  const key = `${game.scenario.id}/${locationId}/${see.key}`;
  const known = touch(rooms, key);
  if (known) return known;
  const drawn = drawRoom(game.scenario.id, locationId, see);
  if (!drawn) return null;
  const same = [...rooms.values()].find((one) => one.markup === drawn.markup);
  const canvas = same?.canvas ?? h('canvas', { role: 'img', 'aria-label': game.location(locationId).description });
  if (!same) {
    canvas.width = canvasWidth();
    canvas.height = Math.round((canvas.width * drawn.height) / drawn.width);
  }
  const picture = { ...drawn, canvas, ready: same?.ready ?? paint(canvas, drawn.markup) };
  rooms.set(key, picture);
  trim(rooms, ROOMS_KEPT);
  return picture;
}

function still(key, draw, alt, props) {
  let url = touch(files, key);
  if (!url) {
    const drawn = draw();
    if (!drawn) return null;
    url = fileOf(drawn.markup);
    files.set(key, url);
    trim(files, FILES_KEPT, URL.revokeObjectURL);
  }
  return h('img', { src: url, alt, draggable: 'false', ...props });
}

// Something close to, or null if it has no picture.
export function closePicture(game, name, alt, props) {
  const see = seeOf(game);
  return still(`${game.scenario.id}/${name}/${see.key}`, () => drawClose(game.scenario.id, name, see), alt, props);
}

// Something that can be carried, on a clear ground.
export function itemPicture(game, id, props) {
  return still(`${game.scenario.id}/item:${id}`, () => drawClose(game.scenario.id, `item:${id}`, seeOf(game)), '', props);
}

export function personPicture(game, id, alt = '', props = {}) {
  return still(`${game.scenario.id}/person:${id}`, () => drawPerson(game.scenario.id, id), alt, props);
}
