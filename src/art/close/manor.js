// Things at Thornleigh Hall, seen close to. A puzzle is drawn as it looks once
// it has been solved. `item:` pictures are for things you carry.
import { mix } from '../kit.js';
import { orrery } from '../manor.js';
import { bust } from '../people.js';
import { BRASS, GILT, fern, wetNight } from '../props.js';
import { HIGH, SILVER, WIDE, backdrop, bevel, key, put, shade, surface } from './parts.js';
import { weddingPortrait } from './portrait.js';

const HAND = "'Snell Roundhand', 'Apple Chancery', 'Segoe Script', 'Brush Script MT', cursive";
const PAPER = [['#fffaf0', 0], ['#f4e8cc', 0.6], ['#d8c49c', 1]];

// Handwriting, line by line, from a left-hand edge.
const write = (p, x, y, lines, size, ink = '#3a2a4a', step = 1.3, rest = {}) =>
  lines.forEach((line, i) => p.text(x, y + i * size * step, line, ink, size, { 'font-family': HAND, 'text-anchor': 'start', ...rest }));

// Lines that only suggest writing.
function scribble(p, x, y, w, count, step, ink = '#5a4636') {
  for (let i = 0; i < count; i += 1) {
    const long = i === count - 1 ? w * 0.5 : w * p.random(0.84, 1);
    let d = `M${x} ${y + i * step}`;
    for (let at = 9; at < long; at += 9) d += `q4.5 ${p.random(-5, 5).toFixed(1)} 9 0`;
    p.line(d, ink, 1.7, { opacity: 0.75 });
  }
}

const drop = (p, x, y, r) => p.path(`M${x} ${y - r * 1.8}C${x + r} ${y - r * 0.4} ${x + r} ${y + r} ${x} ${y + r}C${x - r} ${y + r} ${x - r} ${y - r * 0.4} ${x} ${y - r * 1.8}Z`, '#cfe6ff', { opacity: 0.75 }).circle(x - r * 0.3, y + r * 0.1, r * 0.28, '#fff');

// One brilliant, cut in facets.
function brilliant(p, x, y, r) {
  p.circle(x, y, r, p.radial([['#ffffff', 0], ['#cfeaf8', 0.45], ['#7aa0bc', 1]], 0.38, 0.32, 0.72), { stroke: '#e8f6ff', 'stroke-width': r * 0.1 });
  let d = '';
  for (let i = 0; i < 8; i += 1) { const a = (i * Math.PI) / 4; d += `M${(x + Math.cos(a) * r * 0.5).toFixed(1)} ${(y + Math.sin(a) * r * 0.5).toFixed(1)}L${(x + Math.cos(a + 0.39) * r).toFixed(1)} ${(y + Math.sin(a + 0.39) * r).toFixed(1)}L${(x + Math.cos(a + 0.785) * r * 0.5).toFixed(1)} ${(y + Math.sin(a + 0.785) * r * 0.5).toFixed(1)}`; }
  p.line(d, '#5f88a6', Math.max(0.5, r * 0.07), { opacity: 0.8 }).path(`M${x - r * 0.5} ${y - r * 0.1}L${x - r * 0.1} ${y - r * 0.6}L${x + r * 0.1} ${y - r * 0.15}Z`, '#fff', { opacity: 0.9 });
}

const gleam = (p, x, y, r, colour = '#ffffff') => p.path(`M${x} ${y - r}L${x + r * 0.09} ${y - r * 0.09}L${x + r} ${y}L${x + r * 0.09} ${y + r * 0.09}L${x} ${y + r}L${x - r * 0.09} ${y + r * 0.09}L${x - r} ${y}L${x - r * 0.09} ${y - r * 0.09}Z`, colour, { opacity: 0.95 });

// ---- Small things, also carried. All are drawn about [0, 0]. ----

// The Thornleigh Star: a collar of brilliants, about 300 across.
function star(p) {
  const at = (t, r, deep) => [Math.cos(Math.PI * t) * r, Math.sin(Math.PI * t) * r * deep];
  for (let i = 0; i <= 18; i += 1) { const [x, y] = at(i / 18, 146, 0.86); brilliant(p, x, y - 70, 9 + 5 * Math.sin((i / 18) * Math.PI)); }
  for (let i = 1; i <= 13; i += 1) { const [x, y] = at(i / 14, 118, 0.74); brilliant(p, x, y - 74, 5.5); }
  for (const [t, long] of [[0.3, 24], [0.4, 32], [0.6, 32], [0.7, 24]]) { const [x, y] = at(t, 146, 0.86); p.line(`M${x} ${y - 56}V${y - 56 + long * 0.4}`, '#dbe8f0', 2); brilliant(p, x, y - 56 + long * 0.75, 7.5); }
  let points = '';
  for (let i = 0; i < 16; i += 1) { const a = (i * Math.PI) / 8 - Math.PI / 2; const r = i % 2 ? 17 : i % 4 ? 33 : 46; points += `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(100 + Math.sin(a) * r).toFixed(1)}`; }
  p.path(`${points}Z`, p.linear([['#ffffff', 0], ['#b8d4e6', 0.5], ['#6d90ac', 1]], 0, 0, 1, 1), { stroke: '#eef8ff', 'stroke-width': 1.6 });
  for (let i = 0; i < 8; i += 1) { const a = (i * Math.PI) / 4; brilliant(p, Math.cos(a) * 22, 100 + Math.sin(a) * 22, 5); }
  brilliant(p, 0, 100, 14);
  gleam(p, -104, 12, 20);
  gleam(p, 8, 90, 34);
  gleam(p, 118, -20, 14);
}

// Heavy cream paper, once folded in four. 240 by 310.
function sheet(p, draw = () => {}) {
  p.path('M-120 -155L118 -152L121 153L-117 156Z', p.linear(PAPER, 0, 0, 1, 1), { stroke: '#a8946a', 'stroke-width': 1 });
  p.path('M0 -154L118 -152L119.5 0L0 0ZM-118 0L0 0L0 155L-117 156Z', '#8a7040', { opacity: 0.09 });
  p.line('M-119 1L120 -1M0 -153L2 155', '#b8a274', 1.4).line('M-119 3L120 1M2 -153L4 155', '#fff', 1.2, { opacity: 0.8 });
  draw();
}

// A brass spirit lamp with its flame. About 150 by 230, standing on [0, 0].
function spiritLamp(p) {
  const brass = p.linear([['#7a4a18', 0], ['#ffe9a4', 0.28], [BRASS, 0.5], ['#6a3c10', 0.85], ['#c08a3a', 1]], 0, 0, 1, 0);
  p.path('M-56 0C-56 -10 -46 -13 -30 -14L30 -14C46 -13 56 -10 56 0C40 8 -40 8 -56 0Z', brass, { stroke: '#4a2c0a', 'stroke-width': 1 });
  p.path('M-20 -14C-66 -22 -70 -78 -34 -92L34 -92C70 -78 66 -22 20 -14Z', brass, { stroke: '#4a2c0a', 'stroke-width': 1 }).path('M-62 -56C-40 -48 40 -48 62 -56L62 -50C40 -42 -40 -42 -62 -50Z', '#6a3c10', { opacity: 0.55 });
  p.path('M-26 -92L-20 -108L20 -108L26 -92Z', brass, { stroke: '#4a2c0a', 'stroke-width': 1 }).rect(-9, -124, 18, 18, brass, { rx: 2, stroke: '#4a2c0a' }).path('M-6 -124L-5 -134L6 -134L6 -124Z', '#efe6d2');
  p.line('M62 -58C92 -66 92 -28 58 -34', '#7a4a18', 7).line('M62 -59C89 -66 89 -30 58 -35', '#ffe1a0', 2.4).ellipse(-34, -62, 7, 18, '#fff8dc', { opacity: 0.75, transform: 'rotate(12 -34 -62)' });
  p.glow(0, -164, 120, 120, '#ffb248', 0.85);
  p.path('M0 -214C22 -178 20 -146 6 -132L-6 -132C-20 -146 -18 -176 0 -214Z', p.linear([['#fffbe0', 0], ['#ffd668', 0.45], ['#f08a2a', 0.8], ['#5a8ae0', 1]])).path('M0 -180C9 -162 9 -146 3 -134L-4 -134C-9 -146 -8 -162 0 -180Z', '#fffdf2', { opacity: 0.9 });
}

const silvered = (p) => p.linear(SILVER, 0, 0, 1, 0);

// Stoneware, with the brush standing up by itself. About 150 by 270 on [0, 0].
function gluePot(p) {
  p.path('M10 -100L30 -250L44 -248L32 -98Z', p.linear([['#c8905a', 0], ['#6a4020', 1]], 0, 0, 1, 0)).path('M8 -128L36 -124L32 -98L10 -100Z', silvered(p)).path('M8 -102L34 -98L34 -72L6 -72Z', '#c9a86a');
  p.path('M-66 -92C-72 -60 -72 -26 -58 0C-30 8 30 8 58 0C72 -26 72 -60 66 -92Z', p.linear([['#8a6a4a', 0], ['#efe0c0', 0.28], ['#c8a878', 0.55], ['#5a4028', 1]], 0, 0, 1, 0)).path('M-66 -92C-70 -72 -71 -52 -69 -36C-30 -26 30 -26 69 -36C71 -52 70 -72 66 -92Z', p.linear([['#4a2c18', 0], ['#a86a3c', 0.3], ['#7a4424', 0.6], ['#2c180c', 1]], 0, 0, 1, 0));
  p.ellipse(0, -92, 70, 15, '#8a5630', { stroke: '#4a2814', 'stroke-width': 2 }).ellipse(0, -90, 58, 10.5, p.radial([['#e8c480', 0], ['#a87a38', 1]], 0.4, 0.3, 0.7));
  p.path('M30 -98L32 -90L8 -90L10 -100Z', '#c9a86a').path('M-52 -86C-54 -70 -46 -58 -50 -44C-42 -44 -40 -62 -38 -84Z', '#e0bc78', { opacity: 0.9 });
  p.ellipse(-36, -62, 5, 18, '#fff', { opacity: 0.35 });
}

