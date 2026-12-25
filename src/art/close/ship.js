// Things aboard the Perdita, seen close to.
import { mix } from '../kit.js';
import { AMBER, COPPER, GROW, LULLABY, SLEEPERS, STEEL, frost, ice, lantern, nameOf, sky, sleeper, world } from '../ship-parts.js';

const HAND = "'Bradley Hand', 'Segoe Print', 'Snell Roundhand', cursive";
const PRINT = 'Futura, Avenir, sans-serif';
const TURN = Math.PI * 2;

// A lit surface that fills the view.
function ground(p, colour, kind = 'metal', cx = 0.4, cy = 0.3) {
  p.group({ filter: p.texture(kind) }, () => p.rect(0, 0, 1200, 800, p.radial([[mix(colour, '#fff', 0.26), 0], [colour, 0.5], [mix(colour, '#06060e', 0.66), 1]], cx, cy, 0.85)));
}

// A square of paper with handwriting on it.
function note(p, x, y, w, h, words, { colour = '#f4ead0', ink = '#2f3350', size = 36, turned = 0 } = {}) {
  p.group({ transform: `translate(${x} ${y}) rotate(${turned})` }, () => {
    const [r, b] = [w / 2, h / 2];
    p.rect(-r + 8, -b + 14, w, h, '#05060c', { opacity: 0.5, filter: p.blur(10) });
    p.path(`M${-r} ${-b}L${r} ${-b + 3}L${r - 2} ${b - 30}L${r - 32} ${b}L${-r + 2} ${b - 2}Z`, p.linear([[mix(colour, '#fff', 0.45), 0], [colour, 0.6], [mix(colour, '#6a5030', 0.3), 1]], 0, 0, 1, 1));
    p.path(`M${r - 2} ${b - 30}L${r - 32} ${b}L${r - 27} ${b - 25}Z`, mix(colour, '#6a5030', 0.4));
    words.forEach((line, i) => p.text(0, (i - (words.length - 1) / 2) * size * 1.36 + size * 0.3, line, ink, size, { 'font-family': HAND }));
  });
}

// Twisted string along a path.
function string(p, d, w = 9) {
  p.line(d, '#08060a', w + 4, { opacity: 0.4, transform: 'translate(4 8)' }).line(d, '#8a7650', w).line(d, '#eadfc0', w * 0.72).line(d, '#a08a60', w * 0.72, { 'stroke-dasharray': `${w * 0.35} ${w * 0.9}`, opacity: 0.7 });
}

// Letters set around a ring, each upright to the middle of it.
function around(p, words, r, middle, step, size, colour, font, under = false) {
  [...words].forEach((sign, i) => {
    const turned = middle + (i - (words.length - 1) / 2) * (under ? -step : step);
    p.group({ transform: `rotate(${turned}) translate(0 ${under ? r : -r})` }, () => p.text(0, size * 0.34, sign, colour, size, { 'font-family': font, 'font-weight': under ? 400 : 700 }));
  });
}

// ---- Things that can be carried, each about 340 across and centred on [0, 0] ----

// Two brass collars with a knuckle of glass between them.
function coupler(p, mended = false) {
  const glass = 'M-122 -58C-70 -106 70 -106 122 -58L122 58C70 106 -70 106 -122 58Z';
  for (const side of [-1, 1]) {
    p.path(`M${side * 112} -66L${side * 168} -78L${side * 168} 78L${side * 112} 66Z`, p.linear([['#f4dc9c', 0], ['#b88a3c', 0.35], ['#6a4a1c', 0.8], ['#a87a38', 1]]), { stroke: '#2a1c10', 'stroke-width': 2 });
    for (const at of [126, 140, 154]) p.line(`M${side * at} ${-66 - (at - 112) * 0.2}L${side * at} ${66 + (at - 112) * 0.2}`, '#5a3e18', 2.4, { opacity: 0.6 });
  }
  p.path(glass, mended ? p.radial([['#fffbe6', 0], ['#ffdf90', 0.4], ['#d8903c', 0.8], ['#7a4a28', 1]]) : p.linear([['#eefaff', 0], ['#9cc0d0', 0.4], ['#4a6a80', 0.75], ['#a8ccd8', 1]]), { stroke: '#e6f6fc', 'stroke-width': 2.4 });
  p.clip(glass, () => {
    if (mended) {
      p.path('M-122 -14C-60 -30 40 8 122 -18L122 20C40 40 -60 4 -122 24Z', p.linear([['#fff2b0', 0], ['#e8b03c', 0.5], ['#b87a20', 1]])).line('M-90 -14L-60 14M-30 -10L-10 16M30 2L50 26M76 -6L92 18', '#fff6cc', 2.4, { opacity: 0.7 });
      for (const [x, y, r] of [[-12, -46, 11], [8, -18, 8], [-6, 48, 10]]) p.circle(x, y, r, p.radial([['#ffffff', 0], ['#ffe9c0', 0.5], ['#e0a860', 1]], 0.36, 0.3, 0.7), { opacity: 0.9 });
    } else {
      for (let i = 0; i < 7; i += 1) p.line(`M-122 ${-36 + i * 12}C-60 ${-22 + i * 7} -40 ${-16 + i * 5} -20 ${-14 + i * 5}`, '#dcecf2', 1.6, { opacity: 0.5 });
      p.path('M-24 -100L6 -44L-22 -8L22 30L-2 100L18 100L40 26L0 -10L26 -46L4 -100Z', '#1c3444', { opacity: 0.55 });
      p.line('M-22 -100L8 -44L-20 -8L24 30L0 100M8 -44L58 -66M-20 -8L-70 6M24 30L66 58', '#0a141c', 5).line('M-20 -100L10 -45L-18 -9L26 29L2 100M10 -45L58 -68M-18 -9L-70 4', '#f4fcff', 1.6);
    }
  });
  p.path('M-104 -56C-60 -92 40 -94 92 -68C40 -78 -50 -74 -92 -46Z', '#fff', { opacity: 0.75 }).path('M-90 62C-30 88 50 86 98 60C50 76 -30 78 -90 62Z', '#fff', { opacity: 0.3 });
}

// Gold leaf from a bar of chocolate, smoothed flat again.
function foil(p) {
  const at = (i, j) => [(i - 2.5) * 56 + Math.sin(i * 2.1 + j * 1.7) * 6, (j - 2) * 62 + Math.cos(i * 1.3 + j * 2.4) * 6];
  p.path(`M${at(0, 0).join(' ')}L${at(5, 0).join(' ')}L${at(5, 4).join(' ')}L${at(0, 4).join(' ')}Z`, '#0a0806', { opacity: 0.4, transform: 'translate(7 11)' });
  for (let i = 0; i < 5; i += 1) for (let j = 0; j < 4; j += 1) {
    const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
    p.poly([a, b, c, d], mix('#e6b03a', p.random() < 0.55 ? '#fff6c8' : '#7a4a10', p.random(0.05, 0.32)));
    p.poly([a, b, c], '#fff2b4', { opacity: p.random(0.08, 0.5) });
  }
  for (let i = 0; i < 6; i += 1) p.line(`M${at(i, 0).join(' ')}L${at(i, 2).join(' ')}L${at(i, 4).join(' ')}`, i % 2 ? '#fffbe0' : '#9a6a1c', 1.6, { opacity: 0.7 });
  for (let j = 0; j < 5; j += 1) p.line(`M${at(0, j).join(' ')}L${at(3, j).join(' ')}L${at(5, j).join(' ')}`, j % 2 ? '#fffbe0' : '#9a6a1c', 1.6, { opacity: 0.7 });
}

