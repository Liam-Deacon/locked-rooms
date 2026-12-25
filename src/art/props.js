// Architecture and furniture shared by the rooms. Sizes are in metres unless a
// drawing says otherwise.
import { curve, mix } from './kit.js';

export const BRASS = '#d9a24a';
export const GILT = '#c8923c';

// A wall to draw on. It returns the point `u` metres along, `v` metres up and
// `out` metres into the room.
export const wall = (origin, along, inward) => (u, v, out = 0) =>
  origin.map((part, i) => part + along[i] * u + (i === 1 ? v : 0) + inward[i] * out);

const quad = (W, u0, v0, u1, v1, out = 0) => [W(u0, v1, out), W(u1, v1, out), W(u1, v0, out), W(u0, v0, out)];

export const flat = (p, W, u0, v0, u1, v1, colour, options = {}) => p.face(quad(W, u0, v0, u1, v1, options.out ?? 0), colour, options);

// Four mitred sides, lit as if they slope. `deep` is how far they stand out.
export function moulding(p, W, u0, v0, u1, v1, size, colour, deep = 0.04) {
  const outer = quad(W, u0, v0, u1, v1);
  const inner = quad(W, u0 + size, v0 + size, u1 - size, v1 - size, deep);
  const tones = [mix(colour, '#fff', 0.24), mix(colour, '#000', 0.12), mix(colour, '#000', 0.42), mix(colour, '#fff', 0.06)];
  for (let i = 0; i < 4; i += 1) p.face([outer[i], outer[(i + 1) % 4], inner[(i + 1) % 4], inner[i]], tones[i]);
}

export function panelling(p, W, u0, v0, u1, v1, columns, colour, { gap = 0.1, size = 0.045 } = {}) {
  flat(p, W, u0, v0, u1, v1, colour);
  const step = (u1 - u0) / columns;
  for (let i = 0; i < columns; i += 1) {
    const from = u0 + i * step + gap;
    const to = u0 + (i + 1) * step - gap;
    moulding(p, W, from, v0 + gap, to, v1 - gap, size, colour, -0.03);
    flat(p, W, from + size, v0 + gap + size, to - size, v1 - gap - size, mix(colour, '#000', 0.1));
  }
}

// A picture in a carved frame. `draw` paints on a canvas of w by h centimetres.
export function picture(p, W, u, v, w, h, draw, { colour = GILT, size = 0.11, shade = 0.5 } = {}) {
  p.shadow(quad(W, u - 0.02, v - 0.1, u + w + 0.06, v + h), shade, 7);
  moulding(p, W, u, v, u + w, v + h, size, colour, 0.06);
  moulding(p, W, u + size * 0.72, v + size * 0.72, u + w - size * 0.72, v + h - size * 0.72, size * 0.3, mix(colour, '#fff', 0.2), 0.02);
  flat(p, W, u + size, v + size, u + w - size, v + h - size, '#3a3226', { out: 0.01, flat: true });
  p.on(quad(W, u + size, v + size, u + w - size, v + h - size, 0.02), (w - size * 2) * 100, (h - size * 2) * 100, draw);
}

// A small dark oil painting, for walls that need ancestors.
export function ancestor(p, w, h, { coat = '#3a2a4a', skin = '#c89a78', hair = '#5a4634', ground = '#3a3226', ruff = '#d8d0c0', hat = null } = {}) {
  p.rect(0, 0, w, h, p.radial([[mix(ground, '#fff', 0.2), 0], [mix(ground, '#000', 0.6), 1]], 0.4, 0.4, 0.8));
  const x = w * 0.5;
  const y = h * 0.36;
  const s = w * 0.0125;
  p.group({ transform: `translate(${x} ${y}) scale(${s})` }, () => {
    p.path('M-40 80C-34 34 -18 24 0 24C18 24 34 34 40 80Z', coat).path('M2 24C18 24 34 34 40 80L10 80Z', '#000', { opacity: 0.35 });
    p.ellipse(0, 24, 17, 7, ruff).ellipse(5, 25, 11, 5, '#6a6478', { opacity: 0.5 });
    p.ellipse(0, 0, 13, 18, hair).ellipse(0, 3, 10, 14, skin).path('M1 -10C10 -8 11 6 8 13C5 18 2 17 1 17Z', '#4a2028', { opacity: 0.45 });
    p.path('M-13 -4C-12 -18 12 -18 13 -4C6 -10 -6 -10 -13 -4Z', hair);
    if (hat) p.ellipse(0, -11, 21, 4.5, hat).path('M-11 -12C-10 -28 10 -28 11 -12Z', hat);
  });
}

