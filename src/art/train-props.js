// Fittings of the Midnight Meridian, shared by its carriages and close-ups.
// Sprites are drawn in centimetres from the point they stand on.
import { hex, mix } from './kit.js';
import { BRASS, drape, flat, moulding } from './props.js';

export const LIQUEURS = {
  chartreuse: '#6fae3a',
  cognac: '#e0a030',
  cream: '#f4ecdc',
  cacao: '#6a3a1e',
  curacao: '#2a6ad8',
  grenadine: '#c4202e',
};

// A Meridian, from the bottom of the glass to the top.
export const MERIDIAN = [LIQUEURS.grenadine, LIQUEURS.cacao, LIQUEURS.curacao, LIQUEURS.cognac];

// Draws on part of a wall, on a canvas of w by h centimetres.
export const inset = (p, W, u, v, w, h, draw, out = 0.02) =>
  p.on([W(u, v + h, out), W(u + w, v + h, out), W(u + w, v, out), W(u, v, out)], w * 100, h * 100, draw);

// The four corners of part of a wall, for hotspots.
export const corners = (W, u0, v0, u1, v1, out = 0) => [W(u0, v0, out), W(u1, v0, out), W(u1, v1, out), W(u0, v1, out)];

// ---- Outside ----

// Snowy peaks, black pines and the wires beside the line.
export function mountains(p, w, h, { moon = null, dawn = false } = {}) {
  const sky = dawn ? [['#3a4a7a', 0], ['#c8809a', 0.5], ['#ffc89a', 0.78]] : [['#0a1228', 0], ['#1f3560', 0.5], ['#5c7ca4', 0.85]];
  p.rect(-w * 0.2, -h * 0.2, w * 1.4, h * 1.4, p.linear(sky));
  for (let i = 0; i < 22; i += 1) p.circle(p.random(0, w), p.random(0, h * 0.45), h * p.random(0.002, 0.006), '#eaf2ff', { opacity: dawn ? 0.2 : p.random(0.3, 0.9) });
  if (moon) {
    const [x, y] = [w * moon[0], h * moon[1]];
    p.circle(x, y, h * 0.4, p.radial([['#dcebff', 0, 0.7], ['#8ab0e0', 0.35, 0.25], ['#8ab0e0', 1, 0]])).circle(x, y, h * 0.06, '#fbfdff');
  }
  const range = (base, tall, step, body, snow) => {
    for (let x = -step * p.random(0.2, 0.9); x < w + step * 0.4; x += step * p.random(0.55, 0.85)) {
      const top = h * (base - tall * p.random(0.6, 1));
      const half = step * p.random(0.62, 0.86);
      const foot = h * 1.02;
      p.poly([[x - half, foot], [x, top], [x + half, foot]], body);
      const drop = (foot - top) * 0.42;
      p.poly([[x, top], [x - half * 0.42, top + drop], [x - half * 0.24, top + drop * 0.8], [x - half * 0.12, top + drop * 1.15], [x, top + drop * 0.72]], snow);
      p.poly([[x, top], [x, top + drop * 0.72], [x + half * 0.12, top + drop * 0.9], [x + half * 0.3, top + drop * 0.7]], mix(snow, body, 0.55));
    }
  };
  range(0.72, 0.5, w * 0.36 + h * 0.2, dawn ? '#6a5a86' : '#2c4470', dawn ? '#ffd8c8' : '#c4d8f0');
  range(0.86, 0.34, w * 0.26 + h * 0.16, dawn ? '#3e3a62' : '#182a4c', dawn ? '#d8a0a8' : '#7c98c0');
  let trees = `M${-w * 0.1} ${h * 1.1}L${-w * 0.1} ${h * 0.86}`;
  for (let x = -w * 0.08; x < w * 1.08; x += h * 0.05) trees += `L${x.toFixed(1)} ${(h * p.random(0.76, 0.86)).toFixed(1)}L${(x + h * 0.025).toFixed(1)} ${(h * 0.9).toFixed(1)}`;
  p.path(`${trees}L${w * 1.1} ${h * 1.1}Z`, dawn ? '#1c1c34' : '#070d1c');
  p.path(`M0 ${h * 0.14}Q${w * 0.5} ${h * 0.24} ${w} ${h * 0.12}M0 ${h * 0.19}Q${w * 0.5} ${h * 0.29} ${w} ${h * 0.17}`, 'none', { stroke: '#050a16', 'stroke-width': h * 0.006 });
}

// A carriage window in a rounded brass frame, with curtains drawn back.
export function pane(p, W, u, v, w, h, { frame = BRASS, curtain = null, moon = null, wood = '#4a2a18', blind = null, wide = 0.26 } = {}) {
  flat(p, W, u - 0.1, v - 0.1, u + w + 0.1, v + h + 0.1, wood);
  moulding(p, W, u - 0.05, v - 0.05, u + w + 0.05, v + h + 0.05, 0.05, frame, 0.03);
  inset(p, W, u, v, w, h, () => {
    mountains(p, w * 100, h * 100, { moon });
    p.path(`M${w * 12} 0L${w * 30} 0L${w * 10} ${h * 100}L${-w * 8} ${h * 100}Z`, '#fff', { opacity: 0.07 });
    if (blind) p.rect(-10, -10, w * 100 + 20, h * 20 + 10, blind).line(`M0 ${h * 20}L${w * 100} ${h * 20}`, BRASS, 1.4).line(`M${w * 50} ${h * 20}L${w * 50} ${h * 26}`, BRASS, 0.8);
  }, 0);
  p.face([W(u - 0.1, v - 0.08, 0), W(u + w + 0.1, v - 0.08, 0), W(u + w + 0.1, v - 0.08, 0.12), W(u - 0.1, v - 0.08, 0.12)], frame, { shine: 0.6 });
  if (curtain) for (const at of [u - wide * 0.7, u + w - wide * 0.3]) drape(p, W, at, v - 0.2, wide, h + 0.42, curtain, { folds: 5 });
}