// Silver tape, with what two people think of it.
function tape(p) {
  p.circle(14, 14, 170, '#5a626e').circle(9, 9, 170, '#7a8490');
  p.path('M150 60C176 110 158 160 170 196L190 186L206 198L222 180C214 120 214 70 170 6Z', p.linear([['#f4f8fa', 0], ['#9aa6b2', 0.6], ['#cfd8de', 1]], 0, 0, 1, 0));
  p.circle(0, 0, 170, p.linear([['#ffffff', 0], ['#c4ced6', 0.32], ['#8a96a2', 0.6], ['#e8eef2', 0.82], ['#8a96a2', 1]], 0, 0, 1, 1), { stroke: '#4a5460', 'stroke-width': 2 });
  for (let r = 104; r < 168; r += 7) p.circle(0, 0, r, 'none', { stroke: r % 2 ? '#ffffff' : '#76828e', 'stroke-width': 0.9, opacity: 0.45 });
  p.circle(0, 0, 96, '#c89a62').circle(0, 0, 96, 'none', { stroke: '#7a5430', 'stroke-width': 3 }).circle(0, 0, 82, '#6a4830').circle(3, 4, 78, '#14121a');
  around(p, 'THE ANSWER', 134, 22, 14.5, 40, '#22242e', PRINT); // The string passes through the gap.
  around(p, 'not always', 134, 0, 9.6, 34, '#2c5a9a', HAND, true);
}

// A red magnet, and what it has picked up on the way.
function magnet(p) {
  const shape = 'M-118 128L-118 -18C-118 -168 118 -168 118 -18L118 128L48 128L48 -18C48 -76 -48 -76 -48 -18L-48 128Z';
  p.path(shape, '#08060a', { opacity: 0.4, transform: 'translate(9 13)' }).path(shape, p.linear([['#ff7a58', 0], ['#dc3424', 0.42], ['#8a1a18', 1]], 0, 0, 1, 0.6), { stroke: '#4a0e10', 'stroke-width': 2.4 });
  for (const side of [-1, 1]) p.path(`M${side * 118} 128L${side * 118} 76L${side * 48} 76L${side * 48} 128Z`, p.linear([['#f8fcff', 0], ['#a8b4be', 0.6], ['#6a7682', 1]], 0, 0, 1, 0.4), { stroke: '#4a5460', 'stroke-width': 2 });
  p.line('M-102 60L-102 -18C-100 -96 -46 -128 12 -128', '#ffd0b8', 9, { opacity: 0.8 }).line('M62 58L62 -20C60 -56 36 -76 8 -82', '#6a1214', 6, { opacity: 0.6 });
  p.group({ transform: 'translate(-92 132) rotate(24)' }, () => p.path('M-6 -30L6 -30L5 44C22 54 22 92 0 96C-22 92 -22 54 -5 44Z', p.linear([['#ffffff', 0], ['#b0bcc6', 0.5], ['#6a7682', 1]], 0, 0, 1, 0), { stroke: '#4a5460', 'stroke-width': 1.6 }).ellipse(0, 72, 9, 14, '#7c8894', { opacity: 0.6 }));
  for (const [x, turned] of [[68, 12], [100, -16]]) p.group({ transform: `translate(${x} 128) rotate(${turned})` }, () => {
    p.path('M-10 0L10 0L10 9L-10 9ZM-4.5 9L4.5 9L3.5 46L0 56L-3.5 46Z', p.linear([['#f4e4b0', 0], ['#b8904a', 0.6], ['#6a4a20', 1]], 0, 0, 1, 0), { stroke: '#4a3418', 'stroke-width': 1.2 });
    for (let i = 0; i < 6; i += 1) p.line(`M-4.6 ${14 + i * 6}L4.4 ${11 + i * 6}`, '#5a3e18', 1.6);
  });
}

function resin(p) {
  p.ellipse(6, 118, 104, 18, '#0a0806', { opacity: 0.35, filter: p.blur(6) });
  p.path('M0 -150C26 -92 108 -30 108 36C108 92 60 128 0 128C-60 128 -108 92 -108 36C-108 -30 -26 -92 0 -150Z', p.radial([['#ffffff', 0], ['#fff4d4', 0.3], ['#f2cf8c', 0.68], ['#b87a34', 1]], 0.4, 0.46, 0.62), { stroke: '#fff6dc', 'stroke-width': 3, opacity: 0.95 });
  p.path('M-62 -10C-84 20 -84 62 -56 88C-66 52 -60 18 -40 -20Z', '#fff', { opacity: 0.85 }).ellipse(44, 74, 34, 16, '#fff8e0', { opacity: 0.6 }).circle(34, 4, 9, '#fff', { opacity: 0.8 }).circle(12, 46, 5, '#fff', { opacity: 0.7 }).circle(-16, 20, 4, '#fff', { opacity: 0.6 });
}

// One lantern in pencil, as Suri drew them.
function sketch(p, x, y, r, awake = true) {
  p.circle(x, y, r * 0.92, p.radial([['#ffffff', 0, 0.9], ['#ffe9b8', 0.45, 0.8], ['#d8c8a8', 1, 0.35]], 0.46, 0.5, 0.55));
  p.group({ transform: `translate(${x} ${y}) scale(${r / 20})` }, () => {
    const pencil = (d, w = 1, more = {}) => p.line(d, '#4a4858', w, { opacity: 0.8, ...more });
    pencil('M-20 1C-20 -14 -9 -20 1 -20C13 -20 20 -10 20 1C20 13 11 20 0 20C-12 20 -19 12 -20 1M-19 -3C-17 -15 -6 -21 3 -19.6C15 -18 21 -6 19 4', 0.9);
    pencil('M-20 1C-18 -1 -14.500 0 -12 3C-12 10 -8 16 -1 20M20 1C18 -1 14.500 0 12 3C12 10 8 16 1 20M-2.500 7.500Q0 10 2.500 7.500', 0.8);
    pencil('M13 6L18 1.5M12.5 10L19 4M10.6 14L17.6 8M7.500 17.500L15.500 11.500', 0.6);
    pencil('M0 -25L0 -30M-15 -20L-18.500 -24M15 -20L18.500 -24M-24 -7L-29 -9M24 -7L29 -9', 0.8, { opacity: 0.5 });
    if (awake) p.circle(-5, 2, 1.9, '#3a3848').circle(5, 2, 1.9, '#3a3848').circle(-5.6, 1.3, 0.6, '#fff').circle(4.4, 1.3, 0.6, '#fff');
    else pencil('M-7.5 2Q-5 4.4 -2.5 2M2.5 2Q5 4.4 7.5 2', 1);
  });
}

const CARRIED = {
  coupler: (p) => coupler(p),
  resin,
  foil,
  tape: (p) => p.group({ transform: 'translate(-14 -8) scale(.9)' }, () => tape(p)),
  magnet: (p) => p.group({ transform: 'translate(0 -28) scale(.96)' }, () => magnet(p)),
  sketchbook: (p) => {
    p.path('M-118 146L-132 -130L104 -152L130 118Z', '#0a0806', { opacity: 0.4, transform: 'translate(9 12)' });
    p.path('M104 -152L130 118L142 112L116 -156Z', '#f4ead0').path('M-118 146L130 118L142 112L-104 142Z', '#cfc0a0');
    p.path('M-118 146L-132 -130L104 -152L130 118Z', p.linear([['#4f86a4', 0], ['#2c5674', 0.6], ['#17324a', 1]], 0, 0, 1, 1), { stroke: '#10202e', 'stroke-width': 2.4 }).path('M-118 146L-132 -130L-102 -133L-88 142Z', '#17283a');
    p.circle(8, -10, 72, '#f2e6c8').line('M-52 106L98 90M-66 -106L78 -119', '#e0b45c', 5);
    sketch(p, 8, -10, 52);
  },
};
const carried = Object.fromEntries(Object.entries(CARRIED).map(([id, draw]) => [`item:${id}`, (p) => p.group({ transform: 'translate(200 200)' }, () => draw(p))]));