// A door leaf in a frame, with raised panels.
export function door(p, W, u, w, h, colour, { rows = [0.42, 0.5], columns = 2, frame = mix(colour, '#fff', 0.12), knob = BRASS, side = 1, ajar = false } = {}) {
  p.shadow(quad(W, u - 0.16, 0, u + w + 0.16, h + 0.14), 0.3, 6);
  flat(p, W, u - 0.13, 0, u + w + 0.13, h + 0.16, frame);
  moulding(p, W, u - 0.13, -0.1, u + w + 0.13, h + 0.16, 0.06, frame, 0.05);
  flat(p, W, u, 0, u + w, h, ajar ? '#1a1410' : colour);
  if (!ajar) {
    const edge = 0.1;
    const wide = (w - edge * (columns + 1)) / columns;
    let from = edge * 1.4;
    for (const share of rows) {
      const tall = (h - edge * 1.4 * (rows.length + 1)) * share / rows.reduce((sum, one) => sum + one, 0);
      for (let i = 0; i < columns; i += 1) {
        const left = u + edge + i * (wide + edge);
        moulding(p, W, left, from, left + wide, from + tall, 0.035, colour, -0.03);
        flat(p, W, left + 0.035, from + 0.035, left + wide - 0.035, from + tall - 0.035, mix(colour, '#fff', 0.05));
      }
      from += tall + edge * 1.4;
    }
  }
  if (knob) {
    const [x, y, size] = p.at(...W(side > 0 ? u + w - 0.09 : u + 0.09, h * 0.46, 0.06));
    p.circle(x + 1, y + 2, size * 0.04, '#000', { opacity: 0.4 }).circle(x, y, size * 0.034, p.radial([['#fff2c0', 0], [knob, 0.4], ['#5a3414', 1]], 0.4, 0.35, 0.65));
  }
}

// A window with glazing bars. `view` paints what is outside, on a canvas of w by
// h centimetres.
export function casement(p, W, u, v, w, h, { frame = '#e8dcc4', view, columns = 3, rows = 4, curtain = null, sill = true, light = '#9fc0e0' } = {}) {
  moulding(p, W, u - 0.1, v - 0.1, u + w + 0.1, v + h + 0.1, 0.1, frame, 0.04);
  p.on(quad(W, u, v, u + w, v + h), w * 100, h * 100, () => view(p, w * 100, h * 100));
  for (let i = 1; i < columns; i += 1) flat(p, W, u + (w * i) / columns - 0.014, v, u + (w * i) / columns + 0.014, v + h, frame, { out: 0.03 });
  for (let i = 1; i < rows; i += 1) flat(p, W, u, v + (h * i) / rows - 0.014, u + w, v + (h * i) / rows + 0.014, frame, { out: 0.03 });
  if (sill) p.face([W(u - 0.14, v - 0.1, 0.02), W(u + w + 0.14, v - 0.1, 0.02), W(u + w + 0.14, v - 0.1, 0.2), W(u - 0.14, v - 0.1, 0.2)], frame).face(quad(W, u - 0.14, v - 0.16, u + w + 0.14, v - 0.1, 0.2), mix(frame, '#000', 0.2));
  if (curtain) for (const side of [-1, 1]) drape(p, W, side < 0 ? u - 0.42 : u + w - 0.1, v - 0.55, 0.52, h + 0.85, curtain, { light });
}