// ---- The carriage itself ----

// A curved ceiling, in facets, with brass ribs across it.
export function vault(p, { left, right, near, far, spring, crown, colour, rib = BRASS, ribs = [] }) {
  const facets = 17;
  const middle = (left + right) / 2;
  const half = (right - left) / 2;
  const arc = Array.from({ length: facets + 1 }, (_, i) => {
    const a = (Math.PI * i) / facets;
    return [middle - Math.cos(a) * half, spring + Math.sin(a) * (crown - spring)];
  });
  const across = (z) => arc.map(([x, y]) => [x, y, z]);
  p.face([...across(far), [right, spring - 0.05, far], [left, spring - 0.05, far]], mix(colour, '#000', 0.12), { normal: [0, 0, -1] });
  for (let i = 0; i < facets; i += 1) {
    const [[x0, y0], [x1, y1]] = [arc[i], arc[i + 1]];
    const long = Math.hypot(x1 - x0, y1 - y0);
    const inwards = [(y1 - y0) / long, (x0 - x1) / long, 0];
    // Shaded along its length only, so that no seams show between the facets.
    const middleOf = (t) => [(x0 + x1) / 2, (y0 + y1) / 2, near + (far - near) * t];
    const height = (t) => p.at(...middleOf(t))[1];
    const stops = [0, 0.3, 0.55, 0.75, 0.9, 1].map((t) => [hex(p.lit(colour, middleOf(t), inwards)), Math.min(1, Math.max(0, (height(t) - height(0)) / (height(1) - height(0) || 1)))]);
    p.face([[x0, y0, far], [x1, y1, far], [x1, y1, near], [x0, y0, near]], p.linear(stops));
  }
  for (const z of ribs) {
    const d = `M${across(z).map((point) => p.at(...point).slice(0, 2).map(Math.round).join(' ')).join('L')}`;
    p.line(d, mix(rib, '#000', 0.55), 7).line(d, rib, 4).line(d, mix(rib, '#fff', 0.55), 1);
  }
}

// The way through to the next carriage: a door with a lit, frosted pane.
export function gangway(p, W, u, w, h, { colour = '#5a3420', frame = mix(colour, '#fff', 0.14), light = '#ffd28a', sign = null, open = true, side = 1 } = {}) {
  p.shadow([W(u - 0.12, 0), W(u + w + 0.12, 0), W(u + w + 0.12, h + 0.12), W(u - 0.12, h + 0.12)], 0.35, 7);
  flat(p, W, u - 0.09, 0, u + w + 0.09, h + 0.1, frame);
  moulding(p, W, u - 0.09, -0.08, u + w + 0.09, h + 0.1, 0.05, frame, 0.04);
  flat(p, W, u, 0, u + w, h, colour, { shine: 0.5 });
  const [gu, gv, gw, gh] = [u + w * 0.22, h * 0.46, w * 0.56, h * 0.44];
  moulding(p, W, gu - 0.03, gv - 0.03, gu + gw + 0.03, gv + gh + 0.03, 0.03, BRASS, 0.02);
  inset(p, W, gu, gv, gw, gh, () => {
    const [a, b] = [gw * 100, gh * 100];
    p.rect(-10, -10, a + 20, b + 20, p.linear([[mix(light, '#000', 0.25), 0], [light, 0.45], [mix(light, '#3a1a10', 0.55), 1]]));
    for (let i = -3; i <= 3; i += 1) p.line(`M${a / 2} ${b}L${a / 2 + i * a * 0.24} 0`, '#fff6dc', 0.9, { opacity: 0.5 });
    p.path(`M${a / 2 - a * 0.22} ${b}A${a * 0.22} ${a * 0.22} 0 0 1 ${a / 2 + a * 0.22} ${b}Z`, '#fff6dc', { opacity: 0.45 });
    // Along a left-hand wall the canvas runs backwards, so the sign is turned round.
    const flip = p.at(...W(gu, gv))[0] > p.at(...W(gu + gw, gv))[0] ? -1 : 1;
    if (sign) p.text(0, 0, sign, '#4a2414', Math.min(b * 0.12, (a * 1.12) / sign.length), { transform: `translate(${a / 2} ${b * 0.3}) scale(${flip} 1)`, 'letter-spacing': 0.3, 'font-weight': 700 });
  });
  moulding(p, W, u + w * 0.16, h * 0.08, u + w * 0.84, h * 0.38, 0.03, colour, -0.02);
  const [x, y, s] = p.at(...W(side > 0 ? u + w - 0.08 : u + 0.08, h * 0.45, 0.05));
  p.line(`M${x} ${y - s * 0.09}L${x} ${y + s * 0.09}`, '#5a3410', s * 0.035).line(`M${x - 1} ${y - s * 0.09}L${x - 1} ${y + s * 0.09}`, '#ffe6a4', s * 0.016);
  // The lamp above says whether it is locked.
  const [lx, ly, ls] = p.at(...W(u + w / 2, h + 0.17, 0.05));
  const tone = open ? '#7ad88a' : '#e8503a';
  p.circle(lx, ly, ls * 0.032, tone, { stroke: '#3a2410', 'stroke-width': 1.5 }).glow(lx, ly, ls * 0.2, ls * 0.2, tone, 0.6);
}

