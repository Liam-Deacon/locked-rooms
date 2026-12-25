// Hull, hatches, ice and living things shared by the pictures of the Perdita.
import { mix } from './kit.js';
import { HAIR, head } from './people.js';
import { wall } from './props.js';

const CREAM ='#c9bb9c';
export const STEEL = '#8b939e';
export const AMBER = '#ffb44e';
export const COPPER = '#c0703e';

// Colours that answer a puzzle, so they are only drawn once it is solved: the
// lamp over each bed, and the lullaby.
export const GROW = ['#b48cff', '#ffb43c', '#ff8aa8', '#6fb4ff'];
export const LULLABY = ['#ffd24c', '#ff9ab8', '#7fdc94', '#7fb4ff'];

const TURN = Math.PI * 2;

// A wall between two places on the floor, given as [x, z]. The first is always
// the one further left in the picture. Returns the same kind of wall as `wall`.
export function run([x0, z0], [x1, z1]) {
  const wide = Math.hypot(x1 - x0, z1 - z0);
  const along = [(x1 - x0) / wide, 0, (z1 - z0) / wide];
  return Object.assign(wall([x0, 0, z0], along, [along[2], 0, -along[0]]), { wide });
}

// Corners of a panel with rounded ends, and of a disc, on any wall.
export const rounded = (W, u0, v0, u1, v1, r = 0.08, out = 0) =>
  [[u0 + r, v1 - r, 90], [u0 + r, v0 + r, 180], [u1 - r, v0 + r, 270], [u1 - r, v1 - r, 0]].flatMap(([u, v, from]) =>
    [0, 22, 45, 68, 90].map((more) => {
      const angle = ((from + more) * Math.PI) / 180;
      return W(u + Math.cos(angle) * r, v + Math.sin(angle) * r, out);
    }),
  );
export const disc = (W, u, v, r, out = 0) =>
  Array.from({ length: 24 }, (_, i) => W(u + Math.cos((i * TURN) / 24) * r, v + Math.sin((i * TURN) / 24) * r, out));

export const trace = (p, points, closed = false) =>
  `M${points.map((point) => p.at(...point).slice(0, 2).map((part) => part.toFixed(1)).join(' ')).join('L')}${closed ? 'Z' : ''}`;

// A pressed panel: a dark seam, the face, and light along its top edge.
export function plate(p, W, u0, v0, u1, v1, colour, { r = 0.07, out = 0.03, seam = 0.014, ...rest } = {}) {
  p.face(rounded(W, u0 - seam, v0 - seam * 1.6, u1 + seam, v1 + seam * 0.6, r, out * 0.3), mix(colour, '#0a0810', 0.7));
  p.face(rounded(W, u0, v0, u1, v1, r, out), colour, rest);
  p.line(trace(p, [W(u0 + r, v1 - 0.006, out), W(u1 - r, v1 - 0.006, out)]), mix(colour, '#fff', 0.5), 1.2, { opacity: 0.55 });
}

export function pipe(p, points, radius, colour) {
  for (let i = 1; i < points.length; i += 1) {
    const [a, b] = [p.at(...points[i - 1]), p.at(...points[i])];
    const w = Math.max(1.6, radius * (a[2] + b[2]));
    const line = (up) => `M${a[0].toFixed(1)} ${(a[1] - up).toFixed(1)}L${b[0].toFixed(1)} ${(b[1] - up).toFixed(1)}`;
    p.line(line(0), mix(colour, '#08060c', 0.7), w + 2).line(line(0), colour, w).line(line(w * 0.22), mix(colour, '#fff', 0.55), w * 0.2, { opacity: 0.7 });
  }
}

// Words on a wall. The strip runs from [u0, v0] to [u1, v1].
export function letter(p, W, u0, v0, u1, v1, words, colour, { out = 0.05, size = 0.72, font = 'Futura, Avenir, sans-serif', space = 2 } = {}) {
  const [w, h] = [(u1 - u0) * 100, (v1 - v0) * 100];
  p.on([W(u0, v1, out), W(u1, v1, out), W(u1, v0, out), W(u0, v0, out)], w, h, () =>
    p.text(w / 2, h * 0.74, words, colour, h * size, { 'font-family': font, 'font-weight': 600, 'letter-spacing': space }));
}

// The cross-section of the hull: walls, sloped shoulders and a flat top.
export const section = (half, high, shoulder = 0.7) => [[-half, 0], [-half, high - shoulder], [-half + shoulder, high], [half - shoulder, high], [half, high - shoulder], [half, 0]];