// Curtains hang in folds: narrow strips, each lit a little differently.
export function drape(p, W, u, v, w, h, colour, { folds = 7, light = null, tie = true } = {}) {
  for (let i = 0; i < folds; i += 1) {
    const from = u + (w * i) / folds;
    const to = u + (w * (i + 1)) / folds;
    const tone = i % 2 ? mix(colour, '#000', 0.38) : mix(colour, '#fff', 0.1);
    p.face([W(from, v + h, 0.12), W(to, v + h, 0.12), W(to, v, 0.12 + (i % 2) * 0.05), W(from, v, 0.12 + ((i + 1) % 2) * 0.05)], tone);
  }
  if (tie) flat(p, W, u - 0.02, v + h * 0.4, u + w + 0.02, v + h * 0.4 + 0.07, BRASS, { out: 0.2 });
  if (light) flat(p, W, u, v, u + 0.02, v + h, mix(colour, light, 0.5), { out: 0.18, opacity: 0.6 });
}

// The night outside: cloud, a moon behind it, black trees and rain on the glass.
export function wetNight(p, w, h, { trees = true, moon = [0.7, 0.24], glow = '#a9c4dc' } = {}) {
  p.rect(0, 0, w, h, p.linear([['#142238', 0], ['#2c4a66', 0.6], ['#4a6474', 0.85], ['#1c2c38', 1]]));
  if (moon) p.ellipse(w * moon[0], h * moon[1], w * 0.7, h * 0.42, p.radial([[glow, 0, 0.75], [glow, 0.3, 0.3], [glow, 1, 0]]));
  if (trees) {
    const tops = Array.from({ length: 14 }, (_, i) => [(w * i) / 13, h * (0.72 + p.random(-0.09, 0.07))]);
    p.path(`${curve(tops)}L${w} ${h}L0 ${h}Z`, '#0c1622');
  }
  for (let i = 0; i < 26; i += 1) {
    const x = p.random(0, w);
    const y = p.random(0, h);
    p.line(`M${x.toFixed(1)} ${y.toFixed(1)}l${p.random(-2, 1).toFixed(1)} ${p.random(8, 30).toFixed(1)}`, '#cfe2f0', p.random(0.4, 1.1), { opacity: p.random(0.15, 0.5) });
  }
}

// Books along a shelf, with gaps, leaning ones and gilt bands on the spines.
export function books(p, W, u0, u1, v, h, { palette = ['#5a2a26', '#2c3f38', '#5c4a2c', '#2a3550', '#6a5030', '#4a2238', '#7a6444'], out = 0.02, tidy = 0.9 } = {}) {
  let u = u0;
  while (u < u1 - 0.03) {
    const w = Math.min(p.random(0.03, 0.075), u1 - u);
    if (p.random() < tidy) {
      const tall = h * p.random(0.68, 0.95);
      const colour = palette[Math.floor(p.random(0, palette.length))];
      flat(p, W, u, v, u + w, v + tall, mix(colour, p.random() < 0.5 ? '#000' : '#fff', p.random(0, 0.16)), { out });
      if (p.random() < 0.65) flat(p, W, u + 0.004, v + tall * 0.76, u + w - 0.004, v + tall * 0.8, GILT, { out: out + 0.003 });
      if (p.random() < 0.4) flat(p, W, u + 0.004, v + tall * 0.18, u + w - 0.004, v + tall * 0.21, GILT, { out: out + 0.003 });
    }
    u += w + 0.004;
  }
}

export function bookcase(p, W, u, w, h, { colour = '#3a2214', shelves = 6, foot = 0.5, palette, tidy } = {}) {
  p.shadow(quad(W, u - 0.1, 0, u + w + 0.1, h + 0.1), 0.45, 9);
  flat(p, W, u, 0, u + w, h, mix(colour, '#000', 0.62));
  const step = (h - foot - 0.12) / shelves;
  for (let i = 0; i < shelves; i += 1) {
    const v = foot + i * step;
    books(p, W, u + 0.07, u + w - 0.07, v + 0.03, step - 0.06, { palette, tidy });
    flat(p, W, u + 0.04, v, u + w - 0.04, v + 0.03, mix(colour, '#fff', 0.14), { out: 0.08 });
  }
  flat(p, W, u, 0, u + 0.07, h, colour, { out: 0.09 });
  flat(p, W, u + w - 0.07, 0, u + w, h, colour, { out: 0.09 });
  panelling(p, (a, b, c = 0) => W(a, b, c + 0.1), u, 0, u + w, foot, Math.max(1, Math.round(w / 0.7)), colour, { gap: 0.07 });
  flat(p, W, u - 0.06, h - 0.12, u + w + 0.06, h + 0.06, mix(colour, '#fff', 0.1), { out: 0.12 });
  flat(p, W, u - 0.06, h - 0.03, u + w + 0.06, h, GILT, { out: 0.125 });
}

