// Decorative drawings: light and life over the room art, and a lock for solved
// puzzles. All of it is hidden from assistive technology.
import { h, svg } from './dom.js';

// The coordinates below are those of the pictures in public/art, so each light
// sits on the lamp, candle or instrument that is painted beneath it.

const gradient = (id, core, edge) =>
  svg(
    'radialGradient',
    { id },
    svg('stop', { offset: 0, 'stop-color': core, 'stop-opacity': 0.9 }),
    svg('stop', { offset: 0.5, 'stop-color': edge, 'stop-opacity': 0.4 }),
    svg('stop', { offset: 1, 'stop-color': edge, 'stop-opacity': 0 }),
  );

// `after` staggers lights that share a rhythm.
const glow = (fill, cx, cy, rx, ry, kind = '', after = 0) =>
  svg('ellipse', { class: `glow ${kind}`, fill: `url(#${fill})`, cx, cy, rx, ry, style: `--after: ${after}s` });

const SCENES = {
  manor: () => [
    gradient('manor-warm', '#fff0b0', '#ff8f35'),
    // The fire, its embers, the desk lamp and the two candles on the mantel.
    glow('manor-warm', 915, 515, 200, 130, 'fire'),
    glow('manor-warm', 915, 530, 110, 62, 'fire', 2.3),
    [[882, 0], [958, 2.1], [921, 4.4]].map(([cx, after]) =>
      svg('circle', { class: 'ember', cx, cy: 520, r: 2.4, style: `--after: ${after}s` }),
    ),
    glow('manor-warm', 407, 359, 130, 100),
    [[775, 0], [1056, 1.1]].map(([x, after]) => [
      glow('manor-warm', x, 228, 60, 68, 'candle', after),
      svg(
        'g',
        { transform: `translate(${x} 323)` },
        svg('path', { class: 'flame', d: 'M1 -117Q-13 -90 0 -90Q11 -91 1 -117', style: `--after: ${after}s` }),
      ),
    ]),
  ],

  'night-train': () => [
    gradient('train-warm', '#ffffd2', '#ffb326'),
    svg('clipPath', { id: 'train-pane' }, svg('rect', { x: 280, y: 90, width: 720, height: 359, rx: 50 })),
    svg(
      'linearGradient',
      { id: 'train-passing' },
      svg('stop', { offset: 0, 'stop-color': '#ffedb8', 'stop-opacity': 0 }),
      svg('stop', { offset: 0.5, 'stop-color': '#ffedb8', 'stop-opacity': 0.16 }),
      svg('stop', { offset: 1, 'stop-color': '#ffedb8', 'stop-opacity': 0 }),
    ),
    // A lineside lamp slides past the window. Inside: table lamp, tea and watch.
    svg(
      'g',
      { 'clip-path': 'url(#train-pane)' },
      svg('path', { class: 'passing', fill: 'url(#train-passing)', d: 'M150 80H270L190 460H40Z' }),
    ),
    glow('train-warm', 521, 354, 165, 120),
    svg(
      'g',
      { transform: 'translate(642 580)' },
      svg('path', { class: 'steam', d: 'M-6 -60C-22 -78 10 -90 -4 -110S-14 -134 0 -148' }),
      svg('path', { class: 'steam', d: 'M10 -60C26 -76 -4 -92 12 -108S20 -130 8 -142', style: '--after: 3.4s' }),
    ),
    svg(
      'g',
      { transform: 'translate(430 574) rotate(-12) scale(1 .56)' },
      svg('path', { class: 'second-hand', d: 'M0 8V-31' }),
    ),
  ],

  starship: () => [
    gradient('ship-warm', '#ffffba', '#ffae25'),
    gradient('ship-cold', '#e2ffff', '#4fd0e8'),
    // The navigation globe with a light on its orbit, the status lamps, and the
    // cable that has come loose.
    glow('ship-warm', 655, 415, 150, 130),
    svg('ellipse', {
      class: 'orbit',
      transform: 'translate(655 401) rotate(-42)',
      rx: 113,
      ry: 33,
      pathLength: 100,
    }),
    glow('ship-warm', 187, 109, 26, 22, 'status'),
    glow('ship-warm', 1093, 109, 26, 22, 'status', 1.5),
    glow('ship-warm', 403, 612, 22, 19, 'status', 3),
    glow('ship-warm', 877, 612, 22, 19, 'status', 4.5),
    glow('ship-cold', 1102, 194, 44, 36, 'status', 2.2),
  ],
};

export function ambient(id) {
  if (!SCENES[id]) return null;
  return svg(
    'svg',
    {
      class: 'ambient',
      viewBox: '0 0 1280 720',
      // Cropped exactly as `object-fit: cover` crops the picture.
      preserveAspectRatio: 'xMidYMid slice',
      'aria-hidden': 'true',
      // Views are rebuilt often. Counting from the page load keeps every light
      // in step instead of starting again each time.
      style: `--clock: -${Math.round(performance.now())}ms`,
    },
    SCENES[id](),
  );
}

// The lamps, flames and fires of a painted room, in the places its painter gave.
// Each is a small layer of its own, so a flicker never redraws the room.
export function lights(live, { width, height }) {
  return h(
    'div',
    { class: 'lights', 'aria-hidden': 'true', style: `--clock: -${Math.round(performance.now())}ms` },
    live.map(({ kind, x, y, size, after }) =>
      h('i', {
        class: `light ${kind}`,
        style: `left:${(100 * x) / width}%;top:${(100 * y) / height}%;--size:${(100 * size) / width}%;--after:${after}s`,
      }),
    ),
  );
}

// Each lock is drawn already open: `moving` is the part that lets go and `lit`
// is the light that answers it.
const LOCKS = {
  manor: () => [
    svg('path', { class: 'moving shackle', d: 'M22 34V20a10 10 0 0 1 20 0V34' }),
    svg('rect', { class: 'solid', x: 13, y: 30, width: 38, height: 27, rx: 4 }),
    svg('path', { class: 'hole', d: 'M32 38a4 4 0 0 1 2.4 7.2L36 51h-8l1.6-5.8A4 4 0 0 1 32 38Z' }),
    svg('path', { class: 'lit', d: 'M32 38a4 4 0 0 1 2.4 7.2L36 51h-8l1.6-5.8A4 4 0 0 1 32 38Z' }),
  ],
  'night-train': () => [
    svg('path', { class: 'line', d: 'M46 10V60M37 60H55' }),
    svg('path', { class: 'moving semaphore solid', d: 'M46 25H16l4 5-4 5H46Z' }),
    svg('circle', { class: 'stop', cx: 46, cy: 14, r: 6 }),
    svg('circle', { class: 'lit', cx: 46, cy: 14, r: 6 }),
  ],
  starship: () => [
    svg('circle', { class: 'line', cx: 32, cy: 32, r: 29 }),
    svg('circle', { class: 'moving ring', cx: 32, cy: 32, r: 21, pathLength: 3 }),
    svg('circle', { class: 'hole', cx: 32, cy: 32, r: 10 }),
    svg('circle', { class: 'lit', cx: 32, cy: 32, r: 10 }),
  ],
};

export const openLock = (id) =>
  LOCKS[id] ? svg('svg', { class: 'open-lock', viewBox: '0 0 64 64', 'aria-hidden': 'true' }, LOCKS[id]()) : null;