// One of the ship's ribs: a frame around the section at a distance `z`.
export function rib(p, profile, z, colour, { thick = 0.16, deep = 0.2, shine = 0.2 } = {}) {
  const high = Math.max(...profile.map(([, y]) => y));
  const half = Math.max(...profile.map(([x]) => x));
  const inner = profile.map(([x, y]) => [x * (1 - thick / half), y * (1 - thick / high)]);
  for (let i = 1; i < profile.length; i += 1) {
    const [a, b, c, d] = [profile[i - 1], profile[i], inner[i], inner[i - 1]];
    p.face([[...d, z + deep], [...c, z + deep], [...c, z], [...d, z]], mix(colour, '#000', 0.25));
    p.face([[...a, z], [...b, z], [...c, z], [...d, z]], colour, { normal: [0, 0, -1], shine });
  }
}

// The skin of the hull between two distances, in panels.
export function shell(p, profile, z0, z1, colour, { step = 1.2, deep = 0.4 } = {}) {
  for (let i = 1; i < profile.length; i += 1) {
    const [a, b] = [profile[i - 1], profile[i]];
    p.face([[...a, z1], [...b, z1], [...b, z0], [...a, z0]], mix(colour, '#0a0810', deep * 0.4));
    for (let z = z1; z > z0 + 0.05; z -= step) {
      const near = Math.max(z0, z - step);
      const cut = (from, to, t) => from.map((part, j) => part + (to[j] - part) * t);
      const [c, d] = [cut(a, b, 0.03), cut(a, b, 0.97)];
      p.face([[...c, z - 0.03], [...d, z - 0.03], [...d, near + 0.03], [...c, near + 0.03]], mix(colour, p.random() < 0.5 ? '#000' : '#fff', p.random(0, 0.07)));
    }
  }
}

// Deck plates, with a tread down the middle if one is wanted.
export function deck(p, x0, z0, x1, z1, colour, { size = 0.9, tread = 0, shine = 0.35 } = {}) {
  p.face([[x0, -0.004, z1], [x1, -0.004, z1], [x1, -0.004, z0], [x0, -0.004, z0]], mix(colour, '#000', 0.6));
  for (let z = z1; z > z0 + 0.01; z -= size) {
    for (let x = x0; x < x1 - 0.01; x += size) {
      const [right, near] = [Math.min(x1, x + size), Math.max(z0, z - size)];
      p.face([[x + 0.012, 0, z - 0.012], [right - 0.012, 0, z - 0.012], [right - 0.012, 0, near + 0.012], [x + 0.012, 0, near + 0.012]], mix(colour, p.random() < 0.5 ? '#000' : '#fff', p.random(0, 0.1)), { shine });
    }
  }
  if (!tread) return;
  p.face([[-tread, 0.004, z1], [tread, 0.004, z1], [tread, 0.004, z0], [-tread, 0.004, z0]], mix(colour, '#000', 0.5));
  for (let z = z1; z > z0; z -= 0.16) p.face([[-tread + 0.04, 0.008, z], [tread - 0.04, 0.008, z], [tread - 0.04, 0.008, z - 0.07], [-tread + 0.04, 0.008, z - 0.07]], mix(colour, '#fff', 0.06));
}