// ---- Light ----

export function flame(p, x, y, z, size = 0.05, { halo = 0.55, colour = '#ffb04a' } = {}) {
  const [sx, sy, scale] = p.at(x, y, z);
  const s = size * scale;
  p.glow(sx, sy - s * 0.8, s * 11, s * 11, colour, halo);
  p.path(`M${sx} ${sy - s * 2.3}C${sx + s * 0.9} ${sy - s * 1.1} ${sx + s * 0.7} ${sy} ${sx} ${sy}C${sx - s * 0.7} ${sy} ${sx - s * 0.8} ${sy - s * 0.9} ${sx} ${sy - s * 2.3}Z`, p.linear([['#fff8d8', 0], ['#ffd873', 0.55], ['#f08a2a', 1]]));
  p.alive('flame', x, y, z, size);
}

export function candle(p, x, y, z, h = 0.2, { r = 0.013, wax = '#f3e6c8', halo } = {}) {
  p.lathe(x, y, z, [[r, 0], [r, h]], wax, { smooth: false, gain: 1.25 });
  flame(p, x, y + h, z, 0.026, { halo });
}

export function candlestick(p, x, y, z, h = 0.24, { colour = BRASS, wax = 0.18, halo } = {}) {
  p.lathe(x, y, z, [[0.055, 0], [0.05, 0.015], [0.02, 0.035], [0.012, h * 0.4], [0.022, h * 0.5], [0.012, h * 0.62], [0.016, h * 0.9], [0.028, h]], colour, { metal: 0.9 });
  candle(p, x, y + h, z, wax, { halo });
}

// Curved arms with a candle on each. `arms` is an even number.
export function candelabrum(p, x, y, z, h = 0.5, { arms = 4, spread = 0.2, colour = BRASS, halo = 0.4 } = {}) {
  p.lathe(x, y, z, [[0.09, 0], [0.08, 0.02], [0.025, 0.05], [0.016, h * 0.45], [0.035, h * 0.55], [0.014, h * 0.7], [0.02, h], [0.03, h + 0.02]], colour, { metal: 0.9 });
  for (let i = 0; i < arms; i += 1) {
    const reach = spread * (i < arms / 2 ? -1 : 1) * (1 - (i % (arms / 2)) * 0.45);
    const [x0, y0, s] = p.at(x, y + h * 0.62, z);
    const [x1, y1] = p.at(x + reach, y + h * 0.86, z);
    p.line(`M${x0} ${y0}C${x0 + (x1 - x0) * 0.5} ${y0 + s * 0.09} ${x1} ${y0 + s * 0.06} ${x1} ${y1}`, mix(colour, '#3a1c08', 0.25), s * 0.018).line(`M${x0} ${y0 - 1}C${x0 + (x1 - x0) * 0.5} ${y0 + s * 0.08} ${x1} ${y0 + s * 0.05} ${x1} ${y1}`, mix(colour, '#fff', 0.45), s * 0.005);
    p.lathe(x + reach, y + h * 0.86, z, [[0.012, 0], [0.032, 0.02]], colour, { metal: 0.8, smooth: false });
    candle(p, x + reach, y + h * 0.88, z, 0.13, { halo });
  }
  candle(p, x, y + h + 0.02, z, 0.15, { halo });
}