// A tulip of frosted glass on a brass stem.
export function tulip(p, W, u, v, { glass = '#ffdca0', size = 1, halo = 0.6 } = {}) {
  const [x, y, z] = W(u, v, 0.1);
  const [sx, sy, s] = p.at(x, y, z);
  p.glow(sx, sy - s * 0.1, s * 0.85 * size, s * 0.8 * size, '#ffc070', halo);
  p.sprite(x, y, z, () => {
    p.path('M-6 16L6 16L4 6L-4 6Z', '#6a4214').line('M0 14C-9 10 -8 0 0 -2', BRASS, 2.6).line('M-1 14C-9 10 -8 0 -1 -2', '#ffeab0', 0.8);
    p.path('M0 0C-12 -4 -13 -18 -9 -27C-6 -22 -4 -21 0 -28C4 -21 6 -22 9 -27C13 -18 12 -4 0 0Z', p.radial([['#fffdf0', 0], [glass, 0.6], [mix(glass, '#a04a1a', 0.45), 1]], 0.45, 0.6, 0.7));
    p.line('M0 0C-5 -8 -5 -18 0 -28C5 -18 5 -8 0 0', mix(glass, '#a04a1a', 0.45), 0.7);
  }, { size });
  p.alive('glow', x, y + 0.13, z, 0.5 * size);
}

// Rays from a half sun, as an inlay.
export function sunburst(p, r, { rays = 13, light = '#ffe9a8', dark = '#8a5a1c' } = {}) {
  for (let i = 0; i < rays; i += 1) {
    const a = Math.PI + (Math.PI * (i + 0.5)) / rays;
    const long = r * (i % 2 ? 0.78 : 1);
    const spread = (Math.PI / rays) * 0.36;
    const point = (angle, reach) => `${(Math.cos(angle) * reach).toFixed(1)} ${(Math.sin(angle) * reach).toFixed(1)}`;
    p.path(`M${point(a - spread, r * 0.3)}L${point(a, long)}L${point(a, r * 0.3)}Z`, light).path(`M${point(a + spread, r * 0.3)}L${point(a, long)}L${point(a, r * 0.3)}Z`, dark);
  }
  p.path(`M${-r * 0.26} 0A${r * 0.26} ${r * 0.26} 0 0 1 ${r * 0.26} 0Z`, p.linear([['#fff6cc', 0], [BRASS, 1]]));
}

// A velvet tub chair, seen from the front.
export function tub(p, x, z, colour, { size = 1 } = {}) {
  p.footprint(x, z, 0.85 * size, 0.7 * size, 0.6, 9);
  p.sprite(x, 0, z, () => {
    const lit = mix(colour, '#fff', 0.22);
    const dark = mix(colour, '#02030a', 0.55);
    p.path('M-30 0L-28 -10L-22 -10L-23 0ZM30 0L28 -10L22 -10L23 0Z', '#1a1012');
    p.path('M-38 -30C-42 -66 -34 -84 0 -84C34 -84 42 -66 38 -30Z', p.linear([[lit, 0], [colour, 0.5], [dark, 1]], 0, 0, 1, 0.6));
    for (let i = -3; i <= 3; i += 1) p.line(`M${i * 9} -40Q${i * 10.4} -66 ${i * 9} -82`, dark, 1, { opacity: 0.6 });
    p.path('M-28 -10L-28 -38C-14 -44 14 -44 28 -38L28 -10Z', p.linear([[colour, 0], [dark, 1]])).ellipse(0, -38, 28, 6.6, lit);
    p.path('M-41 -8L-40 -46C-40 -56 -26 -56 -26 -46L-27 -8Z', p.linear([[lit, 0], [colour, 1]], 0, 0, 1, 0)).path('M41 -8L40 -46C40 -56 26 -56 26 -46L27 -8Z', p.linear([[colour, 0], [dark, 1]], 0, 0, 1, 0));
    p.line('M-41 -9L41 -9', BRASS, 1.8);
  }, { size });
}

// ---- The company crest: a compass star over a shield of four bars ----