// A pressure door. When it is open, `beyond` is the light on the other side.
export function hatch(p, W, u, w, h, { colour = COPPER, frame = CREAM, open = false, beyond = '#ffcf8a' } = {}) {
  const r = w * 0.28;
  p.face(rounded(W, u - 0.18, -0.02, u + w + 0.18, h + 0.22, r + 0.12, 0.03), mix(frame, '#0a0810', 0.65));
  p.face(rounded(W, u - 0.15, 0, u + w + 0.15, h + 0.18, r + 0.1, 0.06), frame, { shine: 0.3 });
  p.face(rounded(W, u, 0.04, u + w, h, r, 0.065), '#120e14', { flat: true });
  if (open) {
    // A glimpse of what lies beyond: a floor, a lamp and one more doorway.
    const shade = (much) => mix(beyond, '#1a1018', much);
    const at = (across, up) => W(u + w * across, h * up, 0.075);
    p.face(rounded(W, u + 0.03, 0.05, u + w - 0.03, h - 0.03, r, 0.07), p.linear([[shade(0.42), 0], [shade(0.16), 0.4], [shade(0.4), 1]]));
    p.face([at(0.12, 0.04), at(0.88, 0.04), at(0.67, 0.28), at(0.33, 0.28)], shade(0.62), { flat: true });
    p.face(rounded(W, u + w * 0.3, h * 0.27, u + w * 0.7, h * 0.74, w * 0.12, 0.076), shade(0.5), { flat: true });
    p.face(rounded(W, u + w * 0.35, h * 0.28, u + w * 0.65, h * 0.71, w * 0.1, 0.078), mix(beyond, '#fff', 0.5), { flat: true });
    p.face([at(0.36, 0.9), at(0.64, 0.9), at(0.58, 0.8), at(0.42, 0.8)], '#fffaf0', { flat: true });
    p.line([at(0.05, 0.8), at(0.3, 0.68), at(0.95, 0.8), at(0.7, 0.68), at(0.05, 0.36), at(0.3, 0.44), at(0.95, 0.36), at(0.7, 0.44)].map((point, i) => `${i % 2 ? 'L' : 'M'}${p.at(...point).slice(0, 2).map((part) => part.toFixed(1)).join(' ')}`).join(''), shade(0.55), 1.6, { opacity: 0.8 });
    plate(p, W, u + w * 0.82, 0.06, u + w - 0.02, h - 0.12, colour, { r: 0.05, out: 0.085 });
  } else {
    p.face(rounded(W, u + 0.03, 0.07, u + w - 0.03, h - 0.03, r, 0.085), colour, { shine: 0.4 });
    p.face(rounded(W, u + 0.12, 0.18, u + w - 0.12, h * 0.42, 0.08, 0.09), mix(colour, '#000', 0.16));
    p.face(rounded(W, u + 0.03, h * 0.46, u + w - 0.03, h * 0.52, 0.02, 0.092), mix(CREAM, '#fff', 0.2));
    p.face(disc(W, u + w / 2, h * 0.72, w * 0.25, 0.1), mix(STEEL, '#fff', 0.1), { shine: 0.6 });
    p.face(disc(W, u + w / 2, h * 0.72, w * 0.19, 0.105), p.radial([[mix(beyond, '#fff', 0.25), 0], [mix(beyond, '#000', 0.45), 0.7], [mix(beyond, '#000', 0.75), 1]], 0.4, 0.4, 0.7));
    p.line(trace(p, disc(W, u + w * 0.5, h * 0.3, w * 0.13, 0.12), true), mix(STEEL, '#fff', 0.3), 4).line(trace(p, [W(u + w * 0.38, h * 0.3, 0.12), W(u + w * 0.62, h * 0.3, 0.12)]), mix(STEEL, '#fff', 0.3), 3);
  }
  const lamp = open ? '#ffd890' : '#d8583a';
  p.face(rounded(W, u + w * 0.3, h + 0.05, u + w * 0.7, h + 0.11, 0.02, 0.09), lamp, { flat: true });
  const [x, y, s] = p.at(...W(u + w / 2, h + 0.08, 0.1));
  p.glow(x, y, s * 0.5, s * 0.3, lamp, 0.55);
}

// ---- Outside ----

// Stars are always white here: their true colours are only in the catalogue.
function stars(p, x, y, w, h, count) {
  for (let i = 0; i < count; i += 1) p.circle(x + p.random(0, w), y + p.random(0, h), p.random(0.4, 1.5), '#f4f6ff', { opacity: p.random(0.25, 0.95) });
}

export function sky(p, x, y, w, h, { count = 130 } = {}) {
  p.rect(x, y, w, h, p.linear([['#050814', 0], ['#0c1830', 0.6], ['#1a2c48', 1]]));
  p.ellipse(x + w * 0.3, y + h * 0.35, w * 0.32, h * 0.3, p.radial([['#3a4a86', 0, 0.45], ['#3a4a86', 1, 0]])).ellipse(x + w * 0.72, y + h * 0.3, w * 0.28, h * 0.26, p.radial([['#5a3a6a', 0, 0.35], ['#5a3a6a', 1, 0]]));
  stars(p, x, y, w, h, count);
}