// A lens in a silver rim. About 170 by 330, lying about [0, 0].
function readingGlass(p) {
  p.path('M-11 34L11 34L14 150C14 164 -14 164 -14 150Z', p.linear(SILVER, 0, 0, 1, 0), { stroke: '#46546a', 'stroke-width': 1.2 });
  for (let i = 0; i < 6; i += 1) p.line(`M-12 ${54 + i * 15}Q0 ${60 + i * 15} 12 ${54 + i * 15}`, '#5a6880', 1.6);
  p.rect(-9, 20, 18, 18, p.linear(SILVER, 0, 0, 1, 1), { rx: 3, stroke: '#46546a', 'stroke-width': 1 });
  p.circle(0, -62, 84, 'none', { stroke: '#46546a', 'stroke-width': 15 }).circle(0, -62, 84, 'none', { stroke: p.linear(SILVER, 0, 0, 1, 1), 'stroke-width': 11.5 });
  p.circle(0, -62, 77, p.radial([['#ffffff', 0, 0.42], ['#bfe0ec', 0.6, 0.24], ['#7ab0c8', 1, 0.45]], 0.36, 0.32, 0.75));
  p.path('M-56 -84C-48 -116 -20 -132 8 -130C-16 -120 -36 -104 -46 -78Z', '#fff', { opacity: 0.8 }).path('M50 -30C40 -10 22 0 6 2C26 -8 38 -20 46 -36Z', '#fff', { opacity: 0.4 });
}

// A cut-glass bottle with a silver top. About 110 by 220.
function salts(p) {
  const glass = p.linear([['#f4eaff', 0], ['#b49ad8', 0.4], ['#6a4a94', 0.8], ['#c8b0ec', 1]], 0, 0, 1, 0);
  p.path('M-22 -50L22 -50L50 -18L50 78L36 96L-36 96L-50 78L-50 -18Z', glass, { stroke: '#f2e8ff', 'stroke-width': 2, opacity: 0.94 });
  p.path('M-50 10L-26 -14L0 10L26 -14L50 10L26 34L0 10L-26 34ZM-50 58L-26 34L0 58L26 34L50 58L26 82L0 58L-26 82Z', '#fff', { opacity: 0.22 }).line('M-50 10L-26 -14L0 10L26 -14L50 10L26 34L0 10L-26 34ZM-50 58L-26 34L0 58L26 34L50 58L26 82L0 58L-26 82Z', '#fbf4ff', 1.4, { opacity: 0.8 });
  p.path('M-42 40L42 34L42 78L32 90L-32 90L-42 78Z', '#f8f4ea', { opacity: 0.6 });
  p.rect(-20, -66, 40, 18, p.linear(SILVER, 0, 0, 1, 0), { stroke: '#46546a' }).path('M-26 -66C-28 -104 28 -104 26 -66Z', p.linear(SILVER, 0, 0, 1, 0), { stroke: '#46546a', 'stroke-width': 1.4 }).line('M-18 -70C-18 -92 18 -92 18 -70M-8 -69L-8 -92M8 -69L8 -92', '#5a6880', 1.3).circle(0, -98, 5, '#e8eef6', { stroke: '#46546a' });
  p.line('M-36 -22L-20 -42M-42 0L-42 70', '#fff', 4, { opacity: 0.75 });
}

// The study key on its ribbon, with the Earl's label. About 260 by 300.
function studyKey(p) {
  p.line('M-6 -106C-60 -150 -104 -120 -96 -70S-120 20 -92 60', '#5a1420', 13).line('M-6 -106C-60 -150 -104 -120 -96 -70S-120 20 -92 60', '#c23a4a', 9);
  put(p, 12, 0, 1.9, () => key(p, '#d09a3c'), -14);
  put(p, -62, 88, 1, () => {
    p.path('M-70 -34L58 -42L74 -20L64 34L-66 40Z', p.linear(PAPER, 0, 0, 1, 1), { stroke: '#a8823a', 'stroke-width': 1.6 }).circle(-52, -16, 6, '#5a2a1a');
    p.text(2, -4, 'Come in,', '#3a2a4a', 27, { 'font-family': HAND }).text(4, 24, 'my dear.', '#3a2a4a', 27, { 'font-family': HAND });
  }, -5);
}

// The letter that was never sent, with its envelope. About 300 by 270.
function letter(p) {
  put(p, 34, 40, 1, () => {
    p.rect(-130, -80, 250, 164, '#e2cfa4', { stroke: '#9a8454', 'stroke-width': 1.4 }).path('M-130 -80L-6 26L120 -80', '#efdfba', { stroke: '#9a8454', 'stroke-width': 1.4 });
  }, 5);
  put(p, -14, -18, 1, () => {
    p.path('M-116 -112L112 -116L118 92L-112 96Z', p.linear(PAPER, 0, 0, 1, 1), { stroke: '#a8946a', 'stroke-width': 1 }).line('M-114 -8L115 -12', '#b8a274', 1.4);
    p.text(-94, -78, 'My dear H.', '#3a2a4a', 28, { 'font-family': HAND, 'text-anchor': 'start' });
    scribble(p, -94, -56, 186, 8, 16.5, '#4a3a5a');
    p.text(86, 84, 'R.', '#3a2a4a', 34, { 'font-family': HAND });
  }, -6);
  p.circle(96, 92, 24, '#7a1420').circle(93, 89, 21, p.radial([['#e85a5a', 0], ['#a81e2c', 0.6], ['#6a0f1a', 1]], 0.36, 0.32, 0.75)).path('M93 76L97 85L107 86L99 92L102 102L93 96L84 102L87 92L79 86L89 85Z', '#6a0f1a', { opacity: 0.7 });
}

// The clear, seen things that several pictures share.
function shelves(p, opacity = 0.75) {
  p.group({ filter: p.blur(9), opacity }, () => {
    for (let row = 0; row < 3; row += 1) {
      p.rect(0, 150 + row * 170, WIDE, 16, '#7a4a2a');
      for (let x = 10; x < WIDE; x += 34) { const tall = p.random(92, 140); p.rect(x, 150 + row * 170 - tall, 30, tall, ['#7a2f2a', '#3a5a4c', '#8a6a38', '#34487a', '#6a3458'][Math.floor(p.random(0, 5))]).rect(x + 3, 170 + row * 170 - tall, 24, 5, GILT); }
    }
  });
}

function leaves(p) {
  backdrop(p, '#3f7a72', '#08181c', 0.62, 0.3);
  p.group({ filter: p.blur(7), opacity: 0.85 }, () => {
    for (let i = 1; i < 6; i += 1) p.rect(i * 210, 0, 10, 560, '#1c3a38');
    p.rect(0, 210, WIDE, 9, '#1c3a38');
    for (const [x, y, size, colour] of [[150, 430, 5.4, '#3f7a4c'], [560, 380, 4.4, '#5a9458'], [1040, 440, 5.8, '#34684a']]) put(p, x, y, size, () => fern(p, { fronds: 11, reach: 56, colour }));
  });
}

// ---- Things to look at ----