export function crest(p) {
  p.circle(0, 10, 66, '#17131a', { stroke: BRASS, 'stroke-width': 3.4 }).circle(0, 10, 61, 'none', { stroke: '#8a5a1c', 'stroke-width': 1 });
  for (let i = 0; i < 8; i += 1) {
    const long = i % 2 ? 11 : 20;
    p.path(`M0 0L-3.4 -4.4L0 ${-long}Z`, '#fff0b8', { transform: `translate(0 -28) rotate(${i * 45})` }).path(`M0 0L3.4 -4.4L0 ${-long}Z`, '#a06a20', { transform: `translate(0 -28) rotate(${i * 45})` });
  }
  const shield = 'M-27 -5L27 -5L27 22C27 38 14 47 0 53C-14 47 -27 38 -27 22Z';
  p.clip(shield, () => {
    [LIQUEURS.cognac, LIQUEURS.grenadine, LIQUEURS.curacao, LIQUEURS.cacao].forEach((colour, i) => p.rect(-28, -5 + i * 14.5, 56, i === 3 ? 20 : 14.5, colour));
    p.path('M-28 -6L-4 -6L-16 54L-28 54Z', '#fff', { opacity: 0.16 });
    for (let i = 1; i < 4; i += 1) p.line(`M-28 ${-5 + i * 14.5}L28 ${-5 + i * 14.5}`, '#f0cc7a', 1.2);
  });
  p.path(shield, 'none', { stroke: '#f0cc7a', 'stroke-width': 2.4 });
  p.path('M-62 56C-40 72 40 72 62 56L66 68C42 84 -42 84 -66 68Z', '#f0e2bc', { stroke: '#8a5a1c', 'stroke-width': 1 });
  p.text(0, 75.6, 'In good order, and on time', '#3a2412', 7.4, { 'font-style': 'italic' });
}

// ---- Glasses and bottles ----

// The tall Meridian glass. `bands` are poured from the bottom.
export function tallGlass(p, bands = []) {
  p.ellipse(0, 0, 6, 1.8, 'rgba(220,235,245,.55)').line('M0 0L0 -5', '#dfeaf2', 1.6);
  const step = 22 / 4;
  bands.forEach((colour, i) => {
    const y = -6 - i * step;
    p.path(`M-3.9 ${y}L3.9 ${y}L3.9 ${y - step}L-3.9 ${y - step}Z`, p.linear([[mix(colour, '#fff', 0.35), 0], [colour, 0.45], [mix(colour, '#000', 0.4), 1]], 0, 0, 1, 0));
  });
  p.path('M-4.4 -5L-4.4 -33L4.4 -33L4.4 -5C2 -4 -2 -4 -4.4 -5Z', 'rgba(210,230,245,.16)', { stroke: '#e6f0f8', 'stroke-width': 0.7 }).line('M-2.8 -30L-2.8 -9', '#fff', 0.9, { opacity: 0.8 });
}

export function bottle(p, colour, { shape = 0 } = {}) {
  const outline = ['M-6 0L-6 -20C-6 -26 -2.4 -26 -2.4 -32L-2.4 -40L2.4 -40L2.4 -32C2.4 -26 6 -26 6 -20L6 0Z', 'M-7 0L-7 -16C-7 -24 -2.2 -25 -2.2 -31L-2.2 -38L2.2 -38L2.2 -31C2.2 -25 7 -24 7 -16L7 0Z', 'M-5.4 0L-5.4 -26L-2.4 -31L-2.4 -41L2.4 -41L2.4 -31L5.4 -26L5.4 0Z'][shape];
  p.path(outline, p.linear([[mix(colour, '#fff', 0.45), 0], [colour, 0.35], [mix(colour, '#000', 0.45), 1]], 0, 0, 1, 0), { stroke: mix(colour, '#000', 0.6), 'stroke-width': 0.5 });
  p.rect(-2.8, -43, 5.6, 5, '#1c1418').rect(-5.2, -16, 10.4, 9, '#f2e6c8').line('M-3.4 -13L3.4 -13M-2.6 -10.4L2.6 -10.4', '#6a4a2a', 0.8).line('M-4 -20L-4 -3', '#fff', 0.8, { opacity: 0.6 });
}

// ---- The Nightingale ----

const SILVER = { light: '#fbfdff', mid: '#b8c6d4', dark: '#5a6880', line: '#46546a', beak: '#e8bc5a', perch: BRASS };
const STONES = { ruby: '#d8283c', opal: '#e8f0ea', jade: '#2fa870' };