// The ring: a haze, then blocks of ice lit from the upper left. `bow` lifts its
// middle, and larger blocks lie lower, where they are nearer.
export function ice(p, x, y, w, { bow = 40, spread = 60, count = 70, size = 26 } = {}) {
  const middle = (t) => y - bow * Math.sin(Math.PI * t);
  p.ellipse(x + w / 2, y - bow * 0.6, w * 0.62, spread * 0.8 + bow * 0.5, p.radial([['#9cc4dc', 0, 0.36], ['#9cc4dc', 0.5, 0.2], ['#9cc4dc', 1, 0]]));
  for (let i = 0; i < count * 2; i += 1) { const t = p.random(); p.circle(x + t * w, middle(t) + p.random(-0.6, 0.5) * spread, p.random(0.5, 1.8), '#dceef8', { opacity: p.random(0.3, 0.9) }); }
  const blocks = Array.from({ length: count }, () => { const t = p.random(); const depth = p.random() ** 1.7; return { cx: x + t * w, cy: middle(t) + (depth - 0.35) * spread, r: 2 + size * depth }; });
  blocks.sort((a, b) => a.r - b.r).forEach(({ cx, cy, r }) => {
    const start = p.random(0, 6);
    const corners = Array.from({ length: 7 }, (_, i) => { const a = start + (i * TURN) / 7; const reach = r * p.random(0.72, 1.08); return [cx + Math.cos(a) * reach * 1.2, cy + Math.sin(a) * reach * 0.8]; });
    p.poly(corners, mix('#7fa9c4', '#c8e0ee', p.random(0, 0.6)));
    if (r < 4) return;
    const upper = corners.filter(([, cornerY]) => cornerY < cy + r * 0.1).sort((a, b) => a[0] - b[0]);
    const lower = corners.filter(([, cornerY]) => cornerY >= cy + r * 0.1).sort((a, b) => a[0] - b[0]);
    const heart = [cx - r * 0.15, cy + r * 0.05];
    if (upper.length > 1) p.poly([...upper, heart], '#eef8fd', { opacity: 0.85 });
    if (lower.length > 1) p.poly([...lower, heart], '#3f6684', { opacity: 0.75 });
  });
}

// A great banded world, half in shadow.
export function world(p, cx, cy, r) {
  p.circle(cx, cy, r * 1.05, p.radial([['#b8dcf0', 0.86, 0.45], ['#b8dcf0', 1, 0]], 0.5, 0.5, 0.5));
  p.circle(cx, cy, r, p.linear([['#e0c69a', 0], ['#c89a74', 0.3], ['#e4cfa8', 0.45], ['#a8785e', 0.62], ['#c8a27c', 0.8], ['#7a5650', 1]]));
  p.circle(cx, cy, r, p.radial([['#0a1020', 0, 0], ['#0a1020', 0.5, 0.1], ['#070b18', 0.85, 0.94]], 0.24, 0.2, 0.98));
}

// ---- Living things ----