// A shaded lamp: base, stem and a glowing silk shade.
export function lamp(p, x, y, z, { h = 0.5, shade = '#e8b25a', base = BRASS, r = 0.17, halo = 0.6, lit = true } = {}) {
  p.lathe(x, y, z, [[0.08, 0], [0.075, 0.02], [0.03, 0.05], [0.05, h * 0.3], [0.02, h * 0.5], [0.012, h * 0.7]], base, { metal: 0.7 });
  const [sx, sy, s] = p.at(x, y + h * 0.62, z);
  const w = r * s;
  const tall = h * 0.42 * s;
  if (lit) p.glow(sx, sy - tall * 0.4, w * 5, w * 4.4, '#ffb45a', halo);
  p.path(`M${sx - w} ${sy}C${sx - w * 0.9} ${sy - tall * 0.5} ${sx - w * 0.6} ${sy - tall} ${sx - w * 0.45} ${sy - tall}L${sx + w * 0.45} ${sy - tall}C${sx + w * 0.6} ${sy - tall} ${sx + w * 0.9} ${sy - tall * 0.5} ${sx + w} ${sy}Q${sx} ${sy + w * 0.16} ${sx - w} ${sy}Z`, lit ? p.radial([['#fff6d0', 0], [mix(shade, '#fff', 0.35), 0.35], [shade, 0.7], [mix(shade, '#5a2208', 0.5), 1]], 0.5, 0.8, 0.8) : mix(shade, '#000', 0.6));
  p.line(`M${sx - w} ${sy}Q${sx} ${sy + w * 0.16} ${sx + w} ${sy}`, mix(shade, '#5a2208', 0.6), 1.5);
  if (lit) p.alive('glow', x, y + h * 0.75, z, r * 4);
}

// ---- Furniture ----

export function table(p, { x, z, w, d, h = 0.75, colour = '#4a2a18', top = colour, leg = 0.07, apron = 0.1, cloth = null, drop = 0.28, yaw = 0 }) {
  p.footprint(x, z, w * 0.98, d * 0.98, 0.6, 12);
  if (!cloth || drop < h - 0.1) {
    for (const [i, k] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) p.box({ x: x + i * (w / 2 - leg), z: z + k * (d / 2 - leg), w: leg, d: leg, h: h - 0.04, colour, yaw });
    p.box({ x, z, y: h - 0.04 - apron, w: w - 0.06, d: d - 0.06, h: apron, colour, yaw });
  }
  if (cloth) p.box({ x, z, y: h - drop, w, d, h: drop, colour: cloth, front: mix(cloth, '#4a4468', 0.16), side: mix(cloth, '#4a4468', 0.26), yaw });
  else p.box({ x, z, y: h - 0.04, w, d, h: 0.04, colour, top, yaw, shine: 0.5 });
}

// A dining chair. `facing` is the way the sitter looks, in degrees.
export function chair(p, x, z, { facing = 0, seat = '#7a2a30', wood = '#4a2a18', back = 0.52, high = 0.46, wide = 0.46 } = {}) {
  p.footprint(x, z, wide * 0.95, wide * 0.95, 0.5, 6);
  const turn = (facing * Math.PI) / 180;
  const place = (dx, dz) => [x + dx * Math.cos(turn) + dz * Math.sin(turn), z - dx * Math.sin(turn) + dz * Math.cos(turn)];
  const parts = [];
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const [px, pz] = place(dx * (wide / 2 - 0.025), dz * (wide / 2 - 0.025));
    parts.push({ z: pz, y: 0, draw: () => p.box({ x: px, z: pz, w: 0.04, d: 0.04, h: high, colour: wood, yaw: facing }) });
  }
  parts.push({ z: z - 0.001, draw: () => p.box({ x, z, y: high - 0.05, w: wide, d: wide, h: 0.07, colour: wood, top: seat, yaw: facing }) });
  const [bx, bz] = place(0, wide / 2 - 0.02);
  parts.push({
    z: bz,
    draw: () => {
      for (const side of [-1, 1]) {
        const [px, pz] = place(side * (wide / 2 - 0.025), wide / 2 - 0.02);
        p.box({ x: px, z: pz, y: high, w: 0.04, d: 0.035, h: back, colour: wood, yaw: facing });
      }
      p.box({ x: bx, z: bz, y: high + back * 0.24, w: wide - 0.08, d: 0.03, h: back * 0.62, colour: seat, yaw: facing });
      p.box({ x: bx, z: bz, y: high + back - 0.05, w: wide + 0.02, d: 0.045, h: 0.07, colour: mix(wood, '#fff', 0.08), yaw: facing });
    },
  });
  parts.sort((a, b) => b.z - a.z).forEach((part) => part.draw());
}

// A rounded, eight-lobed shape on the floor.
const lobes = (x, z, w, d) =>
  Array.from({ length: 64 }, (_, i) => {
    const angle = (i * Math.PI) / 32;
    const reach = 1 + 0.05 * Math.cos(angle * 8);
    return [x + Math.cos(angle) * w * reach, 0.006, z + Math.sin(angle) * d * reach];
  });