const things = {
  portrait(p) {
    p.rect(0, 0, WIDE, HIGH, '#24302e');
    p.group({ filter: p.texture('wood') }, () => p.rect(70, -40, 1060, 900, p.linear([['#f4d490', 0], [GILT, 0.3], ['#6a4214', 0.7], ['#b07c30', 1]], 0, 0, 1, 1)));
    bevel(p, 70, -40, 1060, 900, 26, GILT);
    for (const x of [112, 1088]) for (let y = 8; y < 800; y += 44) p.circle(x, y, 15, p.radial([['#fff0bc', 0], [GILT, 0.5], ['#5a3610', 1]], 0.36, 0.3, 0.7)).path(`M${x - 9} ${y + 14}q9 12 18 0`, 'none', { stroke: '#5a3610', 'stroke-width': 3 });
    p.clip('M150 -10H1050V810H150Z', () => p.group({ transform: 'translate(150 -186)' }, () => weddingPortrait(p, 900, 1216)));
    p.path('M150 -10H1050V10H168V810H150Z', '#000', { opacity: 0.55 });
    p.glow(520, 584, 170, 120, '#dff2ff', 0.4);
    gleam(p, 470, 560, 26);
    gleam(p, 566, 588, 18);
    // The plate under it, too small to read from the floor of the hall.
    shade(p, 610, 762, 260, 34, 0.6, 9);
    p.rect(350, 716, 500, 76, p.linear([['#fbe6a8', 0], [BRASS, 0.5], ['#8a5a1c', 1]]), { rx: 5 }).rect(358, 724, 484, 60, 'none', { stroke: '#6a4210', 'stroke-width': 1.6 });
    p.text(600, 765, 'ROBERT AND HONORIA', '#3a2008', 32, { 'letter-spacing': 3 });
    p.glow(300, 90, 420, 330, '#ffc472', 0.28);
    p.vignette('#0a0604', 0.7);
  },

  shawl(p) {
    backdrop(p, '#a84a1e', '#160a0c', 0.86, 0.5);
    // The fire behind, out of focus.
    p.group({ filter: p.blur(10) }, () => {
      for (const [x, y, w, h, c] of [[900, 620, 130, 420, '#f0621c'], [1040, 640, 150, 520, '#ff8a2a'], [1130, 640, 110, 380, '#ffb040'], [980, 640, 90, 300, '#ffe08a']]) p.path(`M${x - w / 2} ${y}C${x - w} ${y - h * 0.5} ${x} ${y - h * 0.6} ${x} ${y - h}C${x + w * 0.7} ${y - h * 0.6} ${x + w} ${y - h * 0.4} ${x + w / 2} ${y}Z`, c, { opacity: 0.85 });
      p.rect(0, 640, WIDE, 160, '#2c1810');
    });
    p.group({ filter: p.texture('stone') }, () => p.rect(-10, 690, 1220, 130, p.linear([['#6a5a50', 0], ['#2a2224', 1]], 1, 0, 0, 0)));
    // The brass rail.
    p.rect(-10, 120, 1220, 30, p.linear([['#fff0b8', 0], [BRASS, 0.35], ['#6a3e12', 1]]), { rx: 15 });
    for (const x of [40, 1120]) p.rect(x, 140, 26, 570, p.linear([['#6a3e12', 0], ['#ffe6a0', 0.35], ['#8a5a1c', 1]], 0, 0, 1, 0));
    // The shawl, heavy with rain.
    const cloth = 'M130 108C320 92 760 96 980 110C1000 260 988 470 1010 640C860 662 700 634 560 652C400 668 250 640 112 656C124 480 112 270 130 108Z';
    p.path(cloth, '#000', { opacity: 0.55, filter: p.blur(16), transform: 'translate(12 18)' });
    p.group({ filter: p.texture('cloth') }, () => p.path(cloth, p.linear([['#2c4288', 0], ['#1c2c64', 0.55], ['#111b44', 1]])));
    p.clip(cloth, () => {
      for (const [x, w, o] of [[190, 60, 0.35], [330, 46, 0.3], [470, 70, 0.4], [640, 54, 0.32], [800, 66, 0.4], [930, 44, 0.3]]) p.path(`M${x} 90C${x + 20} 280 ${x - 26} 470 ${x + 6} 680L${x + w} 680C${x + w - 20} 470 ${x + w + 24} 280 ${x + w} 90Z`, '#070c28', { opacity: o, filter: p.blur(9) }).path(`M${x + w + 8} 90C${x + w + 34} 280 ${x + w - 12} 470 ${x + w + 12} 680L${x + w + 30} 680C${x + w + 14} 470 ${x + w + 50} 280 ${x + w + 26} 90Z`, '#7a94e0', { opacity: o * 0.5, filter: p.blur(7) });
      p.path('M100 400C300 380 420 440 600 410C780 380 900 420 1020 396L1020 700L100 700Z', '#060a22', { opacity: 0.5, filter: p.blur(14) });
      p.rect(100, 596, 930, 12, '#c8b46a', { opacity: 0.8 }).rect(100, 614, 930, 4, '#c8b46a', { opacity: 0.6 });
    });
    for (let x = 124; x < 1006; x += 13) p.line(`M${x} ${646 + Math.sin(x) * 6}q${p.random(-7, 7).toFixed(1)} 34 ${p.random(-9, 9).toFixed(1)} 62`, x % 2 ? '#3f58a8' : '#25377c', 4);
    // Her initials, in silver thread.
    p.text(300, 330, 'C.V.', '#0a1030', 120, { 'font-family': HAND, transform: 'translate(4 5)' }).text(300, 330, 'C.V.', '#dce4f4', 120, { 'font-family': HAND }).line('M196 364C250 384 350 384 410 362M250 382q50 22 100 0', '#dce4f4', 4, { opacity: 0.85 });
    // Crane's label, pinned to it.
    shade(p, 740, 480, 190, 92, 0.5, 12);
    put(p, 730, 466, 1, () => {
      p.path('M-190 -90L186 -94L190 88L-186 92Z', p.linear(PAPER, 0, 0, 1, 1));
      write(p, -166, -42, ['Miss Cecily’s. Rained on', 'through the window', 'behind her chair.'], 34);
      p.line('M-14 -108L22 -72', '#e8eef4', 4).circle(-16, -110, 8, '#e8eef4');
    }, 3);
    for (const [x, y, r] of [[186, 700, 9], [392, 716, 11], [560, 706, 8], [902, 718, 10], [470, 560, 6], [244, 480, 6], [900, 250, 6], [560, 250, 5]]) drop(p, x, y, r);
    p.ellipse(420, 772, 260, 14, '#8ab0d8', { opacity: 0.25 });
    p.glow(1080, 460, 460, 420, '#ff8a34', 0.5);
    p.vignette('#0a0408', 0.75);
  },

  pianola(p) {
    p.group({ filter: p.texture('wood') }, () => p.rect(-10, -10, 1220, 820, p.linear([['#a8643a', 0], ['#7a4224', 0.6], ['#3a1c10', 1]], 0, 0, 0.6, 1)));
    bevel(p, 90, 26, 700, 470, 24, '#8a4e2c', true);
    p.rect(114, 50, 652, 422, p.linear([['#1a0e0a', 0], ['#3a2418', 1]]));
    // Brass spools. All the paper has wound on to the lower one.
    const spool = (y, r) => { for (const x of [160, 720]) p.ellipse(x, y, 13, r + 16, p.linear([['#fff0b8', 0], [BRASS, 0.5], ['#5a3410', 1]]), { stroke: '#3a1e08', 'stroke-width': 2 }); };
    p.rect(172, 82, 536, 30, p.linear([['#6a3e18', 0], ['#ffe6a4', 0.3], ['#8a5a20', 1]]));
    p.rect(172, 356, 536, 96, p.linear([['#8a7850', 0], ['#fffaea', 0.35], ['#c8b484', 0.75], ['#6a5834', 1]]));
    spool(97, 22);
    spool(404, 48);
    // The very end of the roll, torn loose and curling.
    p.path('M196 372C196 300 200 240 214 190C330 172 560 200 684 184C692 240 690 300 684 372Z', p.linear([['#fff8e4', 0], ['#efe0bc', 0.7], ['#c8b484', 1]])).path('M214 190C330 172 560 200 684 184C680 214 560 224 440 212C340 204 260 214 214 190Z', '#b8a270');
    for (let i = 0; i < 58; i += 1) p.rect(224 + Math.floor(p.random(0, 28)) * 16, 306 + p.random(0, 128), 8, p.random(6, 26), '#3a2414', { rx: 3 });
    put(p, 440, 262, 1, () => {
      p.rect(-160, -44, 320, 84, '#fbf0d4', { stroke: '#8a2a2a', 'stroke-width': 2.6 }).rect(-153, -37, 306, 70, 'none', { stroke: '#8a2a2a', 'stroke-width': 1 });
      p.text(0, -8, 'Waltz for C.', '#5a1a24', 33, { 'font-family': HAND }).text(0, 22, 'Punched by J. Fairfax', '#5a1a24', 22, { 'font-style': 'italic' });
    }, -1);
    p.path('M114 50L400 50L240 472L114 472Z', '#fff', { opacity: 0.05 });
    // The lever, set to repeat.
    p.rect(842, 80, 190, 244, p.linear([['#fbe3a0', 0], [BRASS, 0.5], ['#8a5a1c', 1]]), { rx: 8 }).rect(852, 90, 170, 224, 'none', { stroke: '#6a4210', 'stroke-width': 2, rx: 5 });
    p.text(937, 128, 'PLAY', '#6a4210', 23, { 'letter-spacing': 2 }).text(937, 296, 'REPEAT', '#3a2008', 25, { 'letter-spacing': 2, 'font-weight': 700 }).rect(928, 146, 18, 122, '#3a2008', { rx: 9 }).line('M937 250L992 230', '#5a3a14', 11).circle(996, 228, 17, p.radial([['#fff', 0], ['#e8dcc4', 0.5], ['#8a7a60', 1]], 0.36, 0.3, 0.7));
    // Keys, with nobody at them.
    p.rect(-10, 536, 1220, 34, '#2c1810');
    for (let i = 0; i < 21; i += 1) p.rect(i * 58 - 8, 568, 55, 250, p.linear([['#b8a88c', 0], ['#fffaee', 0.2], ['#e8dcc4', 1]]), { rx: 3 });
    for (let i = 0; i < 20; i += 1) if (![2, 6].includes(i % 7)) p.rect(i * 58 + 31, 562, 34, 142, p.linear([['#4a4450', 0], ['#17141a', 0.8], ['#3a343c', 1]]), { rx: 3 });
    // The gilt chair beside it: the dent, and a cigar band from Cairo.
    p.path('M560 830C570 640 700 584 900 580C1090 576 1210 620 1230 700L1230 830Z', '#000', { opacity: 0.55, filter: p.blur(16) });
    p.path('M590 830C596 650 720 602 900 598C1080 594 1200 630 1220 710L1220 830Z', p.linear([['#f8dc94', 0], [GILT, 0.4], ['#6a4214', 1]]));
    p.group({ filter: p.texture('cloth') }, () => p.path('M622 830C630 676 740 632 900 628C1064 624 1180 660 1200 740L1200 830Z', p.radial([['#c8404a', 0], ['#8c2030', 0.6], ['#4a0c18', 1]], 0.4, 0.3, 0.8)));
    p.ellipse(890, 760, 200, 74, '#2c0610', { opacity: 0.7, filter: p.blur(18) }).path('M700 736C760 690 1010 684 1080 730', 'none', { stroke: '#ee7a80', 'stroke-width': 5, opacity: 0.55, filter: p.blur(3) });
    put(p, 960, 742, 1, () => {
      p.path('M-58 -16C-66 -8 -66 10 -58 18L56 18L56 -16Z', p.linear([['#a86a3c', 0], ['#6a3a1c', 0.6], ['#3a1c0c', 1]])).path('M56 -16L64 -12L66 8L56 18Z', '#c8c0b8').rect(-20, -18, 46, 38, p.linear([['#f8d880', 0], ['#c8283a', 0.2], ['#a01828', 0.8], ['#f8d880', 1]])).text(3, 7, 'CAIRO', '#ffeab0', 14, { 'font-weight': 700 });
    }, -12);
    p.glow(420, 120, 520, 330, '#ffc878', 0.28);
    p.vignette('#0c0604', 0.72);
  },

  'soot-cloth'(p) {
    p.group({ filter: p.texture('stone') }, () => p.rect(-10, -10, 1220, 820, p.linear([['#f0eadc', 0], ['#c8c0b0', 0.5], ['#8a8478', 1]], 0, 0, 1, 1)));
    p.rect(70, 110, 1060, 660, '#6a6660', { rx: 70 }).rect(84, 128, 1032, 640, p.linear([['#4a4a50', 0], ['#a8a49a', 1]]), { rx: 60 });
    p.rect(110, 176, 980, 580, p.radial([['#34343c', 0], ['#14141a', 0.5], ['#050508', 1]], 0.4, 0.3, 0.8), { rx: 46 });
    // Soot, going round slowly.
    for (const [x, y, rx, ry] of [[300, 300, 170, 46], [880, 330, 190, 50], [820, 660, 230, 46], [280, 640, 150, 44]]) p.ellipse(x, y, rx, ry, 'none', { stroke: '#8a94a4', 'stroke-width': 3, opacity: 0.35 }).ellipse(x + 10, y + 6, rx * 0.6, ry * 0.6, 'none', { stroke: '#8a94a4', 'stroke-width': 2, opacity: 0.25 });
    for (let i = 0; i < 90; i += 1) p.circle(p.random(130, 1070), p.random(190, 740), p.random(1, 4.5), '#000', { opacity: 0.8 });
    // The cloth: good linen, folded into a wad to stop a flue.
    p.path('M330 330C420 270 760 280 850 340C890 450 880 580 830 640C700 690 440 690 350 630C300 540 296 420 330 330Z', '#000', { opacity: 0.6, filter: p.blur(20), transform: 'translate(10 24)' });
    p.group({ filter: p.texture('cloth') }, () => {
      p.path('M330 330C420 270 760 280 850 340C890 450 880 580 830 640C700 690 440 690 350 630C300 540 296 420 330 330Z', p.linear([['#8e8780', 0], ['#5a5452', 0.55], ['#2c2828', 1]], 0, 0, 1, 1));
      p.path('M330 330C480 380 700 384 850 340C872 400 878 450 872 500C700 540 480 540 306 490C308 430 314 376 330 330Z', p.linear([['#a49c92', 0], ['#5f5956', 1]])).path('M306 490C480 540 700 540 872 500C868 560 852 610 830 640C700 690 440 690 350 630C322 586 308 540 306 490Z', p.linear([['#4a4544', 0], ['#7a7470', 0.5], ['#2a2626', 1]]));
    });
    for (const [x, y, rx, ry, o] of [[460, 360, 130, 44, 0.8], [720, 440, 150, 60, 0.7], [430, 580, 130, 60, 0.75], [660, 620, 120, 34, 0.6]]) p.ellipse(x, y, rx, ry, '#0a0809', { opacity: o, filter: p.blur(18) });
    p.line('M340 344C480 392 700 396 846 352M310 500C480 552 700 552 868 512M322 566C480 616 700 616 852 580', '#12100f', 5, { opacity: 0.7 }).line('M336 338C480 386 700 390 848 346M308 494C480 546 700 546 870 506', '#d8d0c4', 2, { opacity: 0.7 });
    // The laundry mark, stitched in red.
    put(p, 716, 596, 1, () => { p.path('M-84 -42L82 -48L86 40L-80 46Z', '#e8e0d0').path('M-84 -42L82 -48L86 40L-80 46Z', '#1a1614', { opacity: 0.12 }).text(2, 22, 'A.C.', '#a81e2c', 62, { 'font-weight': 700, 'letter-spacing': 2 }).line('M-76 -34L74 -40L78 32L-72 38Z', '#a81e2c', 2.4, { 'stroke-dasharray': '7 6' }); }, -4);
    // The tap has been running for some time.
    p.path('M560 -10L560 70C560 108 640 108 640 70L640 -10Z', p.linear([['#7a4a18', 0], ['#ffe9a4', 0.35], [BRASS, 0.55], ['#6a3c10', 1]], 0, 0, 1, 0)).ellipse(600, 92, 34, 11, '#4a2c0a');
    p.path('M584 92C580 180 588 250 582 330L618 330C612 250 620 180 616 92Z', '#dcecff', { opacity: 0.55 }).line('M594 100C590 180 598 250 593 326', '#fff', 5, { opacity: 0.8 });
    for (const r of [40, 70, 104]) p.ellipse(600, 338, r, r * 0.3, 'none', { stroke: '#e8f2ff', 'stroke-width': 3, opacity: 0.5 - r * 0.003 });
    p.glow(240, 60, 520, 260, '#ffdca0', 0.3);
    p.vignette('#06060a', 0.75);
  },

  'jet-bead'(p) {
    // Under the bench: tiles, the warm pipe, and the corner of the fern case.
    p.rect(0, 0, WIDE, HIGH, '#0e1a1a');
    for (let row = 0; row < 7; row += 1) {
      const [y0, y1] = [300 + row * row * 14 + row * 8, 300 + (row + 1) ** 2 * 14 + (row + 1) * 8];
      for (let i = -8; i < 8; i += 1) {
        const at = (k, y) => 520 + k * (92 + (y - 300) * 0.44);
        p.path(`M${at(i, y0)} ${y0}L${at(i + 1, y0)} ${y0}L${at(i + 1, y1)} ${y1}L${at(i, y1)} ${y1}Z`, p.linear((i + row) % 2 ? [['#6a3a2c', 0], ['#a4604a', 1]] : [['#8a7e66', 0], ['#d8c8a4', 1]]), { stroke: '#2a1c18', 'stroke-width': 3 });
      }
    }
    p.group({ filter: p.texture('plank') }, () => p.rect(-10, -10, 1220, 132, p.linear([['#5a3a22', 0], ['#2c1a10', 1]])));
    for (const y of [190, 252]) p.rect(-10, y, 1220, 36, p.linear([['#8a4a30', 0], ['#e8906a', 0.3], ['#5a2818', 1]]));
    p.glow(420, 240, 520, 120, '#ff8a4a', 0.3);
    // The painted corner of the case.
    p.path('M760 -10L1210 -10L1210 470L760 420Z', p.linear([['#5a8674', 0], ['#33564a', 0.6], ['#1a3028', 1]], 0, 0, 1, 0)).path('M700 -10L760 -10L760 420L700 446Z', p.linear([['#86b09c', 0], ['#4a7262', 1]])).path('M700 446L760 420L1210 470L1210 500L760 450L704 474Z', '#1a3028');
    bevel(p, 806, 30, 420, 330, 14, '#3f6656', true);
    p.path('M690 440L772 402L790 452L704 492Z', p.linear([['#f8dc94', 0], [BRASS, 0.4], ['#6a3e12', 1]])).circle(738, 446, 6, '#4a2c0a');
    // Broken thread, caught on the brass.
    p.line('M712 470C690 520 640 498 618 540C598 580 652 596 628 640', '#000', 7, { opacity: 0.4, transform: 'translate(6 10)' }).line('M712 470C690 520 640 498 618 540C598 580 652 596 628 640', '#3a3448', 5).line('M712 470C690 520 640 498 618 540C598 580 652 596 628 640M628 640l-8 12M628 640l5 14M712 470l12 -10', '#b8b0d0', 1.8);
    // The bead.
    p.ellipse(446, 676, 92, 24, '#000', { opacity: 0.7, filter: p.blur(9) }).ellipse(490, 672, 60, 12, '#cfe0ff', { opacity: 0.35, filter: p.blur(6) });
    p.circle(430, 610, 72, p.radial([['#8a86b0', 0], ['#2c2838', 0.25], ['#0a080e', 0.65], ['#3a3850', 1]], 0.34, 0.28, 0.75));
    p.path('M430 538L484 562L502 612L478 664L430 682L382 664L358 612L376 562ZM430 566L462 580L474 612L460 642L430 654L400 642L386 612L398 580Z', 'none', { stroke: '#8a86b8', 'stroke-width': 2, opacity: 0.55 }).line('M430 538V566M484 562L462 580M502 612H474M478 664L460 642M430 682V654M382 664L400 642M358 612H386M376 562L398 580', '#8a86b8', 1.6, { opacity: 0.5 });
    p.path('M384 574L402 556L420 566L398 588Z', '#fff', { opacity: 0.9 }).path('M468 636L482 628L476 652L462 654Z', '#a8c0ff', { opacity: 0.6 }).ellipse(430, 545, 13, 5, '#000').ellipse(430, 543, 13, 5, 'none', { stroke: '#8a86b8', 'stroke-width': 2 });
    gleam(p, 398, 566, 44, '#eef0ff');
    p.path('M1010 830C990 700 1060 640 1100 560C1100 640 1150 700 1140 830Z', '#2f5a3c').path('M960 830C930 760 900 720 850 700C920 690 1000 740 1020 830Z', '#3f7a4a');
    p.glow(430, 600, 260, 200, '#dfe8ff', 0.22);
    p.vignette('#040a0a', 0.85, 0.42, 0.6);
  },

  'glass-item'(p) {
    backdrop(p, '#6a4028', '#120a0a', 0.35, 0.25);
    shelves(p);
    p.glow(220, 160, 420, 330, '#ffc068', 0.6);
    // The arm of a leather chair.
    const leather = p.linear([['#d8805c', 0], ['#a44a34', 0.35], ['#6a281c', 0.75], ['#35110c', 1]]);
    p.path('M-20 830L-20 480C40 372 240 340 520 340C860 340 1100 372 1220 450L1220 830Z', '#000', { opacity: 0.5, filter: p.blur(18), transform: 'translate(0 -12)' });
    p.group({ filter: p.texture('stone') }, () => p.path('M-20 830L-20 480C40 372 240 340 520 340C860 340 1100 372 1220 450L1220 830Z', leather));
    p.path('M20 470C120 392 320 370 560 370C820 370 1040 396 1180 460', 'none', { stroke: '#f4b48c', 'stroke-width': 9, opacity: 0.5, filter: p.blur(4) });
    p.path('M-20 700C300 640 900 640 1220 700L1220 830L-20 830Z', '#2a0c08', { opacity: 0.5 }).line('M-20 700C300 640 900 640 1220 700', '#35110c', 8);
    for (let x = 20; x < 1200; x += 58) p.circle(x, 726 - Math.sin((x / 1200) * Math.PI) * 45, 13, p.radial([['#fff0b8', 0], [BRASS, 0.5], ['#5a3410', 1]], 0.36, 0.3, 0.7));
    for (const [d, o] of [['M180 440C260 470 300 520 280 600', 0.5], ['M900 420C860 480 900 540 980 570', 0.45], ['M640 600C700 580 760 590 800 620', 0.4]]) p.line(d, '#4a1810', 4, { opacity: o });
    p.ellipse(610, 560, 390, 62, '#1c0806', { opacity: 0.6, filter: p.blur(14), transform: 'rotate(-8 610 560)' });
    put(p, 590, 478, 1.9, () => readingGlass(p), 68);
    p.glow(450, 440, 190, 150, '#fff6dc', 0.35);
    p.vignette('#0a0404', 0.8);
  },

  'lamp-item'(p) {
    leaves(p);
    // The orchid shelf above, and the lamp that keeps it warm.
    p.group({ filter: p.texture('wood') }, () => p.rect(-10, 196, 1220, 44, p.linear([['#b88a58', 0], ['#6a4424', 1]])));
    for (const [x, colour, heart] of [[190, '#f4ecf4', '#c8386a'], [980, '#d88ac8', '#f8e07a']]) {
      p.path(`M${x - 74} 198L${x - 60} 84L${x + 60} 84L${x + 74} 198Z`, p.linear([['#c8744a', 0], ['#7a3a20', 1]], 0, 0, 1, 0)).ellipse(x, 84, 60, 12, '#3a2416');
      p.line(`M${x} 84C${x - 10} 20 ${x + 50} -20 ${x + 110} -10`, '#5a8a4a', 7).path(`M${x} 90C${x - 90} 60 ${x - 120} 20 ${x - 126} -30C${x - 60} -10 ${x - 10} 40 ${x} 90Z`, '#3f7a44');
      for (const [dx, dy, r] of [[34, 30, 30], [92, 8, 27]]) { for (let i = 0; i < 5; i += 1) p.path('M0 0C-22 -14 -20 -40 0 -44C20 -40 22 -14 0 0Z', colour, { transform: `translate(${x + dx} ${dy + 18}) rotate(${i * 72}) scale(${r / 30})`, stroke: mix(colour, '#6a2a5a', 0.4), 'stroke-width': 1 }); p.circle(x + dx, dy + 18, r * 0.28, heart); }
    }
    surface(p, 640, '#7a5a3a', 'plank');
    p.ellipse(600, 236, 330, 40, '#ffcf80', { opacity: 0.5, filter: p.blur(16) });
    shade(p, 616, 712, 210, 28, 0.7, 14);
    p.glow(600, 400, 460, 400, '#ffb04a', 0.5);
    put(p, 600, 706, 2.1, () => spiritLamp(p));
    p.ellipse(600, 716, 260, 30, '#ffc46a', { opacity: 0.22, filter: p.blur(14) });
    p.vignette('#040c0c', 0.8);
  },

  'glue-item'(p) {
    leaves(p);
    surface(p, 540, '#7a5a3a', 'plank');
    // Seed trays waiting to be mended.
    for (const [x, y, size] of [[216, 640, 1], [980, 620, 0.9]]) put(p, x, y, size, () => {
      shade(p, 10, 66, 190, 18, 0.55, 9);
      p.path('M-160 -40L160 -40L190 60L-190 60Z', '#6a4424').path('M-148 -34L148 -34L172 34L-172 34Z', '#2c1c12').path('M-190 60L190 60L186 84L-186 84Z', '#8a5c34').line('M20 60L26 84', '#1c0e06', 5);
      for (let i = 0; i < 9; i += 1) p.line(`M${-130 + i * 32} ${14 - (i % 3) * 14}v-20`, '#6aa04e', 4).path(`M${-130 + i * 32} ${-6 - (i % 3) * 14}q-14 -4 -14 -14q14 0 14 14q0 -14 14 -14q0 10 -14 14Z`, '#8ac05e');
    });
    shade(p, 616, 742, 210, 28, 0.7, 14);
    put(p, 596, 736, 2.35, () => gluePot(p));
    // It announces itself.
    for (const [x, d] of [[500, 'M0 0C-40 -60 40 -100 0 -170S30 -250 -6 -300'], [566, 'M0 0C36 -50 -36 -100 6 -160S-20 -240 10 -280']]) p.line(d, '#c8e08a', 15, { opacity: 0.26, transform: `translate(${x} 500)`, filter: p.blur(6) });
    p.line('M716 730C760 744 800 730 840 742', '#e0bc78', 12, { opacity: 0.8 });
    p.glow(330, 180, 480, 360, '#ffd890', 0.32);
    p.vignette('#040c0c', 0.8);
  },
};