// Posed as you face her. `head` is -1 left, 0 ahead or 1 right. `wing` names the
// raised one and `tail` is high, level or low. [0, 0] is the top of the perch.
export function nightingale(p, { head = 0, wing = 'none', tail = 'level', stone = null, stones = true, ink = SILVER, stand = true } = {}) {
  const metal = p.linear([[ink.light, 0], [ink.mid, 0.5], [ink.dark, 1]], 0, 0, 1, 1);
  const shade = p.linear([[ink.mid, 0], [ink.dark, 1]], 0, 0, 1, 1);
  const feather = (x, y, angle, long, wide, fill) => {
    const a = (angle * Math.PI) / 180;
    const [dx, dy] = [Math.cos(a), Math.sin(a)];
    const at = (along, out) => `${(x + dx * along - dy * out).toFixed(1)} ${(y + dy * along + dx * out).toFixed(1)}`;
    p.path(`M${at(0, 0)}C${at(long * 0.3, wide)} ${at(long * 0.8, wide)} ${at(long, 0)}C${at(long * 0.8, -wide)} ${at(long * 0.3, -wide)} ${at(0, 0)}Z`, fill, { stroke: ink.line, 'stroke-width': 0.7 });
    p.line(`M${at(long * 0.15, 0)}L${at(long * 0.92, 0)}`, ink.line, 0.6, { opacity: 0.7 });
  };

  if (stand) {
    p.path('M-3 8L3 8L4 50L-4 50Z', p.linear([['#8a5a1c', 0], ['#ffe6a0', 0.35], ['#8a5a1c', 1]], 0, 0, 1, 0)).ellipse(0, 56, 26, 6.4, '#6a4214').ellipse(0, 52, 24, 5.6, ink.perch).ellipse(-5, 51, 13, 2.4, '#ffe9b0', { opacity: 0.8 });
  }
  const fan = [-2, 2, -1, 1, 0];
  if (tail === 'low') fan.forEach((i) => feather(i * 2, -4, 90 - i * 8, 48 - Math.abs(i) * 5, 5, i % 2 ? metal : shade));
  if (tail === 'level') fan.forEach((i) => feather(i * 3, -4, 90 - i * 14, 17, 4, shade));
  if (tail === 'high') fan.forEach((i) => feather(i * 2, -22, -90 + i * 17, 66 - Math.abs(i) * 4, 6, i % 2 ? metal : shade));

  p.rect(-36, 1, 72, 7, ink.perch, { rx: 3 }).rect(-36, 2, 72, 1.8, '#fff2c4', { opacity: 0.75 }).circle(-38, 4.5, 5, ink.perch).circle(38, 4.5, 5, ink.perch);
  if (stones) {
    Object.entries(STONES).forEach(([id, colour], i) => {
      const x = -22 + i * 22;
      if (id === stone) p.glow(x, 5, 22, 22, colour, 1);
      p.circle(x, 4.8, id === stone ? 5.4 : 4.4, colour, { stroke: id === stone ? '#fff6d0' : '#7a5018', 'stroke-width': 1.2 }).circle(x - 1.4, 3.4, 1.2, '#fff', { opacity: 0.8 });
    });
  } else p.path('M0 -2L7 4.6L0 11L-7 4.6Z', '#120e14');

  for (const side of [-1, 1]) {
    if (wing === 'both' || wing === (side < 0 ? 'left' : 'right')) {
      for (let i = 6; i >= 0; i -= 1) feather(side * 12, -34, -90 + side * (4 + i * 14), 68 - i * 6, 6.4, i % 2 ? metal : shade);
      for (let i = 4; i >= 0; i -= 1) feather(side * 11, -34, -84 + side * (6 + i * 17), 32 - i * 2, 6, metal);
    }
  }
  p.path('M0 -48C17 -48 23 -30 19 -14C15 0 7 4 0 4C-7 4 -15 0 -19 -14C-23 -30 -17 -48 0 -48Z', metal, { stroke: ink.line, 'stroke-width': 0.9 });
  p.path('M4 -48C18 -46 23 -30 19 -14C15 0 7 4 2 4C10 -8 12 -30 4 -48Z', ink.dark, { opacity: 0.45 });
  for (let row = 0; row < 5; row += 1) for (let i = 0; i < 4 - (row % 2); i += 1) p.line(`M${-13 + i * 7.2 + (row % 2) * 3.6} ${-38 + row * 7.4}q3.4 4.4 6.8 0`, ink.line, 0.8, { opacity: 0.75 });
  for (const side of [-1, 1]) {
    if (wing === 'both' || wing === (side < 0 ? 'left' : 'right')) continue;
    p.path(`M${side * 12} -42C${side * 27} -36 ${side * 26} -12 ${side * 11} 3C${side * 13} -12 ${side * 9} -26 ${side * 12} -42Z`, side < 0 ? metal : shade, { stroke: ink.line, 'stroke-width': 0.9 });
    p.line(`M${side * 17} -34Q${side * 21} -20 ${side * 14} -4M${side * 14} -34Q${side * 17} -18 ${side * 12} -6`, ink.line, 0.7, { opacity: 0.7 });
  }
  p.line('M-6 3L-7 7M-4 3L-3.4 7M6 3L7 7M4 3L3.4 7', ink.line, 1.6);

  p.path(`M${head * 2 - 5} -62Q${head * -4} -74 ${head * -10 - (head ? 0 : 3)} -73Q${head * 0} -69 ${head * 2 + 5} -62Z`, shade, { stroke: ink.line, 'stroke-width': 0.6 });
  p.circle(head * 2, -54, 12.6, metal, { stroke: ink.line, 'stroke-width': 0.9 });
  if (head) {
    p.path(`M${head * 13} -57.4L${head * 28} -52.4L${head * 13} -50Z`, ink.beak, { stroke: ink.line, 'stroke-width': 0.6 }).line(`M${head * 14} -53.6L${head * 25} -52.4`, ink.line, 0.6);
    p.circle(head * 6, -56, 2.9, '#14121c').circle(head * 6 - 0.9, -57, 0.9, '#fff');
  } else {
    p.path('M-3.4 -54L0 -57L3.4 -54L0 -46Z', ink.beak, { stroke: ink.line, 'stroke-width': 0.6 });
    for (const x of [-5.6, 5.6]) p.circle(x, -56.5, 2.7, '#14121c').circle(x - 0.8, -57.4, 0.8, '#fff');
  }
}