// A lantern: round, folded in on itself, with a light inside. `tone` stays
// pearly unless the story has given it a colour.
export function lantern(p, x, y, r, { tone = '#fff2dc', bright = 0.55, awake = false } = {}) {
  p.glow(x, y, r * 2.6, r * 2.6, tone, bright);
  p.group({ transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r / 20).toFixed(3)})` }, () => {
    p.circle(0, 0, 20, p.radial([['#ffffff', 0], [mix(tone, '#fff', 0.45), 0.36], [mix(tone, '#8a9cc8', 0.3), 0.8], [mix(tone, '#33457a', 0.55), 1]], 0.46, 0.46, 0.56));
    if (r < 9) return;
    // Petals folded up around the light from below.
    p.path('M-20 1C-20 13 -11 20 -1 20C-8 16 -12 10 -12 3C-14.500 0 -18 -1 -20 1Z', '#f0f4ff', { opacity: 0.4 }).path('M20 1C20 13 11 20 1 20C8 16 12 10 12 3C14.500 0 18 -1 20 1Z', '#4a5e98', { opacity: 0.4 });
    p.line('M-20 1C-18 -1 -14.500 0 -12 3C-12 10 -8 16 -1 20M20 1C18 -1 14.500 0 12 3C12 10 8 16 1 20', '#f8faff', 0.9, { opacity: 0.6 }).ellipse(-7, -11, 5, 3, '#fff', { opacity: 0.8, transform: 'rotate(-32 -7 -11)' });
    if (awake) p.circle(-5, 2, 2, '#26305a').circle(5, 2, 2, '#26305a').circle(-5.6, 1.3, 0.7, '#fff').circle(4.4, 1.3, 0.7, '#fff').line('M-2.500 7Q0 9.500 2.500 7', '#26305a', 1.1);
    else p.line('M-7.5 2Q-5 4.4 -2.5 2M2.5 2Q5 4.4 7.5 2', '#3a4472', 1.2);
  });
}

// Frost feathers growing from an edge, written as one line so that many of them
// stay cheap. `aim` is the way they grow, in degrees: 0 is right and 90 is down.
export function frost(p, [x0, y0], [x1, y1], count, aim, { size = 60, opacity = 0.5, width = 1 } = {}) {
  let d = '';
  const at = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  for (let i = 0; i < count; i += 1) {
    const t = (i + p.random(0, 1)) / count;
    let [x, y] = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    let angle = ((aim + p.random(-38, 38)) * Math.PI) / 180;
    const [bend, long] = [p.random(-0.12, 0.12), size * p.random(0.4, 1)];
    const steps = Math.max(6, Math.min(16, Math.round(long / 7)));
    d += `M${at(x, y)}`;
    let barbs = '';
    for (let j = 1; j <= steps; j += 1) {
      angle += bend;
      x += (Math.cos(angle) * long) / steps;
      y += (Math.sin(angle) * long) / steps;
      d += `L${at(x, y)}`;
      const barb = long * 0.3 * (1.05 - j / steps);
      for (const side of [-0.85, 0.85]) barbs += `M${at(x, y)}l${at(Math.cos(angle + side) * barb, Math.sin(angle + side) * barb)}`;
    }
    d += barbs;
  }
  p.line(d, '#f0faff', width, { opacity });
}

// The five who are still asleep.
const CREW = {
  imara: { name: 'IMARA', look: { shape: 'long', skin: '#8a5638', brow: '#1c1418', lips: '#8a3e3a', lift: 2, heavy: 2.2, smile: 0.6 }, hair: ['bun', '#2a2226'] },
  pell: { name: 'PELL', look: { shape: 'oval', skin: '#e6bc9a', brow: '#9a7438', lips: '#b8665a', lift: 1, heavy: 2.2, smile: 1.6, blush: 0.3 }, hair: ['tousled', '#cda55c'] },
  juno: { name: 'JUNO', look: { shape: 'round', skin: '#c98a62', brow: '#4a2418', lips: '#b04a48', lift: 1.8, heavy: 2, smile: 3, blush: 0.4 }, hair: ['curls', '#6a3020'] },
  dov: { name: 'DOV', look: { shape: 'square', skin: '#d8a07c', brow: '#5a3420', lips: '#a05848', heavy: 3.6, smile: 1, beard: true, whiskers: '#7a4628' }, hair: ['slick', '#7a4628'] },
  suri: { name: 'SURI', look: { shape: 'soft', skin: '#b87a50', brow: '#17110f', lips: '#a04a44', lift: 1.4, heavy: 2, smile: 2 }, hair: ['bob', '#1c1614', { fringe: true }] },
};
export const SLEEPERS = Object.keys(CREW); // From the door inward.
export const nameOf = (id) => CREW[id].name;

// Someone asleep, with the bridge of the nose at [0, 0]. Without a name it is
// only a shape behind the frost, the same in every pod.
export function sleeper(p, id = null) {
  const suit = '#5a86a0';
  p.path('M-20 40C-26 62 -72 62 -84 100L-92 420L92 420L84 100C72 62 26 62 20 40Z', p.linear([['#a8cfe0', 0], [suit, 0.4], ['#2c5068', 1]], 0, 0, 1, 0.4)).line('M0 82L0 420M-60 120C-52 180 -56 260 -60 420M60 120C52 180 56 260 60 420', '#d8f0fa', 2, { opacity: 0.35 });
  if (!id) {
    p.path('M-14 26L-16 60L16 60L14 26Z', '#8fb4c4').ellipse(0, -4, 36, 50, '#a4c8d8').path('M4 -54C36 -50 42 20 2 46Z', '#4a7890', { opacity: 0.5 }).path('M-37 -8C-40 -64 40 -64 37 -8C24 -30 -24 -30 -37 -8Z', '#5f8a9e');
    return;
  }
  const { look, hair: [style, colour, extra] } = CREW[id];
  p.path('M-14 28L-18 74L18 74L14 28Z', mix(look.skin, '#5a2a34', 0.3));
  p.path('M-30 58C-14 74 14 74 30 58L34 84C14 98 -14 98 -34 84Z', '#e0eef2');
  head(p, { ...look, open: 0.05 });
  p.line('M-22.5 -0.4Q-14.5 5 -6.5 0M6.5 0Q14.5 5 22.5 -0.6', '#3a201c', 1.7);
  HAIR[style](p, colour, extra);
}