export function rug(p, x0, z0, x1, z1, colour, { border = GILT, inner = mix(colour, '#000', 0.25), medallion = true } = {}) {
  const lay = (inset, fill) => p.face([[x0 + inset, 0.004, z1 - inset], [x1 - inset, 0.004, z1 - inset], [x1 - inset, 0.004, z0 + inset], [x0 + inset, 0.004, z0 + inset]], fill);
  p.shadow([[x0 - 0.05, 0, z1 + 0.05], [x1 + 0.05, 0, z1 + 0.05], [x1 + 0.05, 0, z0 - 0.05], [x0 - 0.05, 0, z0 - 0.05]], 0.4, 6);
  lay(0, mix(colour, '#000', 0.3));
  lay(0.07, border);
  lay(0.11, colour);
  lay(0.32, mix(border, colour, 0.35));
  lay(0.35, inner);
  if (medallion) {
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    for (const [size, fill] of [[0.36, border], [0.33, colour], [0.2, mix(border, colour, 0.3)], [0.14, inner]]) {
      p.face(lobes(cx, cz, (x1 - x0) * size, (z1 - z0) * size), fill);
    }
  }
}

export function tiles(p, x0, z0, x1, z1, size, colours, { shine = 0.35, gap = 0 } = {}) {
  for (let z = z1; z > z0 + 0.001; z -= size) {
    for (let x = x0; x < x1 - 0.001; x += size) {
      const odd = Math.round((x - x0) / size + (z1 - z) / size) % 2;
      p.face([[x + gap, 0, z - gap], [x + size - gap, 0, z - gap], [x + size - gap, 0, z - size + gap], [x + gap, 0, z - size + gap]], colours[odd], { shine });
    }
  }
}

// Floorboards running away from the viewer.
export function boards(p, x0, z0, x1, z1, colour, { width = 0.22, shine = 0.3, length = 2.4 } = {}) {
  for (let x = x0; x < x1 - 0.001; x += width) {
    let z = z1 + p.random(-length, 0);
    let to = z1;
    while (to > z0 + 0.001) {
      z = Math.max(z0, z);
      p.face([[x, 0, to], [Math.min(x1, x + width), 0, to], [Math.min(x1, x + width), 0, z], [x, 0, z]], mix(colour, p.random() < 0.5 ? '#000' : '#fff', p.random(0, 0.13)), { shine });
      to = z;
      z -= length;
    }
    p.face([[x, 0.001, z1], [x + 0.008, 0.001, z1], [x + 0.008, 0.001, z0], [x, 0.001, z0]], mix(colour, '#000', 0.7));
  }
}

// Leaves, all growing from one place. Units are centimetres, for use in sprites.
export function fern(p, { fronds = 9, reach = 46, colour = '#4a7a42', droop = 0.75, spread = 150 } = {}) {
  for (let i = 0; i < fronds; i += 1) {
    const angle = ((-90 + (i / (fronds - 1) - 0.5) * spread + p.random(-7, 7)) * Math.PI) / 180;
    const long = reach * p.random(0.72, 1.05);
    const points = Array.from({ length: 9 }, (_, j) => {
      const t = j / 8;
      return [Math.cos(angle) * long * t, Math.sin(angle) * long * t + droop * long * t * t * (0.35 + Math.abs(Math.cos(angle)))];
    });
    const tone = mix(colour, i % 2 ? '#0a1a14' : '#d8e890', p.random(0.05, 0.34));
    p.line(curve(points), mix(tone, '#000', 0.25), 0.9);
    let d = '';
    points.slice(1).forEach(([x, y], j) => {
      const [bx, by] = points[j];
      const length = Math.hypot(x - bx, y - by) || 1;
      const [nx, ny] = [-(y - by) / length, (x - bx) / length];
      for (const at of [0.25, 0.75]) {
        const px = bx + (x - bx) * at;
        const py = by + (y - by) * at;
        const leaf = long * 0.17 * (1 - ((j + at) / 8) ** 1.6) + 1;
        for (const side of [-1, 1]) {
          const tx = px + nx * leaf * side + ((x - bx) / length) * leaf * 0.5;
          const ty = py + ny * leaf * side + ((y - by) / length) * leaf * 0.5;
          d += `M${px.toFixed(1)} ${py.toFixed(1)}Q${(px + tx) / 2 + (x - bx) * 0.3} ${(py + ty) / 2 + (y - by) * 0.3} ${tx.toFixed(1)} ${ty.toFixed(1)}Q${(px + tx) / 2 - (x - bx) * 0.1} ${(py + ty) / 2 - (y - by) * 0.1} ${px.toFixed(1)} ${py.toFixed(1)}Z`.replace(/\d+\.\d{2,}/g, (long_) => Number(long_).toFixed(1));
        }
      }
    });
    p.path(d, tone);
  }
}