// The Nightingale in five flat inks. As you face it, her head is turned to the
// left, the wing on the right is raised and her tail is low.
export function posterArt(p, w, h) {
  const s = w / 98;
  p.rect(0, 0, w, h, '#f0b04a').group({ transform: `translate(${w / 2} ${h * 0.66})` }, () => {
    for (let i = 0; i < 24; i += 1) p.path(`M0 0L${-9 * s} ${-130 * s}L${9 * s} ${-130 * s}Z`, i % 2 ? '#e8923a' : '#f6d07a', { transform: `rotate(${i * 15})` });
  });
  p.circle(w / 2, h * 0.5, 34 * s, '#f8ecc8').path(`M0 ${h * 0.8}L${w} ${h * 0.8}L${w} ${h}L0 ${h}Z`, '#1c2a5a');
  const ink = { light: '#7ab0d8', mid: '#4a84bc', dark: '#24508c', line: '#14204a', beak: '#d8483a', perch: '#d8483a' };
  p.group({ transform: `translate(${w / 2} ${h * 0.58}) scale(${0.5 * s})` }, () => nightingale(p, { head: -1, wing: 'right', tail: 'low', stones: false, stand: false, ink }));
  p.text(w / 2, h * 0.88, 'VIENNA', '#f8ecc8', 10.5 * s, { 'font-weight': 700, 'letter-spacing': 1.6 * s }).text(w / 2, h * 0.95, 'EXHIBITION', '#f0b04a', 6.6 * s, { 'font-weight': 700, 'letter-spacing': 1.4 * s });
}

// Mother-of-pearl opera glasses, about 60 across.
export function operaGlasses(p) {
  const pearl = p.linear([['#fdf4f8', 0], ['#cfe4ea', 0.35], ['#e8d0e4', 0.7], ['#8a90a8', 1]], 0, 0, 1, 1);
  for (const x of [-14, 14]) {
    p.path(`M${x - 11} -6L${x - 8} -32L${x + 8} -32L${x + 11} -6Z`, pearl, { stroke: '#6a7088', 'stroke-width': 0.8 }).rect(x - 12, -9, 24, 6, BRASS, { rx: 2 }).rect(x - 9, -36, 18, 5, BRASS, { rx: 2 });
    p.ellipse(x, -4, 11, 4.4, '#1c2438').ellipse(x - 3, -5, 5, 1.8, '#8ab0e0', { opacity: 0.8 });
  }
  p.rect(-6, -26, 12, 4, BRASS).rect(-5, -14, 10, 4, BRASS).rect(-3, -30, 6, 22, '#a87a30', { rx: 2 }).circle(0, -28, 4.4, '#e8c46a');
}

// ---- Luggage. [0, 0] is the middle of the foot of each piece. ----

const tornTag = (p, x, y) => p.line(`M${x} ${y}q3 5 1 9`, '#e8d8b0', 0.8).path(`M${x - 1.4} ${y + 9}l5 -1l-.6 3l-1.4 -.6l-1 1.6l-1.6 -.8Z`, '#e8d4a0');
const newTag = (p, x, y) => p.line(`M${x} ${y}q4 5 2 10`, '#e8d8b0', 0.8).path(`M${x - 2} ${y + 10}l8 -1.4l1.4 12l-8 1.4Z`, '#f6e8c0', { stroke: '#8a6a34', 'stroke-width': 0.4 }).line(`M${x} ${y + 14}l5 -.8M${x + 0.6} ${y + 17.4}l5 -.8`, '#4a3a5a', 0.7);