// ---- The four beds ----

// Silver leaves pressed together in pairs, like praying hands.
function moonfold(p, open) {
  for (const [x, h, lean] of [[104, 188, -7], [196, 236, -3], [292, 214, 3], [384, 250, 2], [470, 190, 8]]) p.group({ transform: `translate(${x} 292) rotate(${lean})` }, () => {
    p.line('M0 10L0 -44', '#6f8a80', 7);
    const leaf = `M0 -30C-52 ${-h * 0.42} -44 ${-h * 0.8} 0 ${-h}C20 ${-h * 0.8} 24 ${-h * 0.42} 0 -30Z`;
    const vein = Array.from({ length: 6 }, (_, i) => `M-2 ${-h * (0.3 + i * 0.1)}Q-18 ${-h * (0.36 + i * 0.1)} -30 ${-h * (0.44 + i * 0.085)}`).join('');
    for (const side of [1, -1]) p.group({ transform: open ? `rotate(${side * 34} 0 -30) scale(${-side} 1)` : side > 0 ? 'translate(13 2) rotate(5 0 -30) scale(-1 .97)' : 'rotate(-3 0 -30)' }, () => {
      p.path(leaf, p.linear(side > 0 ? [['#8fa6b4', 0], ['#5c7484', 1]] : [['#ffffff', 0], ['#d4e2e8', 0.4], ['#8fa8b4', 1]], 0, 0, 1, 0.5), { stroke: '#6c8492', 'stroke-width': 1.4 });
      p.line(vein, side > 0 ? '#4c6474' : '#9ab0bc', 1.8, { opacity: 0.8 }).line(`M0 -34C-8 ${-h * 0.4} -8 ${-h * 0.75} 0 ${-h + 6}`, side > 0 ? '#4c6474' : '#8aa2ae', 2.4);
    });
  });
}

// A climber that holds on with tight corkscrew tendrils.
function bean(p, open) {
  for (const x of [130, 290, 450]) p.line(`M${x} 304L${x} -20`, '#7a5a34', 11).line(`M${x - 2} 304L${x - 2} -20`, '#c89a5c', 5);
  const curl = (x, y, way, turns) => {
    let d = `M${x} ${y}`;
    for (let i = 0; i <= turns * 14; i += 1) { const a = (i / 14) * TURN; d += `L${(x + way * (12 + i * 0.86 + Math.sin(a) * 10)).toFixed(1)} ${(y - 12 + Math.cos(a) * 12).toFixed(1)}`; }
    p.line(d, '#2f5a2c', 5).line(d, '#a4d86c', 2.8);
  };
  for (const [x, turned] of [[130, 0], [290, 1], [450, 0]]) {
    let d = `M${x} 304`;
    for (let j = 1; j <= 8; j += 1) d += `Q${x + ((j + turned) % 2 ? 34 : -34)} ${304 - j * 40 + 20} ${x} ${304 - j * 40}`;
    p.line(d, '#2f5a2c', 10).line(d, '#6fa04c', 6);
    for (let j = 1; j < 8; j += 1) {
      const side = (j + turned) % 2 ? 1 : -1;
      const y = 304 - j * 40;
      const s = open ? 1.25 : 0.8;
      p.path(`M${x} ${y}C${x + side * 22 * s} ${y - 40 * s} ${x + side * 58 * s} ${y - 32 * s} ${x + side * 66 * s} ${y - 2}C${x + side * 46 * s} ${y + 16 * s} ${x + side * 16 * s} ${y + 14 * s} ${x} ${y}Z`, p.linear([['#a8d470', 0], ['#4f8238', 1]]), { stroke: '#2f5a2c', 'stroke-width': 1.4 }).line(`M${x} ${y}Q${x + side * 30 * s} ${y - 12 * s} ${x + side * 62 * s} ${y - 3}`, '#dcf0a8', 1.8, { opacity: 0.7 });
    }
  }
  for (const [x, y, way, turns] of [[146, 222, 1, 5], [146, 92, 1, 5], [306, 168, 1, 5], [274, 116, -1, 5], [434, 236, -1, 5], [434, 72, -1, 5], [116, 158, -1, 4], [466, 150, 1, 4]]) curl(x, y, way, turns);
}

// A low cushion with a bead of water on every tip.
function dewmoss(p, open) {
  const high = (x) => Math.max(0, 1 - ((x - 282) / 262) ** 2) ** 0.6 * (open ? 172 : 140) + Math.sin(x / 34) * 8;
  let d = 'M18 304';
  for (let x = 20; x <= 544; x += 12) d += `L${x} ${(296 - high(x)).toFixed(1)}`;
  p.path(`${d}L546 304Z`, p.linear([['#8cc070', 0], ['#3f7044', 0.6], ['#1c3a28', 1]]));
  const bead = p.radial([['#ffffff', 0], ['#dff4ff', 0.35], ['#7fb8d4', 0.8], ['#e8faff', 1]], 0.36, 0.3, 0.75);
  const tips = Array.from({ length: 170 }, () => { const x = p.random(34, 530); return [x, 296 - high(x) * p.random(0.12, 1.02)]; }).sort((a, b) => a[1] - b[1]);
  p.line(tips.map(([x, y]) => `M${x.toFixed(1)} ${(y + 22).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}M${(x - 6).toFixed(1)} ${(y + 18).toFixed(1)}L${x.toFixed(1)} ${(y + 8).toFixed(1)}L${(x + 6).toFixed(1)} ${(y + 17).toFixed(1)}`).join(''), '#b4dc8c', 2.4, { opacity: 0.8 });
  for (const [x, y] of tips) p.circle(x, y - 4, p.random(4.6, 7.4), bead);
}

// Red stalks, and a dust in the air that makes you sneeze.
function pepperstem(p, open) {
  const stalks = [[70, 214, -20], [134, 268, 8], [196, 236, -14], [262, 290, 4], [330, 250, 18], [396, 282, -8], [462, 226, 14], [512, 190, 26]];
  stalks.forEach(([x, h, lean], i) => {
    const at = (t) => [x + lean * t * t, 304 - h * t];
    p.line(`M${x} 304Q${x} ${304 - h * 0.5} ${x + lean} ${304 - h}`, '#6a1418', 19).line(`M${x} 304Q${x} ${304 - h * 0.5} ${x + lean} ${304 - h}`, '#d23a32', 15).line(`M${x - 4} 304Q${x - 4} ${304 - h * 0.5} ${x + lean - 3} ${304 - h}`, '#ff9478', 3.6);
    for (const t of [0.24, 0.46, 0.68, 0.88]) {
      const [jx, jy] = at(t);
      p.line(`M${jx - 9} ${jy}Q${jx} ${jy + 6} ${jx + 9} ${jy}`, '#7a1a1c', 3);
      const side = (i + Math.round(t * 10)) % 2 ? 1 : -1;
      p.path(open ? `M${jx} ${jy}C${jx + side * 20} ${jy - 32} ${jx + side * 54} ${jy - 34} ${jx + side * 66} ${jy - 14}C${jx + side * 44} ${jy + 8} ${jx + side * 20} ${jy + 8} ${jx} ${jy}Z` : `M${jx} ${jy}C${jx + side * 26} ${jy - 2} ${jx + side * 28} ${jy + 22} ${jx + side * 14} ${jy + 32}C${jx + side * 6} ${jy + 22} ${jx + side * 12} ${jy + 10} ${jx} ${jy}Z`, p.linear([['#a8bc58', 0], ['#4f6a2c', 1]]), { stroke: '#38501e', 'stroke-width': 1.4 });
    }
  });
  if (open) p.glow(280, 150, 80, 80, '#fff0c0', 0.9).group({ transform: 'translate(278 156) scale(.2)' }, () => resin(p));
  for (let i = 0; i < 60; i += 1) p.circle(p.random(30, 540), p.random(-30, 240), p.random(1.2, 3.4), i % 3 ? '#ffb46a' : '#ffe0a0', { opacity: p.random(0.3, 0.8) });
}