export function palm(p, { leaves = 9, reach = 90, colour = '#3e6e48', stem = 40 } = {}) {
  for (let i = 0; i < leaves; i += 1) {
    const side = i % 2 ? 1 : -1;
    const lean = side * (0.15 + (i / leaves) * 0.95);
    const long = reach * p.random(0.75, 1.05);
    const tip = [Math.sin(lean) * long, -stem - Math.cos(lean) * long * 0.8 + Math.abs(lean) * long * 0.3];
    const bend = [Math.sin(lean) * long * 0.45, -stem - Math.cos(lean * 0.6) * long * 0.72];
    const tone = mix(colour, side < 0 ? '#d8e8a0' : '#06140e', p.random(0.08, 0.34));
    p.line(`M0 0L0 ${-stem}Q${bend[0].toFixed(1)} ${bend[1].toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`, mix(tone, '#000', 0.3), 1.4);
    let d = '';
    for (let j = 1; j < 14; j += 1) {
      const t = j / 13;
      const x = 2 * (1 - t) * t * bend[0] + t * t * tip[0];
      const y = (1 - t) ** 2 * -stem + 2 * (1 - t) * t * bend[1] + t * t * tip[1];
      for (const way of [-1, 1]) {
        const w = way * long * 0.2 * (1 - t * 0.6);
        d += `M${x.toFixed(1)} ${y.toFixed(1)}q${(w * 0.5).toFixed(1)} ${(-1 + t * 4).toFixed(1)} ${w.toFixed(1)} ${(6 + t * 9).toFixed(1)}q${(-w * 0.6).toFixed(1)} ${(-2).toFixed(1)} ${(-w).toFixed(1)} ${(-3 - t * 9).toFixed(1)}Z`;
      }
    }
    p.path(d, tone);
  }
}

export function pot(p, x, y, z, { r = 0.2, h = 0.3, colour = '#9a4a2a' } = {}) {
  p.footprint(x, z, r * 2.2, r * 2.2, 0.5, 7, y);
  p.lathe(x, y, z, [[r * 0.68, 0], [r * 0.84, h * 0.6], [r * 0.95, h * 0.84], [r * 1.06, h * 0.86], [r * 1.06, h]], colour, { open: true, inside: '#1c120c', smooth: false });
}

// A sheet of paper lying flat, with a suggestion of writing.
export function paper(p, x, y, z, w, d, { yaw = 0, colour = '#f0e4c6', lines = 5, ink = '#5a4636' } = {}) {
  const c = Math.cos((yaw * Math.PI) / 180);
  const s = Math.sin((yaw * Math.PI) / 180);
  const at = (i, k) => [x + i * w * c + k * d * s, y, z - i * w * s + k * d * c];
  p.shadow([at(-0.52, 0.5), at(0.54, 0.5), at(0.54, -0.54), at(-0.52, -0.54)], 0.45, 3);
  p.face([at(-0.5, 0.5), at(0.5, 0.5), at(0.5, -0.5), at(-0.5, -0.5)], colour, { gain: 1.15 });
  for (let i = 0; i < lines; i += 1) {
    const k = 0.36 - (i * 0.72) / Math.max(1, lines - 1);
    p.face([at(-0.38, k + 0.02), at(p.random(0.2, 0.4), k + 0.02), at(p.random(0.2, 0.4), k - 0.02), at(-0.38, k - 0.02)], ink, { opacity: 0.6 });
  }
}
