// Every picture in the game, by story.
import { painter } from './kit.js';
import { CAST, bust } from './people.js';
import manor from './manor.js';
import train from './train.js';
import ship from './ship.js';
import manorClose from './close/manor.js';
import trainClose from './close/train.js';
import shipClose from './close/ship.js';

const ROOMS = { manor, 'night-train': train, starship: ship };
const CLOSE = { manor: manorClose, 'night-train': trainClose, starship: shipClose };

// Draws one place as the player may see it now. Returns the picture, where its
// things can be pressed, and the lights that move, all in the same coordinates.
export function drawRoom(scenarioId, locationId, see) {
  const room = ROOMS[scenarioId]?.[locationId];
  if (!room) return null;
  const p = painter(room.camera);
  room.paint(p, see);
  return { markup: p.finish(), spots: p.spots, live: p.live, focus: room.focus ?? 0.5, width: p.width, height: p.height };
}

// Draws one thing close to. `name` is an object or puzzle, or `item:` and
// something that can be carried, which is drawn on nothing. Returns null when
// there is no picture.
export function drawClose(scenarioId, name, see) {
  const close = CLOSE[scenarioId]?.[name];
  if (!close) return null;
  const item = name.startsWith('item:');
  const paint = close.paint ?? close;
  const p = painter({ width: item ? 400 : 1200, height: item ? 400 : 800, seed: 7, ...close.camera });
  paint(p, see);
  return { markup: p.finish(item ? { background: null, grain: 0 } : {}), width: p.width, height: p.height };
}

const BACKDROPS = {
  manor: ['#7a5a44', '#1c1218'],
  'night-train': ['#6a4438', '#140e18'],
  starship: ['#2f5a68', '#08101a'],
};

// A portrait, for talking to somebody.
export function drawPerson(scenarioId, id) {
  if (!CAST[id]) return null;
  const p = painter({ width: 600, height: 640, seed: 5 });
  const [light, dark] = BACKDROPS[scenarioId];
  p.rect(0, 0, 600, 640, p.radial([[light, 0], [dark, 1]], 0.38, 0.34, 0.8));
  p.path('M0 0L190 0L40 640L0 640Z', '#fff', { opacity: 0.05 }).path('M600 0L430 0L560 640L600 640Z', '#000', { opacity: 0.25 });
  p.group({ transform: 'translate(300 262) scale(2.35)' }, () => bust(p, id));
  p.vignette(dark, 0.6, 0.45, 0.4);
  return { markup: p.finish(), width: 600, height: 640 };
}