function planting(p, open) {
  p.rect(0, 0, 1200, 800, '#0a1614');
  [moonfold, bean, dewmoss, pepperstem].forEach((plant, i) => {
    const [x, y, w, h] = [18 + (i % 2) * 588, 18 + Math.floor(i / 2) * 388, 576, 376];
    p.clip(`M${x} ${y}h${w}v${h}h${-w}Z`, () => {
      p.rect(x, y, w, h, p.radial([['#5a8478', 0], ['#2c4e48', 0.5], ['#10221f', 1]], 0.4, 0.1, 0.95));
      p.group({ transform: `translate(${x + 6} ${y})` }, () => {
        if (open) p.beam([[150, -30], [430, -30], [560, 330], [10, 330]], GROW[i], 0.5, 18).glow(290, 0, 420, 260, GROW[i], 0.85);
        p.ellipse(284, 306, 330, 34, '#3a281e');
        plant(p, open);
        for (let j = 0; j < 46; j += 1) p.ellipse(p.random(0, 568), p.random(298, 326), p.random(4, 11), p.random(3, 6), mix('#4a3224', p.random() < 0.5 ? '#000' : '#a87a50', p.random(0, 0.4)));
      });
      // The rail of the bed, with its number. The plant's own label has gone.
      p.rect(x, y + 322, w, 54, p.linear([['#e0d4ae', 0], ['#a89c78', 0.3], ['#6a6248', 1]])).line(`M${x} ${y + 323}h${w}`, '#fff8dc', 2);
      p.text(x + 52, y + 361, i + 1, '#3a3a30', 38, { 'font-family': PRINT, 'font-weight': 700 }).rect(x + 200, y + 333, 176, 34, '#eee6cc', { rx: 5, stroke: '#7a7258', 'stroke-width': 1.6 }).line(`M${x + 224} ${y + 352}q12 -8 24 0t22 -2M${x + 292} ${y + 354}q16 -6 26 -2`, '#a8a898', 2.4, { opacity: 0.6 });
    });
  });
  p.vignette('#030b0c', 0.6);
}

// ---- Outside ----

// Looking back along the hull. `tones` gives the lanterns their colours, once
// they have something to say; until then one small one turns gold.
function hull(p, tones = null) {
  sky(p, 0, 0, 1200, 800, { count: 220 });
  world(p, 1010, 150, 190);
  ice(p, -60, 250, 1320, { bow: 60, spread: 100, count: 130, size: 30 });
  p.path('M-120 800C160 560 420 366 600 340C780 366 1040 560 1320 800Z', p.linear([['#9cb0c8', 0], ['#54647e', 0.3], ['#232c42', 1]]));
  for (let i = -6; i <= 6; i += 1) p.line(`M${600 + i * 11} ${342 + Math.abs(i) * 2.4}Q${600 + i * 46} 480 ${600 + i * 128} 800`, '#141c2e', 2, { opacity: 0.8 });
  for (const [y, rx, ry] of [[372, 74, 8], [420, 150, 18], [492, 260, 32], [596, 408, 52], [740, 600, 82]]) p.line(`M${600 - rx} ${y + ry}Q600 ${y - ry} ${600 + rx} ${y + ry}`, '#141c2e', 2, { opacity: 0.7 });
  p.line('M600 340L600 236M600 262L572 246M600 262L628 246M600 286L580 274M600 286L620 274', '#c8d8e8', 4).circle(600, 232, 6, '#ffe9c0');
  const [low, high] = [360, 770];
  const crowd = Array.from({ length: 150 }, () => {
    const near = p.random() ** 0.8;
    const y = low + near * (high - low);
    return { x: 600 + p.random(-1, 1) * (44 + near ** 1.25 * 640), y, r: 3 + near ** 1.5 * 46 * p.random(0.55, 1), near };
  });
  // Every so often a small one is tucked beneath a larger one.
  const large = crowd.filter(({ r, x }) => r > 24 && x > 40 && x < 1160);
  crowd.push(...large.map(({ x, y, r, near }, i) => ({ x: x + (i % 2 ? 0.75 : -0.75) * r, y: y + r * 0.7, r: r * 0.42, near })));
  const seen = { x: 742, y: 612, r: 34, awake: true, tone: '#ffcf4a' };
  crowd.filter(({ x, y, r }) => Math.hypot(x - seen.x, y - seen.y) > r + seen.r * 0.7).concat(seen).sort((a, b) => a.y + a.r - b.y - b.r).forEach((one, i) => {
    lantern(p, one.x, one.y, one.r, { tone: tones ? tones[i % tones.length] : one.tone, bright: one.r > 12 ? 0.42 : 0.6, awake: one.awake || (tones && i % 5 === 0) });
  });
}

// The padded frame of the listening room's window, and your breath on it.
function pressed(p) {
  p.ellipse(330, 640, 210, 130, p.radial([['#e8f4ff', 0, 0.26], ['#e8f4ff', 0.7, 0.12], ['#e8f4ff', 1, 0]])).path('M160 0L330 0L60 800L-60 800Z', '#fff', { opacity: 0.05 });
  p.path('M0 0H1200V800H0ZM62 46C48 46 40 56 40 70L40 736C40 750 48 758 62 758L1138 758C1152 758 1160 750 1160 736L1160 70C1160 56 1152 46 1138 46Z', p.linear([['#c8a27a', 0], ['#7a5648', 0.6], ['#3a2836', 1]]), { 'fill-rule': 'evenodd' });
  p.path('M62 46C48 46 40 56 40 70L40 736C40 750 48 758 62 758L1138 758C1152 758 1160 750 1160 736L1160 70C1160 56 1152 46 1138 46Z', 'none', { stroke: '#2a1c28', 'stroke-width': 7 });
}

// Pell's chart, with the course drawn in.
const STARS = { perdita: ['Perdita', 40, 150], lamplighter: ['Lamplighter', 130, 60, '#7fb4ff'], ember: ['Ember Gate', 170, 190], nan: ['Old Nan', 260, 40], thistle: ['Thistle', 285, 145, '#ffd24c'], sisters: ['Two Sisters', 380, 230], saltglass: ['Saltglass', 410, 95, '#7fb4ff'], harbour: ['Harbour', 540, 150, '#ffd24c'] };

const memory = (p, mended) => {
  ground(p, '#3a3644', 'metal', 0.5, 0.45);
  p.rect(0, 170, 1200, 460, p.linear([['#0c0a12', 0], ['#1e1a26', 0.5], ['#0c0a12', 1]]));
  for (const y of [150, 634]) { p.rect(0, y, 1200, 22, p.linear([['#c8b080', 0], ['#5a4628', 1]])); for (let x = 60; x < 1200; x += 180) p.circle(x, y + 11, 7, '#3a2c1c').circle(x - 1.6, y + 9, 2.4, '#fff2cc'); }
  const colours = ['#ffd890', '#a8e8f0', '#ffe8c0', '#8fd0e8', '#ffc870', '#c8f0f0', '#ffdca0'];
  p.glow(170, 400, 420, 260, '#ffdf9c', 0.6);
  if (mended) p.glow(1030, 400, 420, 260, '#ffdf9c', 0.6);
  for (let i = 0; i < 21; i += 1) for (const side of [-1, 1]) {
    const lit = side < 0 || mended;
    const [out, near] = [(i - 10) * 20 + p.random(-6, 6), (i - 10) * 6];
    const d = `M${600 + side * 640} ${400 + out}C${600 + side * 470} ${400 + out + p.random(-24, 24)} ${600 + side * 330} ${400 + near * 1.6} ${600 + side * 158} ${400 + near}`;
    const colour = colours[i % 7];
    p.line(d, lit ? mix(colour, '#6a3c18', 0.35) : '#2c2e3a', 7).line(d, lit ? colour : '#565a68', 3.2);
    if (lit) p.circle(600 + side * p.random(240, 560), 400 + p.random(-120, 120), p.random(2, 5), '#fffbe8', { opacity: 0.8 });
  }
  if (mended) p.glow(600, 400, 420, 320, '#ffe2a0', 0.95);
  else p.glow(600, 400, 250, 190, '#8fc4dc', 0.3);
  p.group({ transform: 'translate(600 400) scale(1.42)' }, () => coupler(p, mended));
  p.vignette('#050409', 0.85);
};