const PIECES = {
  violin(p) {
    const body = 'M-40 -4C-42 -22 -34 -27 -24 -26C-16 -25 -14 -21 -8 -21C-2 -21 2 -25 8 -24C14 -23 16 -18 22 -18L37 -17C42 -16 42 -4 37 -3L22 -2C16 -2 14 2 6 1C0 0 -2 -2 -8 -2C-14 -2 -18 2 -26 1C-34 0 -39 1 -40 -4Z';
    p.path(body, p.linear([['#5a4650', 0], ['#2c2028', 0.4], ['#120c12', 1]]), { stroke: '#0c080c', 'stroke-width': 0.8 });
    p.line('M-38 -8C-30 -5 -18 -5 -8 -8C2 -11 10 -7 20 -8.6L38 -9.6', '#8a7480', 0.8, { opacity: 0.8 }).line('M-36 -20C-30 -24 -22 -23 -16 -21', '#b8a0ac', 1, { opacity: 0.7 });
    for (const x of [-26, 6, 27]) p.rect(x - 2, -11, 4, 5, BRASS, { rx: 1 });
    p.line('M-14 -22C-12 -29 0 -29 2 -23', '#4a2c1c', 2.4);
  },
  carpet(p) {
    p.path('M-27 0C-31 -16 -27 -28 -21 -33L21 -33C27 -28 31 -16 27 0Z', '#b8942e', { stroke: '#4a2c14', 'stroke-width': 0.8 });
    p.clip('M-27 0C-31 -16 -27 -28 -21 -33L21 -33C27 -28 31 -16 27 0Z', () => {
      for (const [x, y, c] of [[-18, -8, '#c43a5a'], [0, -12, '#e07a2a'], [18, -9, '#c43a5a'], [-9, -24, '#7a3a8a'], [10, -25, '#c43a5a'], [-24, -22, '#e07a2a'], [25, -23, '#7a3a8a']]) {
        for (let k = 0; k < 6; k += 1) p.circle(x + Math.cos(k * 1.05) * 4, y + Math.sin(k * 1.05) * 4, 2.8, c);
        p.circle(x, y, 2.6, '#f4d060').path(`M${x + 6} ${y + 3}q5 -1 6 4q-5 1 -6 -4Z`, '#3a7a3a');
      }
      p.path('M6 -34L30 -34L32 2L4 2Z', '#2a1028', { opacity: 0.32 });
    });
    p.path('M-22 -36L22 -36L23 -31L-23 -31Z', '#6a3a1e').line('M-22 -35L22 -35', BRASS, 1.2).path('M-4 -37L4 -37L4 -30L-4 -30Z', BRASS);
    p.line('M-13 -35C-13 -48 13 -48 13 -35', '#5a2e16', 2.8).line('M-13 -36C-13 -47 13 -47 13 -36', '#a86a3a', 0.8);
  },
  hatbox(p) {
    p.clip('M-20 -3C-20 1 20 1 20 -3L20 -27L-20 -27Z', () => {
      for (let i = 0; i < 9; i += 1) p.rect(-20 + i * 4.5, -28, 4.6, 32, i % 2 ? '#f6ecd8' : '#d86a7a');
      p.path('M4 -28L22 -28L22 4L6 4Z', '#3a1028', { opacity: 0.34 });
    });
    p.path('M-21.6 -25C-21.6 -20 21.6 -20 21.6 -25L21.6 -31L-21.6 -31Z', '#f6ecd8').path('M5 -21.6C14 -21.8 21.6 -23 21.6 -25L21.6 -31L5 -31Z', '#8a6a80', { opacity: 0.45 }).ellipse(0, -31, 21.6, 4.6, '#fff8ea', { stroke: '#b05a6a', 'stroke-width': 0.6 });
    p.line('M0 -35C-4 -44 6 -44 2 -35', '#b05a6a', 1.4).rect(-14.4, -16.6, 28.8, 9.6, '#fbf2de');
    p.text(0, -9.6, 'THIS WAY UP', '#2a1a1c', 4, { 'font-family': 'monospace', 'font-weight': 700 }).path('M-17 -8L-17 -14L-19 -14L-16 -18.6L-13 -14L-15 -14L-15 -8Z', '#2a1a1c', { transform: 'translate(-1 1)' });
  },
  crocodile(p) {
    p.rect(-29, -38, 58, 38, p.linear([['#6a9a5a', 0], ['#3c6a3e', 0.45], ['#1c3a26', 1]], 0, 0, 1, 1), { rx: 4, stroke: '#12241a', 'stroke-width': 0.8 });
    for (let row = 0; row < 6; row += 1) for (let i = 0; i < 9; i += 1) p.path(`M${-26 + i * 6 + (row % 2) * 2.4} ${-35 + row * 5.8}q2.4 -1.6 4.6 0q1 2.4 0 4q-2.4 1.4 -4.6 0q-1 -2 0 -4Z`, 'none', { stroke: '#16301e', 'stroke-width': 0.7, opacity: 0.75 });
    p.path('M-27 -37L-6 -37L-18 -1L-27 -1Z', '#fff', { opacity: 0.14 }).line('M-29 -26L29 -26', '#12241a', 1).rect(-19, -28, 6, 5, '#ffe28a', { rx: 1 }).rect(13, -28, 6, 5, '#ffe28a', { rx: 1 });
    p.line('M-9 -38C-9 -47 9 -47 9 -38', '#1c3a26', 3).line('M-9 -38C-9 -46 9 -46 9 -38', '#8abc7a', 0.7);
    // The price ticket nobody took off.
    p.line('M6 -40q8 4 9 12', '#f4ecd8', 0.6).path('M12 -29l7 -1l1.6 9l-7 1.4Z', '#fffdf4', { stroke: '#a8323a', 'stroke-width': 0.6 }).line('M14 -25l5 -.8', '#a8323a', 0.8);
  },
  trunk(p, open = false) {
    if (open) {
      p.path('M-40 -44L40 -44L44 -88L-44 -88Z', '#26324a', { stroke: '#101826', 'stroke-width': 1 }).path('M-36 -47L36 -47L40 -84L-40 -84Z', '#7a1f38').path('M4 -47L36 -47L40 -84L4 -84Z', '#4a0f24', { opacity: 0.6 });
      for (let i = 0; i < 9; i += 1) p.circle(-32 + i * 8, -66 + (i % 2) * 8, 0.9, '#e8a0b0', { opacity: 0.7 });
      p.path('M-40 -44L40 -44L36 -34L-36 -34Z', '#93284a');
      // A hollow the shape of a bird.
      p.path('M-15 -39C-19 -43 -9 -43.4 -4 -42.4C0 -44 6 -43.6 7 -41.4L12 -40.4L7 -39.6C5 -36.4 -4 -36 -9 -37.4L-18 -36Z', '#2a0614');
    }
    p.rect(-41, -45, 82, 45, p.linear([['#3e5072', 0], ['#26344e', 0.5], ['#121a2c', 1]], 0, 0, 1, 1), { stroke: '#0c121e', 'stroke-width': 0.8, ...(open ? { y: -36, height: 36 } : {}) });
    const top = open ? -36 : -45;
    if (!open) p.line('M-41 -33L41 -33', '#0c121e', 1.4).line('M-41 -34L41 -34', '#7a8aa8', 0.6);
    for (const x of [-20, 20]) p.rect(x - 2, top, 4, -top, '#8a5a30').line(`M${x - 1.4} ${top}L${x - 1.4} 0`, '#c89a64', 0.5);
    for (const [x, y, a] of [[-41, top, 0], [41, top, 90], [41, 0, 180], [-41, 0, 270]]) p.path('M0 0L11 0L11 4L4 4L4 11L0 11Z', '#dfe6ee', { transform: `translate(${x} ${y}) rotate(${a})`, stroke: '#5a6474', 'stroke-width': 0.6 });
    // A little of the velvet lining is caught in the lid.
    if (!open) p.path('M-17 -33q3 3.4 6 0q3 3.4 6 0Z', '#93284a');
    if (!open) p.rect(-5, -38, 10, 9, '#cfd8e2', { rx: 1, stroke: '#5a6474', 'stroke-width': 0.6 }).circle(0, -33, 1.4, '#1c2432');
    p.text(0, -17, 'VIENNA', '#f0e6cc', 7, { 'font-family': 'monospace', 'font-weight': 700, 'letter-spacing': 1 }).text(0, -8.6, 'EXHIBITION', '#f0e6cc', 5.6, { 'font-family': 'monospace', 'font-weight': 700, 'letter-spacing': 0.6 });
  },
};