// ---- Solved ----

const NAMES = { honoria: 'Lady Honoria', colonel: 'Colonel Pym', cecily: 'Miss Cecily', edmund: 'Lord Edmund', julian: 'Mr Fairfax', odette: 'Miss Lark' };

const solved = {
  bells(p) {
    p.rect(0, 0, WIDE, HIGH, p.linear([['#cfc3a2', 0], ['#8a8068', 1]], 0, 0, 1, 1));
    // The baize door stands open, with lamplight behind it.
    p.rect(300, 236, 600, 600, '#5a4a38').rect(330, 262, 540, 560, p.radial([['#ffe2a8', 0], ['#c8803a', 0.5], ['#3a1c14', 1]], 0.5, 0.35, 0.7));
    p.path('M870 262L1130 210L1130 830L870 800Z', p.linear([['#1c4430', 0], ['#3a7a54', 1]], 0, 0, 1, 0));
    for (let i = 0; i < 5; i += 1) for (let j = 0; j < 9; j += 1) p.circle(894 + i * 54, 270 + j * 62 - i * 9, 5, BRASS);
    p.glow(600, 420, 420, 360, '#ffd08a', 0.5);
    shade(p, 620, 600, 260, 260, 0.45, 30);
    p.group({ transform: 'translate(600 440) scale(2.05)' }, () => bust(p, 'crane'));
    // The board, with four bells still moving.
    shade(p, 610, 216, 600, 26, 0.5, 12);
    p.group({ filter: p.texture('wood') }, () => p.rect(0, -10, WIDE, 218, p.linear([['#7a4a2c', 0], ['#4a2a18', 1]])));
    p.rect(0, 200, WIDE, 9, BRASS).rect(20, 154, 1160, 40, '#17120e', { rx: 3 });
    ['MORNING', 'LIBRARY', 'MUSIC', 'BLUE BED.', 'DINING', 'CONSERV.', 'BILLIARD'].forEach((name, i) => {
      const x = 110 + i * 163;
      const rung = [2, 3, 4, 5].includes(i);
      if (rung) p.glow(x, 90, 120, 100, '#ffd880', 0.5);
      put(p, x, 26, 3.4, () => p.path('M0 -4C-9 -3 -9 10 -16 22L16 22C9 10 9 -3 0 -4Z', p.linear([['#6a3e14', 0], ['#ffeaa4', 0.3], [BRASS, 0.55], ['#5a3210', 1]], 0, 0, 1, 0)).ellipse(0, 22, 16, 3.4, '#8a5a20').ellipse(0, 22.4, 12, 2, '#2a1608').circle(rung ? 5 : 0, 26, 3.4, '#d8a04a').line('M0 -4V-10', '#a8acb4', 2.4), rung ? (i % 2 ? 15 : -15) : 0);
      if (rung) for (const side of [-1, 1]) p.line(`M${x + side * 62} 66q${side * 12} 20 0 40M${x + side * 74} 56q${side * 16} 30 0 60`, '#ffe9b0', 3, { opacity: 0.7 });
      p.text(x, 183, name, '#f0dca4', 24, { 'letter-spacing': 1 });
    });
    p.vignette('#0c0806', 0.75, 0.5, 0.4);
  },

  seating(p) {
    // From above. The windows are at the top and the fire is at the bottom.
    p.group({ filter: p.texture('wood') }, () => p.rect(-10, -10, 1220, 820, p.linear([['#28304c', 0], ['#3a2018', 0.4], ['#4a2414', 0.7], ['#8a3a14', 1]])));
    p.rect(90, 118, 1020, 580, '#000', { rx: 250, opacity: 0.6, filter: p.blur(18) }).rect(90, 104, 1020, 580, p.linear([['#8a5230', 0], ['#3a1c10', 1]]), { rx: 260 });
    p.rect(112, 126, 976, 536, p.radial([['#fffaf0', 0], ['#f0e4d0', 0.55], ['#b8a494', 1]], 0.5, 0.48, 0.7), { rx: 240 });
    p.rect(250, 364, 700, 62, '#8c2f38').rect(250, 364, 700, 5, GILT).rect(250, 421, 700, 5, GILT);
    for (const x of [372, 828]) {
      p.glow(x, 395, 170, 150, '#ffc260', 0.7);
      for (const [dx, dy] of [[0, 0], [-40, 0], [40, 0], [0, -34], [0, 34]]) p.line(`M${x} 395L${x + dx} ${395 + dy}`, '#a8702a', 8).circle(x + dx, 395 + dy, 15, p.radial([['#fffdf0', 0], ['#ffd873', 0.45], ['#c8842c', 1]]));
    }
    put(p, 600, 446, 2.5, () => p.path('M-14 -14C-12 -24 6 -26 11 -20C13 -24 14 -28 18 -28C22 -28 23 -24 20 -22L24 -21L19 -19C17 -12 10 -6 0 -7C-8 -7 -13 -9 -14 -14Z', p.linear(SILVER, 0, 0, 1, 1)).path('M-12 -15C-24 -18 -40 -30 -48 -28C-40 -22 -26 -10 -10 -10Z', '#8a94a0'));
    for (const [id, x, y, cx, cy] of [['honoria', 192, 395], ['colonel', 440, 208, 440, 298], ['cecily', 760, 208, 760, 298], ['edmund', 1008, 395], ['julian', 760, 582, 760, 492], ['odette', 440, 582, 440, 492]]) {
      p.circle(x + 4, y + 7, 72, '#000', { opacity: 0.3, filter: p.blur(6) }).circle(x, y, 71, p.radial([['#ffffff', 0], ['#fbf4e6', 0.6], ['#d8c8b4', 1]], 0.42, 0.38, 0.7), { stroke: GILT, 'stroke-width': 4 }).circle(x, y, 47, 'none', { stroke: '#d8c8b0', 'stroke-width': 3 });
      const [tx, ty] = Math.abs(x - 600) > 300 ? [x + (600 - x) * 0.07, y + 104] : [cx, cy];
      p.rect(tx - 92, ty - 21, 184, 50, '#2a1810', { opacity: 0.35, filter: p.blur(5) }).rect(tx - 94, ty - 26, 188, 50, '#fffcf2', { stroke: GILT, 'stroke-width': 2.4, rx: 3 }).text(tx, ty + 9, NAMES[id], '#3a2438', 30, { 'font-family': HAND, 'font-weight': 700 });
    }
    p.glow(600, 820, 760, 200, '#ff8a3a', 0.4).glow(500, 0, 760, 160, '#7aa8f0', 0.35);
    p.vignette('#0a0608', 0.6);
  },

  cabinet(p) {
    backdrop(p, '#8aa09a', '#24302e', 0.4, 0.3);
    p.group({ filter: p.texture('wood') }, () => p.rect(150, -20, 900, 840, p.linear([['#8a4e2c', 0], ['#5a2e1a', 1]], 0, 0, 1, 1)));
    p.rect(196, -20, 808, 840, p.linear([['#120a08', 0], ['#2c1810', 1]]));
    // Fairfax's manuscripts, and the much older folder in front of them.
    p.rect(196, 560, 808, 22, '#a86a3e').rect(196, 582, 808, 8, '#3a1c10');
    for (let i = 0; i < 15; i += 1) { const x = 220 + i * 52; const tall = 330 + p.random(-60, 60); p.path(`M${x} 560L${x + p.random(-8, 8)} ${560 - tall}L${x + 44} ${560 - tall}L${x + 48} 560Z`, mix('#efe2c4', '#6a4a2a', p.random(0, 0.4)), { stroke: '#6a5434', 'stroke-width': 1.5 }); }
    shade(p, 610, 570, 330, 30, 0.8, 12);
    put(p, 590, 372, 1, () => {
      p.path('M-300 -170L280 -190L300 180L-290 190Z', p.linear([['#7a6aa0', 0], ['#4a3a6e', 0.6], ['#2a2044', 1]], 0, 0, 1, 1), { stroke: '#1c1430', 'stroke-width': 3 }).rect(-270, -146, 540, 306, 'none', { stroke: GILT, 'stroke-width': 3, opacity: 0.8 });
    }, -3);
    p.group({ transform: 'translate(676 330) rotate(9)' }, () => put(p, 0, 0, 1.32, () => sheet(p)));
    p.path('M556 560L548 188L588 186L598 560Z', p.linear([['#8a1424', 0], ['#e04a54', 0.4], ['#8a1424', 1]], 0, 0, 1, 0)).path('M572 376C500 300 440 340 470 384C500 420 560 400 572 380C590 320 690 300 688 360C680 410 600 404 574 380Z', '#c8283a', { stroke: '#6a0f1a', 'stroke-width': 3 }).path('M560 386L506 500L540 486L552 516L584 392ZM580 388L640 494L606 486L590 512Z', '#a81e2c');
    p.path('M1004 -20L1210 -90L1210 890L1004 820Z', p.linear([['#5a2e1a', 0], ['#a8643a', 1]], 0, 0, 1, 0)).path('M196 -20L20 -70L20 870L196 820Z', p.linear([['#a8643a', 0], ['#5a2e1a', 1]], 0, 0, 1, 0));
    // Seven keys, still down.
    p.rect(-10, 690, 1220, 130, '#1a1216');
    [...'CABBAGE'].forEach((note, i) => p.rect(214 + i * 112, 700, 104, 120, p.linear([['#c8b890', 0], ['#fffaea', 0.4]]), { rx: 5 }).text(266 + i * 112, 774, note, '#6a2a3a', 54, { 'font-weight': 700 }));
    p.glow(600, 250, 460, 330, '#ffd89a', 0.35);
    p.vignette('#0a0608', 0.7);
  },

  lemon(p) {
    leaves(p);
    surface(p, 660, '#5a4028', 'plank');
    shade(p, 926, 736, 150, 20, 0.6, 12);
    // The page, held above the flame, with brown writing blooming across it.
    p.glow(860, 420, 420, 360, '#ffb04a', 0.55);
    shade(p, 480, 420, 360, 330, 0.4, 24);
    put(p, 480, 384, 1, () => {
      p.path('M-370 -330L372 -318L364 306C240 330 -200 300 -362 326Z', p.linear([['#fffaf0', 0], ['#f8e8c4', 0.6], ['#e0a85a', 1]], 0, 0, 1, 1));
      p.ellipse(280, 190, 190, 170, '#b8641c', { opacity: 0.35, filter: p.blur(34) });
      write(p, -326, -248, ['My dear H.', 'If you are reading this then you', 'remembered Cairo, and I am a happy', 'ghost. The orrery keeps the key to', 'my study. Set the planets as they', 'stood on the night I gave you the', 'Star.'], 43, '#7a3f14', 1.62);
      p.text(258, 268, 'R.', '#7a3f14', 66, { 'font-family': HAND }).line('M-366 -6L366 -10', '#c8a868', 2, { opacity: 0.6 });
    }, -3);
    put(p, 926, 730, 1.35, () => spiritLamp(p));
    p.vignette('#040c0c', 0.65);
  },

  orrery: {
    camera: {
      eye: [0, 1.95, -1.6], focal: 1180, horizon: 210, centre: 600, ambient: '#3c3a56',
      lights: [{ at: [-1.6, 3, 0.6], colour: '#ffcf8c', power: 1.5, reach: 2.6 }, { at: [1.8, 2.4, 3.6], colour: '#8cb4f0', power: 0.9, reach: 2.4 }],
    },
    paint(p) {
      backdrop(p, '#4a3a4a', '#0a0a18', 0.5, 0.3);
      shelves(p, 0.45);
      for (let i = 0; i < 70; i += 1) p.circle(p.random(0, WIDE), p.random(0, 420), p.random(0.8, 2.6), '#fff2cc', { opacity: p.random(0.2, 0.8) });
      p.group({ transform: 'translate(0 -30)' }, () => orrery(p, 0, 1.5, { solved: true }));
      // The drawer that has slid from its base, and what was in it.
      shade(p, 610, 770, 420, 40, 0.8, 16);
      p.group({ filter: p.texture('wood') }, () => p.path('M250 560L950 560L1040 700L160 700Z', '#3a1c10').path('M160 700L1040 700L1030 810L170 810Z', p.linear([['#a8643a', 0], ['#5a2e1a', 1]])));
      p.path('M276 572L924 572L996 688L204 688Z', p.radial([['#b03a50', 0], ['#7a1c34', 0.6], ['#3a0a18', 1]], 0.5, 0.4, 0.7)).line('M160 700L1040 700', '#f0b080', 4).circle(600, 756, 20, p.radial([['#fff0b8', 0], [BRASS, 0.5], ['#5a3410', 1]], 0.36, 0.3, 0.7));
      p.group({ transform: 'translate(620 632) scale(1.05 .62)' }, () => studyKeyFlat(p));
      p.glow(620, 630, 260, 110, '#ffe6a8', 0.4);
      p.vignette('#05050e', 0.75);
    },
  },

  writingbox(p) {
    backdrop(p, '#5a5a72', '#12101a', 0.3, 0.25);
    p.group({ filter: p.blur(8), opacity: 0.8 }, () => p.group({ transform: 'translate(20 -40)' }, () => { p.clip('M0 0H360V420H0Z', () => wetNight(p, 360, 420, { moon: [0.5, 0.3] })); p.line('M180 0V420M0 210H360M0 0H360V420H0Z', '#c8bca0', 14); }));
    surface(p, 520, '#5a3420');
    p.group({ filter: p.texture('cloth') }, () => p.path('M60 560L1140 560L1230 810L-30 810Z', '#2c5a44'));
    shade(p, 610, 742, 480, 50, 0.7, 18);
    // The lid, thrown back, and a lining of blue silk.
    p.group({ filter: p.texture('wood') }, () => p.path('M250 60L950 60L980 400L220 400Z', p.linear([['#a8643a', 0], ['#6a3820', 1]])));
    p.path('M284 90L916 90L940 384L260 384Z', p.linear([['#5a78b8', 0], ['#2c3f78', 1]]));
    for (let i = 0; i < 9; i += 1) p.line(`M${320 + i * 70} 92L${306 + i * 74} 382`, '#1c2a5a', 3, { opacity: 0.45 });
    p.path('M220 400L980 400L1030 520L170 520Z', '#1c100a').path('M250 412L950 412L990 510L210 510Z', p.linear([['#22305e', 0], ['#3f5a9a', 1]]));
    // The letter that was never sent, lifting clear.
    p.group({ transform: 'translate(600 330)' }, () => put(p, 0, 0, 1.55, () => letter(p)));
    p.group({ filter: p.texture('wood') }, () => p.path('M170 520L1030 520L1016 740L184 740Z', p.linear([['#b87044', 0], ['#7a4224', 0.5], ['#4a2414', 1]]))).line('M170 520L1030 520', '#f4c08c', 4);
    p.rect(286, 552, 628, 154, p.linear([['#fbe3a0', 0], [BRASS, 0.45], ['#7a5018', 1]]), { rx: 12 });
    [...'HOMES'].forEach((sign, i) => p.rect(310 + i * 118, 570, 106, 118, p.linear([['#5a4a38', 0], ['#fffaea', 0.35], ['#f4e8cc', 0.65], ['#5a4a38', 1]]), { rx: 5, stroke: '#3a2008', 'stroke-width': 3 }).text(363 + i * 118, 658, sign, '#2a1a24', 82, { 'font-weight': 700 }));
    p.glow(560, 300, 480, 360, '#ffd898', 0.35);
    p.vignette('#08060c', 0.72);
  },

  alibis(p) {
    p.group({ filter: p.texture('wood') }, () => p.rect(-10, -10, 1220, 820, '#4a2a1a'));
    p.rect(44, 50, 1120, 720, '#000', { rx: 60, opacity: 0.6, filter: p.blur(16) }).rect(40, 34, 1120, 724, p.linear([['#fbe3a0', 0], [BRASS, 0.5], ['#6a4214', 1]], 0, 0, 1, 1), { rx: 58 }).rect(54, 48, 1092, 696, p.radial([['#34343e', 0], ['#1c1c24', 0.6], ['#101016', 1]], 0.4, 0.35, 0.75), { rx: 48 });
    const chalk = { opacity: 0.85, filter: p.texture('cloth') };
    p.group(chalk, () => p.line('M120 252L600 78L1080 252M156 250V700M1044 250V700M156 474H1044M600 252V474M452 474V700M748 474V700M104 700H1096M156 252H1044', '#eceee6', 5));
    // Where each of them truly was.
    const rooms = [['cecily', 600, 176, 'Roof', 0.3], ['odette', 378, 362, 'Blue Bedroom', 0.42], ['julian', 822, 362, 'Library', 0.42], ['colonel', 304, 588, 'Music Room', 0.42], ['honoria', 600, 588, 'Conservatory', 0.42], ['edmund', 896, 588, 'Motor-house', 0.42]];
    for (const [id, x, y, place, size] of rooms) {
      const r = size * 150;
      p.circle(x, y - 14, r + 4, BRASS);
      p.clip(`M${x - r} ${y - 14}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`, () => { p.circle(x, y - 14, r, '#6a5648'); p.group({ transform: `translate(${x} ${y - 14 - r * 0.12}) scale(${size * 1.3})` }, () => bust(p, id)); });
      if (id === 'cecily') p.text(x + r + 16, y - 4, place, '#f4f4ec', 32, { 'font-family': HAND, 'text-anchor': 'start' });
      else p.text(x, y + r + 24, place, '#f4f4ec', 32, { 'font-family': HAND });
    }
    // The word that Mr Crane keeps looking at.
    p.line('M506 686C560 698 640 698 698 684', '#f4d06a', 5);
    p.path('M985 720l58 -22l7 16l-58 22Z', '#f4f4ec').circle(960, 734, 5, '#f4f4ec', { opacity: 0.5 });
    p.glow(420, 130, 520, 320, '#ffd89a', 0.2);
    p.vignette('#0a0606', 0.55);
  },

  ferncase(p) {
    p.rect(0, 0, WIDE, HIGH, p.radial([['#6a9a6a', 0], ['#234a3c', 0.5], ['#0a1c1c', 1]], 0.5, 0.45, 0.75));
    for (const [x, y, size, colour] of [[250, 560, 7.4, '#4f8a4c'], [600, 500, 6.6, '#7ab868'], [960, 560, 7.4, '#3f7a4a'], [430, 600, 5.8, '#8ac474'], [790, 610, 5.8, '#5f9e58']]) put(p, x, y, size, () => fern(p, { fronds: 12, reach: 58, colour }));
    // Moss, and the handkerchief it was wrapped in.
    p.path('M-10 830L-10 620C200 560 400 600 600 590C820 576 1040 570 1210 630L1210 830Z', p.radial([['#7a9a4a', 0], ['#3f5e30', 0.6], ['#1c2e1c', 1]], 0.5, 0.2, 0.8));
    shade(p, 610, 716, 390, 60, 0.55, 20);
    p.path('M250 690C330 600 420 640 520 588C640 560 720 620 830 604C900 640 990 650 970 706C920 780 800 760 690 786C560 800 440 780 340 772C290 760 230 740 250 690Z', p.linear([['#ffffff', 0], ['#ece4ec', 0.6], ['#b8acc4', 1]]), { stroke: '#fff', 'stroke-width': 4, 'stroke-dasharray': '3 8' });
    p.line('M340 680C420 650 470 690 560 640M880 650C800 660 780 700 700 690M420 760C480 740 540 760 600 740M760 760C820 740 860 730 930 716', '#a89cb8', 4, { opacity: 0.7 });
    p.text(900, 712, 'H.V.', '#7a6aa0', 40, { 'font-family': HAND, transform: 'rotate(-8 900 712)' });
    put(p, 590, 580, 1.42, () => star(p));
    p.glow(590, 600, 420, 260, '#e8f6ff', 0.5);
    for (const [x, y, r] of [[352, 510, 30], [822, 520, 26], [610, 430, 18], [700, 716, 22]]) gleam(p, x, y, r, '#f4fbff');
    // The case, with its door standing open.
    for (const [x, w] of [[0, 54], [1146, 54]]) p.rect(x, 0, w, HIGH, p.linear([['#8ab4a0', 0], ['#4a7262', 0.5], ['#1c3228', 1]], 0, 0, 1, 0));
    p.rect(0, 0, WIDE, 84, p.linear([['#7aa892', 0], ['#33564a', 1]])).rect(0, 80, WIDE, 7, BRASS);
    const pressed = ['snowdrop', 'rosemary', 'hyacinth', 'bluebell'];
    [['bluebell', '#5a7ae0'], ['foxglove', '#d8609e'], ['hyacinth', '#a478e0'], ['rosemary', '#9cc0f4'], ['snowdrop', '#ffffff'], ['rose', '#f8cc48']].forEach(([id, colour], i) => {
      const x = 150 + i * 180;
      const down = pressed.includes(id);
      if (down) p.glow(x, 42, 90, 70, '#fff0b8', 0.7);
      p.circle(x, 42, 32, BRASS, { stroke: '#4a2c0a', 'stroke-width': 2 }).circle(x, 42, 26, down ? '#fffbe8' : '#c8ccb4');
      for (let k = 0; k < 6; k += 1) p.ellipse(x, 31, 6, 10, colour, { transform: `rotate(${k * 60} ${x} 42)`, stroke: mix(colour, '#2a1a4a', 0.5), 'stroke-width': 1.2 });
      p.circle(x, 42, 5, '#f4d060');
    });
    p.path('M54 88L210 150L210 800L54 830Z', '#d8f4ec', { opacity: 0.16 }).path('M90 100L140 122L120 800L70 806Z', '#fff', { opacity: 0.16 }).line('M210 150V800M54 88L210 150', '#8ab4a0', 10);
    p.vignette('#041010', 0.7);
  },

  truth(p) {
    p.rect(0, 0, WIDE, HIGH, p.radial([['#5a6a5e', 0], ['#26322f', 0.6], ['#0c1012', 1]], 0.5, 0.3, 0.8));
    // The late Earl and his bride look on.
    p.rect(396, -240, 408, 520, p.linear([['#f4d490', 0], [GILT, 0.4], ['#6a4214', 1]], 0, 0, 1, 1)).clip('M424 -210H776V252H424Z', () => p.group({ transform: 'translate(424 -222)' }, () => weddingPortrait(p, 352, 476)));
    // Everyone holds their breath.
    for (const [id, x, y, size] of [['edmund', 150, 300, 1.05], ['cecily', 1050, 312, 1.02], ['julian', 906, 270, 0.98], ['odette', 292, 288, 1]]) p.group({ transform: `translate(${x} ${y}) scale(${size * 1.2})` }, () => bust(p, id));
    p.rect(0, 0, WIDE, HIGH, p.linear([['#0c1018', 0, 0.35], ['#0c1018', 0.38, 0.4], ['#0c1012', 0.62, 1], ['#0c1012', 1, 1]]));
    shade(p, 612, 640, 330, 300, 0.5, 34);
    p.group({ transform: 'translate(600 372) scale(2.25)' }, () => bust(p, 'honoria'));
    // The letter, held out to her.
    shade(p, 640, 770, 300, 50, 0.6, 20);
    p.group({ transform: 'translate(620 700)' }, () => put(p, 0, 0, 1.18, () => letter(p), 4));
    p.glow(600, 330, 420, 360, '#ffcc88', 0.42);
    p.vignette('#06060c', 0.78, 0.5, 0.45);
  },

  // For the last page: the doors open, the rain over, and forty lit windows.
  ending(p) {
    p.rect(0, 0, WIDE, HIGH, p.linear([['#101c40', 0], ['#2c4880', 0.4], ['#7a8ab4', 0.6], ['#c8a49a', 0.68]]));
    for (let i = 0; i < 130; i += 1) p.circle(p.random(200, 1000), p.random(0, 360), p.random(0.7, 2.3), '#fff6e0', { opacity: p.random(0.3, 1) });
    p.glow(820, 130, 260, 220, '#dfeaff', 0.6).circle(820, 128, 40, p.radial([['#ffffff', 0], ['#f0f0ec', 0.7], ['#d0d8e0', 1]]));
    for (const [x, y, rx] of [[380, 210, 190], [700, 260, 240], [960, 180, 160]]) p.ellipse(x, y, rx, 16, '#c8d4ec', { opacity: 0.3, filter: p.blur(10) });
    p.path('M160 500C320 420 460 470 620 440C800 408 920 460 1060 430L1060 620L160 620Z', '#1c2c4a').path('M160 560C340 500 520 540 680 520C860 500 960 530 1060 514L1060 700L160 700Z', '#14243a');
    // Nether Thornleigh.
    for (let i = 0; i < 20; i += 1) {
      const row = Math.floor(i / 7);
      const x = 296 + (i % 7) * 92 + row * 34;
      const y = 500 + row * 34 - Math.sin((x / 1200) * Math.PI * 2) * 12;
      p.path(`M${x - 24} ${y}V${y - 24}L${x} ${y - 42}L${x + 24} ${y - 24}V${y}Z`, '#0c1626').path(`M${x + 9} ${y - 34}V${y - 50}H${x + 15}V${y - 30}Z`, '#0c1626').rect(x - 15, y - 21, 10, 12, '#ffd668').rect(x + 5, y - 21, 10, 12, '#ffd668').glow(x, y - 15, 44, 34, '#ffb84a', 0.55);
      p.line(`M${x + 12} ${y - 52}q-7 -12 3 -22t0 -20`, '#c8d4ec', 3, { opacity: 0.35, filter: p.blur(2) });
    }
    // The drive, still wet, and the steps.
    p.path('M160 640C400 600 800 600 1060 640L1060 830L160 830Z', '#1a2a34').path('M560 606C540 680 420 740 330 830L890 830C800 740 660 680 640 606Z', p.linear([['#8a94a8', 0], ['#46506a', 1]])).path('M588 620C580 700 520 770 500 830L560 830C570 770 600 700 604 620Z', '#dfe8ff', { opacity: 0.35, filter: p.blur(5) });
    for (let i = 0; i < 3; i += 1) p.rect(170 - i * 30, 706 + i * 34, 860 + i * 60, 34, p.linear([['#e8dcc8', 0], ['#a89c94', 0.25], ['#5a5460', 1]]));
    // The front doors, swung wide, and the light of the hall.
    for (const side of [0, 1]) p.group({ transform: side ? 'translate(1200 0) scale(-1 1)' : '' }, () => {
      p.group({ filter: p.texture('wood') }, () => p.path('M-10 -10L200 60L200 760L-10 830Z', p.linear([['#8a5230', 0], ['#3a2014', 1]], 0, 0, 1, 0)));
      for (const [a, b] of [[80, 330], [400, 690]]) p.path(`M30 ${a - 14}L164 ${a + 26}L164 ${b - 10}L30 ${b + 20}Z`, '#2a160c').path(`M44 ${a + 8}L152 ${a + 40}L152 ${b - 24}L44 ${b}Z`, '#6a3c22');
      p.line('M200 60V760', '#f0c080', 5).circle(178, 420, 14, p.radial([['#fff0b8', 0], [BRASS, 0.5], ['#5a3410', 1]], 0.36, 0.3, 0.7));
    });
    p.path('M200 -10L1000 -10L1000 60C860 20 340 20 200 60Z', '#4a2a1a').line('M200 60C340 20 860 20 1000 60', '#f0c080', 5);
    p.path('M160 830L200 760L1000 760L1040 830Z', '#ffcf8a', { opacity: 0.4, filter: p.blur(12) }).glow(600, 830, 640, 160, '#ffc070', 0.5).glow(60, 420, 260, 460, '#ffb860', 0.35).glow(1140, 420, 260, 460, '#ffb860', 0.35);
    p.vignette('#0a0814', 0.5);
  },
};