export default {
  ...carried,

  'beacon-note': (p, see) => {
    ground(p, '#a04e36');
    p.rect(0, 0, 1200, 74, '#1e181e');
    for (let x = -40; x < 1240; x += 104) p.path(`M${x} 74L${x + 50} 0L${x + 102} 0L${x + 52} 74Z`, '#f0c03c');
    p.rect(120, 122, 440, 620, '#4a2018', { rx: 46 }).rect(128, 132, 424, 604, p.linear([['#17121a', 0], ['#332730', 1]]), { rx: 40 });
    p.rect(310, 178, 60, 500, '#060409', { rx: 30 }).line('M370 206L370 650', '#5a4a52', 3);
    for (let i = 0; i < 9; i += 1) p.line(`M400 ${208 + i * 51}h${i === 8 ? 44 : 24}`, i === 8 ? '#fff0c8' : '#a8949a', i === 8 ? 6 : 3);
    p.text(484, 632, '0', '#fff0c8', 58, { 'font-family': PRINT, 'font-weight': 700 });
    for (const x of [178, 502]) p.circle(x, 540, 17, p.radial([['#f4f8fa', 0], [STEEL, 0.5], ['#3a424c', 1]], 0.36, 0.3, 0.75));
    p.path('M322 600L358 600L372 668L308 668Z', STEEL);
    string(p, 'M178 540C240 566 300 640 340 640C380 640 440 566 502 540M178 540C236 590 300 666 340 664C384 662 446 590 502 540');
    p.circle(340, 618, 72, '#08060a', { opacity: 0.4, transform: 'translate(8 14)' }).circle(340, 612, 70, p.radial([['#fffaf0', 0], ['#e8dcc0', 0.45], ['#9a8460', 1]], 0.36, 0.3, 0.75));
    // A neat bow. It was not tied in a panic.
    string(p, 'M276 580C300 566 380 566 404 580');
    string(p, 'M340 570C300 500 214 494 222 536C230 572 306 580 340 570C374 580 450 572 458 536C466 494 380 500 340 570');
    string(p, 'M340 570C322 610 300 640 292 690M340 570C420 470 540 330 636 268');
    p.ellipse(340, 570, 20, 16, '#d8c89c').line('M326 564L352 578M330 578L352 562', '#8a7650', 3);
    note(p, 866, 444, 500, 440, ['Beacon stays at', 'ZERO', 'until we know what', 'it is attracting.', 'Imara'], { size: 46, turned: 3 });
    p.circle(648, 262, 11, '#3a2018').circle(648, 262, 11, 'none', { stroke: '#c8b080', 'stroke-width': 4 });
    if (!see.solved('coldstart')) frost(p, [0, 806], [1200, 806], 40, -90, { size: 130, opacity: 0.5, width: 1.3 });
    p.vignette('#0c0406', 0.8);
  },

  'juno-drawer': (p) => {
    ground(p, '#8fa2b0');
    p.path('M130 40L1070 40L1160 690L40 690Z', '#1a2430').path('M150 58L1050 58L1132 676L68 676Z', p.linear([['#22404e', 0], ['#3c6a78', 1]]));
    for (let i = 1; i < 9; i += 1) p.line(`M${150 + i * 100} 58L${68 + i * 118} 676`, '#2a4c5a', 2, { opacity: 0.6 });
    for (const y of [140, 240, 356, 500]) p.line(`M${150 - (y - 58) * 0.13} ${y}L${1050 + (y - 58) * 0.13} ${y}`, '#2a4c5a', 2, { opacity: 0.6 });
    p.rect(0, 690, 1200, 110, p.linear([['#dfe8ec', 0], ['#90a2ae', 0.3], ['#5a6c7a', 1]])).rect(480, 726, 240, 30, '#2a3846', { rx: 15 }).rect(486, 726, 228, 9, '#c8d6de', { rx: 5 });
    // The stethoscope.
    const tube = 'M214 330C150 420 170 560 270 560C370 560 356 440 290 400C240 372 236 300 262 250M262 250C280 200 236 150 190 130M262 250C290 200 340 170 372 140';
    p.line(tube, '#06080c', 20, { opacity: 0.4, transform: 'translate(6 10)' }).line(tube, '#22242e', 16).line(tube, '#6a7080', 4, { transform: 'translate(-3 -3)' });
    for (const [x, y] of [[188, 128], [374, 138]]) p.circle(x, y, 13, '#3a3e4a').circle(x - 3, y - 4, 4, '#a8b0bc');
    p.circle(214, 330, 42, '#06080c', { opacity: 0.4, transform: 'translate(6 9)' }).circle(214, 330, 40, p.radial([['#ffffff', 0], ['#c0ccd4', 0.5], ['#5a6874', 1]], 0.36, 0.3, 0.75)).circle(214, 330, 27, '#e8eef0', { stroke: '#8a98a2', 'stroke-width': 3 });
    // The joke book.
    p.group({ transform: 'translate(520 218) rotate(-7)' }, () => {
      p.rect(-102, -128, 214, 272, '#06080c', { opacity: 0.45, filter: p.blur(7) }).rect(-100, -134, 212, 268, '#efe4c8', { rx: 3 }).rect(-106, -138, 206, 266, p.linear([['#f0705a', 0], ['#c03a34', 0.6], ['#7a1e24', 1]], 0, 0, 1, 1), { rx: 5 }).rect(-106, -138, 22, 266, '#7a1e24', { rx: 4 });
      p.text(8, -64, 'JOKES', '#fff0c8', 44, { 'font-family': PRINT, 'font-weight': 700, 'letter-spacing': 3 });
      p.path('M-44 26C-44 -12 60 -12 60 26C60 58 24 62 8 62L-14 84L-10 60C-32 56 -44 46 -44 26Z', '#fff0c8').text(8, 40, 'HA!', '#c03a34', 34, { 'font-family': PRINT, 'font-weight': 700 });
    });
    // The wrapper, long empty, and the foil that was inside it.
    p.group({ transform: 'translate(808 160) rotate(5)' }, () => {
      p.rect(-190, -46, 390, 100, '#06080c', { opacity: 0.45, filter: p.blur(7) }).path('M-196 -50L188 -50L198 -36L186 -22L198 -6L186 10L198 26L188 50L-196 50Z', p.linear([['#fbf6ea', 0], ['#e4d8c0', 0.7], ['#b8a888', 1]])).path('M188 -50L198 -36L186 -22L198 -6L186 10L198 26L188 50L166 40L166 -40Z', '#5a3a28');
      p.rect(-196, -50, 60, 100, '#c8402e').rect(-172, -26, 12, 52, '#fff').rect(-192, -6, 52, 12, '#fff');
      p.text(16, 10, 'MEDICAL SUPPLIES', '#3a2a34', 27, { 'font-family': PRINT, 'font-weight': 700 });
    });
    p.glow(560, 510, 300, 220, '#ffd668', 0.6);
    p.group({ transform: 'translate(560 508) rotate(-4) scale(1.02)' }, () => foil(p));
    note(p, 900, 454, 400, 330, ['Real gold leaf.', 'Conducts beautifully.', 'Dov, this is NOT', 'for repairs.'], { size: 38, turned: 4 });
    p.vignette('#04080e', 0.8);
  },

  beds: (p, see) => planting(p, see.solved('garden')),

  'sketchbook-item': (p) => {
    ground(p, '#8a6640', 'wood');
    // Seed trays along the back of the bench.
    for (const x of [-20, 420, 860]) { p.rect(x, 0, 410, 92, p.linear([['#2a1e18', 0], ['#3f5a4c', 0.5], ['#22382e', 1]]), { rx: 8 }); for (let i = 0; i < 9; i += 1) p.line(`M${x + 34 + i * 42} 46C${x + 30 + i * 42} 30 ${x + 38 + i * 42} 16 ${x + 34 + i * 42} -4`, '#7aa850', 5).path(`M${x + 34 + i * 42} 26q-24 -18 -28 0q12 14 28 0q24 -18 28 0q-12 14 -28 0Z`, i % 2 ? '#a8d070' : '#7ab058'); }
    p.path('M60 160C260 122 480 128 600 164C720 128 940 122 1140 160L1160 744C940 712 720 722 600 756C480 722 260 712 40 744Z', '#0a0604', { opacity: 0.5, filter: p.blur(12), transform: 'translate(8 16)' });
    p.path('M52 154C260 118 480 122 600 158C720 122 940 118 1148 154L1168 740C940 708 720 718 600 752C480 718 260 708 32 740Z', '#24465e');
    p.path('M72 146C270 112 480 116 600 152L600 734C480 700 260 694 54 722Z', p.linear([['#fbf4de', 0], ['#f2e6c8', 0.8], ['#b8a47c', 1]], 0, 0, 1, 0)).path('M1128 146C930 112 720 116 600 152L600 734C720 700 940 694 1146 722Z', p.linear([['#c4b088', 0], ['#f6ecd2', 0.16], ['#fbf4de', 1]], 0, 0, 1, 0));
    for (const [x, y, r, awake] of [[214, 300, 96, true], [430, 254, 58, false], [416, 432, 78, true], [196, 520, 60, false], [340, 590, 42, true], [494, 580, 34, false]]) sketch(p, x, y, r, awake);
    p.line('M322 330C340 344 346 360 344 378M330 372L344 380L354 366', '#6a6878', 3).text(246, 442, 'lanterns', '#3a4a7a', 38, { 'font-family': HAND, transform: 'rotate(-5 246 442)' });
    p.text(868, 214, 'They talk in colours!', '#3a4a7a', 44, { 'font-family': HAND, transform: 'rotate(-2 868 214)' });
    ['WHO', 'DO', 'WHERE', 'FEELS'].forEach((word, i) => {
      const x = 690 + i * 122;
      p.ellipse(x, 312, 52, 44, 'none', { stroke: '#4a4858', 'stroke-width': 2.6, transform: `rotate(${i * 7 - 10} ${x} 312)` }).text(x, 322, word, '#2f3350', 23, { 'font-family': HAND, 'font-weight': 700 });
      if (i < 3) p.line(`M${x + 54} 312L${x + 68} 312M${x + 61} 306L${x + 69} 312L${x + 61} 318`, '#4a4858', 3);
    });
    p.text(868, 412, 'To help them leave:', '#3a4a7a', 36, { 'font-family': HAND });
    sketch(p, 720, 500, 46);
    p.line('M784 500L838 500M826 490L840 500L826 510', '#4a4858', 3.4);
    // The lullaby, and then the hull lamps put out at once.
    p.line('M868 478L868 524M868 478L894 470L894 516M930 486L930 520', '#4a4858', 3.4).ellipse(859, 526, 10, 7, '#4a4858').ellipse(885, 518, 10, 7, '#4a4858').ellipse(921, 522, 10, 7, '#4a4858').line('M958 500L1006 500M994 490L1008 500L994 510', '#4a4858', 3.4);
    p.path('M1046 526L1046 492C1046 464 1096 464 1096 492L1096 526Z', '#5a5868', { stroke: '#3a3848', 'stroke-width': 3 }).line('M1034 528L1108 528M1030 458L1110 542', '#3a3848', 4);
    p.text(782, 590, 'lullaby', '#3a4a7a', 32, { 'font-family': HAND }).text(1000, 590, 'dim the lamps', '#3a4a7a', 32, { 'font-family': HAND }).text(880, 652, 'IMMEDIATELY!', '#c0483a', 42, { 'font-family': HAND, 'font-weight': 700, transform: 'rotate(-3 880 652)' });
    p.line('M752 666C840 656 940 656 1008 652', '#c0483a', 4);
    p.group({ transform: 'translate(1010 724) rotate(-8)' }, () => p.rect(-150, -8, 290, 20, '#06040a', { opacity: 0.4 }).rect(-150, -14, 250, 20, p.linear([['#f0c050', 0], ['#c08a28', 1]])).path('M100 -14L140 -4L100 6Z', '#e8d0a8').path('M128 -7L140 -4L128 -1Z', '#3a3848').rect(-166, -14, 22, 20, '#d87a6a', { rx: 5 }));
    p.vignette('#0c0604', 0.7);
  },

  'coupler-item': (p) => memory(p, false),

  'tape-item': (p) => {
    ground(p, '#8a6a48', 'metal', 0.6, 0.2);
    for (const [y, r, c] of [[96, 46, COPPER], [180, 26, '#5a8088'], [236, 20, '#a88c44']]) p.rect(0, y - r, 1200, r * 2, p.linear([[mix(c, '#fff', 0.4), 0], [c, 0.4], [mix(c, '#0a060a', 0.7), 1]]), { filter: p.blur(3) });
    p.glow(860, 130, 520, 360, '#ffc47a', 0.6);
    p.circle(626, 500, 262, '#05040a', { opacity: 0.4, filter: p.blur(24) });
    string(p, 'M596 -10L596 262', 12);
    p.group({ transform: 'translate(600 440) scale(1.5)' }, () => tape(p));
    string(p, 'M596 262C566 280 560 300 566 330M596 262C624 282 632 304 624 334', 12);
    p.vignette('#0a0608', 0.85);
  },

  'magnet-item': (p) => {
    ground(p, '#8f5f3a', 'wood');
    for (const x of [-40, 612]) p.rect(x, 48, 628, 704, p.linear([['#b07a4a', 0], ['#8f5f3a', 0.5], ['#5a3822', 1]], 0, 0, 1, 1), { rx: 10, stroke: '#2a180e', 'stroke-width': 5, filter: p.texture('wood') }).rect(x + 56, 108, 516, 584, 'none', { rx: 8, stroke: '#5a3822', 'stroke-width': 6 }).rect(x + 61, 113, 506, 574, 'none', { rx: 8, stroke: '#d8a470', 'stroke-width': 2, opacity: 0.6 });
    p.rect(588, 48, 24, 704, '#140a08');
    for (const x of [470, 700]) p.rect(x + 6, 318, 30, 176, '#08040a', { rx: 14, opacity: 0.4 }).rect(x, 308, 30, 176, p.linear([['#f4f8fa', 0], ['#a0acb6', 0.5], ['#4a5460', 1]], 0, 0, 1, 0), { rx: 14 });
    p.group({ transform: 'translate(600 392) scale(1.72)' }, () => magnet(p));
    p.vignette('#0a0406', 0.85);
  },

  window: (p) => { hull(p); pressed(p); p.vignette('#060410', 0.6); },

  // The voice panel. The light moves as if it were trying to remember a word.
  wren: (p, see) => {
    const mended = see.solved('splice');
    ground(p, '#c0ae8c', 'cloth', 0.4, 0.2);
    p.rect(0, 706, 1200, 30, p.linear([['#f0b080', 0], [COPPER, 0.4], ['#5a2c1c', 1]])).rect(84, 74, 1040, 600, '#2a2020', { rx: 96, opacity: 0.5, filter: p.blur(10) });
    p.rect(80, 58, 1040, 600, p.linear([['#6a5a5c', 0], ['#3a3034', 0.12], ['#241c22', 1]]), { rx: 92, stroke: '#1a1216', 'stroke-width': 5 }).rect(128, 104, 944, 392, p.radial([['#2c4248', 0], ['#142026', 0.55], ['#080c12', 1]], 0.26, 0.5, 0.8), { rx: 66, stroke: '#0a080c', 'stroke-width': 6 });
    p.glow(340, 300, 420, 330, AMBER, 0.85);
    for (const [r, o] of [[148, 0.35], [126, 0.6], [108, 0.9]]) p.circle(340, 300, r, 'none', { stroke: '#c07a34', 'stroke-width': 4, opacity: o });
    p.circle(340, 300, 92, p.radial([['#fffdf0', 0], ['#ffe09a', 0.3], ['#ffb040', 0.62], ['#b8541c', 1]], 0.46, 0.44, 0.58)).ellipse(312, 262, 30, 18, '#fff', { opacity: 0.6, transform: 'rotate(-28 312 262)' });
    let wave = '';
    for (let i = 0; i <= 150; i += 1) {
      const t = i / 150;
      const quiet = !mended && ((t > 0.3 && t < 0.42) || (t > 0.7 && t < 0.78)); // Pauses in unusual places.
      const y = quiet ? 0 : Math.sin(i * 0.62) * 74 * Math.sin(Math.PI * t) * (0.6 + 0.4 * Math.sin(i * 0.17));
      wave += `${i ? 'L' : 'M'}${(540 + t * 480).toFixed(1)} ${(300 + y).toFixed(1)}`;
    }
    p.line('M540 300L1020 300', '#6a4a2c', 2, { opacity: 0.6 }).line(wave, '#ff9c3a', 12, { opacity: 0.3, filter: p.blur(5) }).line(wave, '#ffcf80', 5).line(wave, '#fff8e0', 1.8);
    p.path('M190 120L560 120L380 480L150 480C136 440 132 180 190 120Z', '#fff', { opacity: 0.05 });
    let holes = '';
    for (let row = 0; row < 4; row += 1) for (let i = 0; i < 26; i += 1) holes += `M${190 + i * 17 + (row % 2) * 8} ${540 + row * 20}h.1`;
    p.line(holes, '#0a070a', 10).line(holes, '#6a5a5c', 3, { transform: 'translate(0 5)', opacity: 0.6 });
    p.text(926, 592, 'WREN', '#f0d098', 58, { 'font-family': PRINT, 'font-weight': 700, 'letter-spacing': 14 });
    for (let i = 0; i < 3; i += 1) p.glow(676 + i * 32, 570, 40, 40, AMBER, 0.6).rect(666 + i * 32, 548, 20, 44, p.linear([['#fff0c0', 0], ['#ffb040', 1]]), { rx: 6 });
    p.vignette('#0c0608', 0.75);
  },

  // ---- What each puzzle comes to ----

  coldstart: (p) => {
    ground(p, '#93a4b0');
    p.glow(600, 100, 900, 420, '#ffd49a', 0.6);
    [['AIR', 6], ['HEAT', 3], ['DOORS', 2], ['WREN', 3], ['BEACON', 0]].forEach(([name, units], i) => {
      const [x, y] = [[220, 230], [600, 230], [980, 230], [380, 590], [760, 590]][i];
      p.circle(x + 6, y + 10, 142, '#0a1018', { opacity: 0.4, filter: p.blur(9) }).circle(x, y, 140, p.linear([['#f0f6f8', 0], [STEEL, 0.5], ['#3a4450', 1]])).circle(x, y, 122, p.radial([['#fff8e4', 0], ['#f0e2bc', 0.7], ['#b8a478', 1]], 0.4, 0.34, 0.75));
      for (let tick = 0; tick <= 8; tick += 1) {
        const a = -2 + tick * 0.5;
        const at = (r) => `${(x + Math.sin(a) * r).toFixed(1)} ${(y - Math.cos(a) * r).toFixed(1)}`;
        p.line(`M${at(104)}L${at(116)}`, '#4a3c30', 4).text(x + Math.sin(a) * 86, y - Math.cos(a) * 86 + 9, tick, tick === units ? '#c8402a' : '#4a3c30', tick === units ? 32 : 24, { 'font-family': PRINT, 'font-weight': tick === units ? 700 : 400 });
      }
      const a = -2 + units * 0.5;
      p.line(`M${x - Math.sin(a) * 26} ${y + Math.cos(a) * 26}L${(x + Math.sin(a) * 64).toFixed(1)} ${(y - Math.cos(a) * 64).toFixed(1)}`, '#c8402a', 9).circle(x, y, 15, '#3a2a24').circle(x - 4, y - 5, 4, '#c8b0a0');
      p.rect(x - 78, y + 84, 156, 40, units ? '#ffdc94' : '#3a4454', { rx: 9, stroke: '#2a3440', 'stroke-width': 3 }).text(x, y + 114, name, units ? '#4a2c14' : '#a8b4c0', 27, { 'font-family': PRINT, 'font-weight': 700, 'letter-spacing': 2 });
    });
    p.rect(1010, 440, 96, 320, '#1e2834', { rx: 40 }).rect(1044, 500, 28, 220, p.linear([['#f4f8fa', 0], [STEEL, 0.5], ['#3a424c', 1]], 0, 0, 1, 0), { rx: 12 }).circle(1058, 706, 60, p.radial([['#ffb09a', 0], ['#dc4a30', 0.45], ['#7a1a18', 1]], 0.36, 0.3, 0.75));
    p.vignette('#060a12', 0.75);
  },

  pods: (p) => {
    ground(p, '#50687c', 'metal', 0.5, 0.2);
    SLEEPERS.forEach((id, i) => {
      const x = 128 + i * 236;
      const glass = `M${x - 92} 640L${x - 92} 250C${x - 92} 120 ${x + 92} 120 ${x + 92} 250L${x + 92} 640Z`;
      p.path(`M${x - 112} 800L${x - 112} 250C${x - 112} 92 ${x + 112} 92 ${x + 112} 250L${x + 112} 800Z`, p.linear([['#f2f6f8', 0], ['#a8b8c4', 0.4], ['#46586c', 1]], 0, 0, 1, 0), { stroke: '#142030', 'stroke-width': 3 });
      p.path(glass, '#1a2a3c', { stroke: '#142030', 'stroke-width': 12 });
      p.clip(glass, () => {
        p.rect(x - 100, 100, 200, 560, p.radial([['#fff6e0', 0], ['#f0c898', 0.35], ['#6a92b0', 0.8], ['#28486a', 1]], 0.46, 0.4, 0.7));
        p.group({ transform: `translate(${x} 336) scale(1.36)` }, () => sleeper(p, id));
        p.path(`M${x - 96} 548C${x - 40} 572 ${x + 40} 560 ${x + 96} 536L${x + 96} 660L${x - 96} 660Z`, p.linear([['#f4fafc', 0], ['#a8c8d8', 1]])).path(`M${x - 96} 590C${x - 30} 612 ${x + 40} 598 ${x + 96} 578`, 'none', { stroke: '#8ab0c4', 'stroke-width': 3 });
        p.path(`M${x - 74} 210L${x - 30} 160L${x - 62} 640L${x - 92} 640Z`, '#fff', { opacity: 0.2 });
        frost(p, [x - 92, 644], [x + 92, 644], 7, -90, { size: 56, opacity: 0.5 });
      });
      p.glow(x, 300, 190, 260, '#ffd8a0', 0.4).rect(x - 36, 106, 72, 13, '#ffe6a8', { rx: 6 });
      p.rect(x - 84, 676, 168, 58, '#fbf2dc', { rx: 8, stroke: '#2a3646', 'stroke-width': 3 }).text(x, 716, nameOf(id), '#2a2c3c', 34, { 'font-family': PRINT, 'font-weight': 700, 'letter-spacing': 3 });
    });
    p.vignette('#050a14', 0.7);
  },

  garden: (p) => planting(p, true),

  splice: (p) => memory(p, true),

  // The word on the receiver, as the shutters lift.
  signal: (p) => {
    p.group({ transform: 'translate(0 -230)' }, () => hull(p));
    for (let i = 0; i < 4; i += 1) p.rect(0, i * 38 - 14, 1200, 40, p.linear([['#e0ccc4', 0], ['#a4929a', 0.4], ['#4a3c4a', 1]]));
    p.rect(0, 540, 1200, 260, p.linear([['#c89a70', 0], ['#7a5648', 0.4], ['#3a2836', 1]]));
    p.rect(158, 478, 896, 270, '#08060c', { rx: 34, opacity: 0.5, filter: p.blur(16) }).rect(150, 462, 900, 276, p.linear([['#b07a5a', 0], ['#7a4c3a', 0.5], ['#42262a', 1]]), { rx: 34 }).rect(180, 486, 840, 228, '#e0d0ae', { rx: 26 });
    p.rect(212, 512, 776, 176, p.radial([['#2c6a66', 0], ['#0e2a2e', 0.8], ['#081a1e', 1]]), { rx: 24, stroke: '#4a3a34', 'stroke-width': 6 });
    [...'CRADLE'].forEach((sign, i) => { const x = 290 + i * 124; p.glow(x, 600, 90, 90, '#8ff0d8', 0.4).text(x, 636, sign, '#d8fff0', 100, { 'font-family': PRINT, 'font-weight': 600 }); });
    p.vignette('#060410', 0.7);
  },

  // A silver line across the dark: blue star, gold star, blue star, home.
  course: (p) => {
    p.rect(0, 0, 1200, 800, p.radial([['#174456', 0], ['#0a2030', 0.6], ['#040c16', 1]]));
    for (let i = 1; i < 12; i += 1) p.line(`M${i * 100} 0V800M0 ${i * 72}H1200`, '#8fdcea', 1, { opacity: 0.1 });
    for (let i = 0; i < 160; i += 1) p.circle(p.random(0, 1200), p.random(0, 800), p.random(0.6, 2), '#d8f8ff', { opacity: p.random(0.2, 0.8) });
    const at = (id) => [54 + STARS[id][1] * 1.9, 96 + STARS[id][2] * 2.2];
    const line = (a, b) => `M${at(a).join(' ')}L${at(b).join(' ')}`;
    for (const [a, b] of [['perdita', 'ember'], ['perdita', 'thistle'], ['lamplighter', 'nan'], ['ember', 'thistle'], ['nan', 'thistle'], ['nan', 'saltglass'], ['thistle', 'sisters'], ['sisters', 'harbour']]) p.line(line(a, b), '#8fdcea', 2.4, { opacity: 0.4, 'stroke-dasharray': '9 9' });
    for (const [a, b] of [['perdita', 'lamplighter'], ['lamplighter', 'thistle'], ['thistle', 'saltglass'], ['saltglass', 'harbour']]) p.line(line(a, b), '#dff4ff', 20, { opacity: 0.25, filter: p.blur(6) }).line(line(a, b), '#eef6fa', 6);
    for (const [id, [name, , , tone = '#f4f8ff']] of Object.entries(STARS)) {
      const [x, y] = at(id);
      if (id !== 'perdita') p.glow(x, y, 90, 90, tone, 0.9).circle(x, y, id === 'nan' ? 19 : 14, mix(tone, '#fff', 0.5)).line(`M${x - 32} ${y}h64M${x} ${y - 32}v64`, '#fff', 1.8, { opacity: 0.7 });
      p.text(x, id === 'lamplighter' ? y - 46 : y + 62, name,'#d8f0f8', 27, { 'font-family': PRINT, 'letter-spacing': 1 });
    }
    const [x, y] = at('perdita');
    p.path(`M${x + 34} ${y}L${x - 24} ${y - 21}L${x - 12} ${y}L${x - 24} ${y + 21}Z`, '#ffffff').path(`M${x + 34} ${y}L${x - 12} ${y}L${x - 24} ${y + 21}Z`, '#b8ccd8');
    p.vignette('#02060c', 0.7);
  },

  lullaby: (p) => { hull(p, LULLABY); pressed(p); p.vignette('#060410', 0.5); },

  // The lanterns go home, and the sail opens.
  departure: (p) => {
    sky(p, 0, 0, 1200, 800, { count: 320 });
    world(p, 60, 700, 330);
    ice(p, -80, 700, 1360, { bow: 70, spread: 130, count: 190, size: 32 });
    p.glow(1050, 170, 260, 220, '#7fb4ff', 0.9).circle(1050, 170, 13, '#eaf4ff').line('M950 170h200M1050 70v200', '#cfe4ff', 2, { opacity: 0.8 });
    // The sail, thin enough to see stars through.
    const sail = 'M640 470C560 330 600 150 760 60C870 130 1000 270 1010 420C900 490 750 510 640 470Z';
    p.glow(800, 300, 380, 330, '#ffe2bc', 0.4).path(sail, p.linear([['#fff8e6', 0, 0.92], ['#f0c8a8', 0.45, 0.72], ['#9ab4e0', 1, 0.5]], 0, 0, 1, 1), { stroke: '#fffaf0', 'stroke-width': 3 });
    for (const [x, y] of [[690, 120], [760, 60], [850, 130], [940, 230], [1010, 420], [880, 484], [600, 240]]) p.line(`M740 520L${x} ${y}`, '#fff4dc', 1.8, { opacity: 0.7 });
    p.clip(sail, () => { for (let i = 0; i < 6; i += 1) p.path(`M${560 + i * 10} ${130 + i * 66}Q800 ${70 + i * 78} 1040 ${200 + i * 66}`, 'none', { stroke: '#c89a88', 'stroke-width': 1.6, opacity: 0.5 }); });
    p.group({ transform: 'translate(730 560) rotate(-16)' }, () => {
      p.path('M-190 22C-196 -20 -120 -44 0 -44C110 -44 190 -24 226 6C190 36 100 54 0 54C-120 54 -186 50 -190 22Z', p.linear([['#f4ead0', 0], ['#a8a498', 0.45], ['#3a4258', 1]]));
      p.path('M-190 22L-236 -14L-224 24L-240 62Z', '#8a5a44').path('M226 6C206 -14 176 -26 140 -34C156 -14 156 24 140 44C176 36 206 24 226 6Z', '#c0603c');
      for (let i = 0; i < 7; i += 1) p.circle(-130 + i * 38, -2, 8, '#ffe2a0').circle(-132 + i * 38, -4, 3, '#fff');
      p.line('M-150 24C-60 34 60 34 150 22', '#5a5a68', 3).path('M-34 -44L-20 -72L30 -72L44 -44Z', '#c8c0ac');
    });
    // A tide of candles, all the way down to the ice.
    for (let i = 0; i < 170; i += 1) {
      const t = p.random();
      const [x, y] = [640 - t * 560 + p.random(-1, 1) * (20 + t * 70), 610 - Math.sin(t * Math.PI) * 130 + p.random(-1, 1) * (20 + t * 60)];
      lantern(p, x, y, p.random(3, 8) * (1.5 - t * 0.7), { tone: '#ffe2b0', bright: 0.5 });
    }
    p.vignette('#02040c', 0.7);
  },
};