const TAGS = { violin: [2, -22], carpet: [15, -36], hatbox: [16, -26], crocodile: [-9, -39], trunk: [31, -34] };

export function piece(p, id, { open = false, tagged = false } = {}) {
  PIECES[id](p, open);
  (tagged ? newTag : tornTag)(p, ...TAGS[id]);
}

// ---- Other things that turn up twice ----

// The salon clock. It is drawn at a size of 100 across. Without a time, both
// hands hang loose.
export function clockFace(p, { hour = 6, minute = 30 } = {}) {
  p.circle(0, 0, 50, p.linear([['#f6e2a8', 0], [BRASS, 0.4], ['#6a4214', 1]], 0, 0, 1, 1)).circle(0, 0, 44, p.radial([['#fbf6e6', 0], ['#e8dcc0', 0.8], ['#b8a888', 1]], 0.4, 0.35, 0.7));
  for (let i = 0; i < 12; i += 1) p.rect(-1.3, -41, 2.6, i % 3 ? 5 : 9, '#1c2a4a', { transform: `rotate(${i * 30})` });
  for (let i = 0; i < 16; i += 1) p.line(`M0 -11L0 -20`, '#b89a5a', 0.8, { transform: `rotate(${i * 22.5})`, opacity: 0.6 });
  p.path('M-2.4 6L-1.6 -23L0 -27L1.6 -23L2.4 6Z', '#1c2a4a', { transform: `rotate(${(hour + minute / 60) * 30})` }).path('M-1.7 8L-1 -35L0 -38L1 -35L1.7 8Z', '#1c2a4a', { transform: `rotate(${minute * 6})` });
  p.circle(0, 0, 3.4, BRASS).path('M-34 -26C-22 -40 0 -44 16 -38C-4 -36 -20 -26 -30 -12Z', '#fff', { opacity: 0.35 });
}

// A signal lantern with a slot for a coloured glass.
export function signalLamp(p, { glass = null } = {}) {
  p.line('M-9 -40C-9 -56 9 -56 9 -40', '#3a3e48', 2.8).line('M-9.6 -41C-9 -56 8 -56 8.6 -42', '#a8b0bc', 0.9).path('M-7 -40L7 -40L10 -33L-10 -33Z', '#8a5a1c').path('M-12 -33L12 -33L13 -29L-13 -29Z', BRASS);
  p.rect(-12, -29, 24, 26, p.linear([['#5a5e68', 0], ['#2c2e38', 0.5], ['#121218', 1]], 0, 0, 1, 0)).rect(-14, -3, 28, 4, BRASS, { rx: 1 });
  const light = glass ?? '#ffe6a0';
  p.circle(0, -16, 9.4, BRASS).circle(0, -16, 7.6, p.radial([['#ffffff', 0], [light, 0.5], [mix(light, '#5a2a08', 0.5), 1]], 0.42, 0.42, 0.7));
  p.line('M10.4 -28L10.4 -5', '#ffe6a0', 1).line('M12 -28L16 -28L16 -26', '#cfa050', 1.2);
}

// The carriage plan. Red ink shows only where the blue has been taken away.
export function carriagePlan(p, w, h, { read = false } = {}) {
  p.rect(0, 0, w, h, read ? '#a8c8f0' : '#e8e4d4').rect(w * 0.03, h * 0.06, w * 0.94, h * 0.88, 'none', { stroke: read ? '#7a9ac8' : '#5a6a94', 'stroke-width': w * 0.004 });
  const cars = 7;
  const step = (w * 0.88) / cars;
  const ink = read ? '#5a7cb0' : '#3a4a7a';
  for (let i = 0; i < cars; i += 1) {
    const x = w * 0.06 + i * step;
    p.rect(x, h * 0.36, step * 0.92, h * 0.28, 'none', { stroke: ink, 'stroke-width': w * 0.005, rx: 2 });
    p.line(`M${x + step * 0.92} ${h * 0.5}L${x + step} ${h * 0.5}`, ink, w * 0.006);
    for (let k = 1; k < 4; k += 1) p.line(`M${x + (step * 0.92 * k) / 4} ${h * 0.36}L${x + (step * 0.92 * k) / 4} ${h * (k % 2 ? 0.46 : 0.54)}`, ink, w * 0.003);
  }
  if (read) return;
  p.clip(`M0 0H${w}V${h}H0Z`, () => {
    for (let i = -14; i < 40; i += 1) p.line(`M${(i * w) / 26} ${h}L${(i * w) / 26 + h * 0.8} 0M${(i * w) / 26 + h * 0.8} ${h}L${(i * w) / 26} 0`, '#2a5ac8', w * 0.013, { opacity: 0.66 });
  });
}