// The key and its label, laid flat in the drawer.
function studyKeyFlat(p) {
  put(p, 0, 0, 1, () => studyKey(p), 74);
}

// ---- Carried. Each is centred on a clear 400 by 400. ----

const items = {
  'blank-sheet': (p) => put(p, 200, 200, 1, () => sheet(p, () => p.path('M-122 26L122 20L122 34L-122 40Z', '#b8283a').path('M0 28C-40 0 -56 26 -34 38C-20 44 -6 36 0 30C8 2 52 -4 48 24C44 42 14 40 0 30Z', '#d8404e', { stroke: '#6a0f1a', 'stroke-width': 1.4 }).path('M-4 34L-24 78L-10 72L-2 84L8 36ZM6 34L32 74L18 72L10 84Z', '#a81e2c')), -6),
  'spirit-lamp': (p) => put(p, 194, 350, 1.42, () => spiritLamp(p)),
  'glue-pot': (p) => put(p, 196, 342, 1.24, () => gluePot(p)),
  'reading-glass': (p) => put(p, 188, 188, 1.12, () => readingGlass(p), -32),
  'smelling-salts': (p) => put(p, 200, 202, 1.62, () => salts(p), 6),
  'study-key': (p) => put(p, 214, 196, 1.2, () => studyKey(p)),
  'earl-letter': (p) => put(p, 196, 200, 1.18, () => letter(p)),
  star: (p) => put(p, 200, 186, 1.08, () => star(p)),
};

export default { ...things, ...solved, ...Object.fromEntries(Object.entries(items).map(([id, paint]) => [`item:${id}`, paint])) };
