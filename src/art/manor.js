// Thornleigh Hall, midsummer night, 1926. One picture for each place.
//
// `see` says what the player may know: see.shown(object), see.taken(item),
// see.solved(puzzle) and see.ready(puzzle). A picture must never show something
// that the story has not reached yet.
import { weddingPortrait } from './close/portrait.js';
import { mix } from './kit.js';
import { FIGURES } from './people.js';
import {
  BRASS, GILT, ancestor, boards, bookcase, candelabrum, candle, candlestick, casement, chair, door, drape, fern, flame, flat, lamp,
  moulding, palm, panelling, paper, picture, pot, rug, table, tiles, wall, wetNight,
} from './props.js';

const X = [1, 0, 0];
const BACK = [0, 0, -1];

// The three walls that can be seen from the open side of a room.
const walls = (left, right, far) => ({
  back: wall([left, 0, far], X, BACK),
  left: wall([left, 0, far], BACK, X),
  right: wall([right, 0, far], BACK, [-1, 0, 0]),
});

// ---- The Great Hall: marble, moonlight and a cold hearth ----

function stars(p, w, h, count) {
  p.rect(0, 0, w, h, p.linear([['#101c40', 0], ['#2c4880', 0.6], ['#7a8ab4', 1]]));
  for (let i = 0; i < count; i += 1) p.circle(p.random(0, w), p.random(0, h * 0.7), p.random(0.5, 1.2), '#fff6e0', { opacity: p.random(0.5, 1) });
}

// Nether Thornleigh from the front steps, between the two open doors. The canvas
// is 170 by 250, and there are forty lit windows in twenty cottages.
function village(p) {
  stars(p, 170, 170, 50);
  p.glow(112, 42, 46, 40, '#dfeaff', 0.7).circle(112, 42, 8, '#f6f6f0');
  p.path('M0 128C40 112 100 122 170 108L170 250L0 250Z', '#1c2c4a').path('M0 150C50 136 110 146 170 134L170 250L0 250Z', '#14243a');
  for (let i = 0; i < 20; i += 1) {
    const [x, y] = [36 + (i % 7) * 15 + Math.floor(i / 7) * 5, 136 + Math.floor(i / 7) * 12 - (i % 7) * 0.8];
    p.path(`M${x - 5} ${y}V${y - 5}L${x} ${y - 9}L${x + 5} ${y - 5}V${y}Z`, '#0c1626').rect(x - 3.4, y - 4.6, 2.4, 3, '#ffd668').rect(x + 1, y - 4.6, 2.4, 3, '#ffd668').glow(x, y - 3, 9, 7, '#ffb84a', 0.5);
  }
  p.path('M66 176C60 200 44 226 26 250L144 250C126 226 110 200 104 176Z', p.linear([['#8a94a8', 0], ['#46506a', 1]]));
  for (const side of [0, 1]) p.path(side ? 'M170 0L144 16L144 226L170 250Z' : 'M0 0L26 16L26 226L0 250Z', p.linear([['#5a3420', 0], ['#22120c', 1]], side, 0, 1 - side, 0));
}

const hall = {
  focus: 0.47,
  camera: {
    seed: 3,
    eye: [0.1, 1.62, -4.6],
    focal: 1080,
    horizon: 440,
    ambient: '#363c58',
    lights: [
      { at: [0, 3.4, 2], colour: '#ffc583', power: 1.75, reach: 2.9 },
      { at: [-3.7, 2.9, 2.6], colour: '#8db6f0', power: 1.05, reach: 2.2 },
      { at: [2.6, 1.9, 0.6], colour: '#ffb060', power: 0.95, reach: 1.5 },
      { at: [-0.5, 2.6, 6], colour: '#ffbe78', power: 1, reach: 1.7 },
    ],
  },
  paint(p, see) {
    const oak = '#6a4026';
    const paint = '#3d5650';
    const { back, left, right } = walls(-4.6, 4.9, 7);

    p.face([[-4.6, 4.7, -4], [4.9, 4.7, -4], [4.9, 4.7, 7], [-4.6, 4.7, 7]], '#4a3a30');
    for (let z = 6.4; z > -3; z -= 1.5) p.box({ x: 0.15, y: 4.46, z, w: 9.5, h: 0.24, d: 0.26, colour: '#3c2618' });
    flat(p, back, 0, 0, 9.5, 4.7, paint);
    flat(p, left, 0, 0, 11, 4.7, paint);
    flat(p, right, 0, 0, 11, 4.7, paint);
    panelling(p, back, 0, 0, 9.5, 1.25, 9, oak);
    panelling(p, left, 0, 0, 11, 1.25, 10, oak);
    for (const [W, length] of [[back, 9.5], [left, 11], [right, 11]]) {
      flat(p, W, 0, 1.22, length, 1.34, mix(oak, '#fff', 0.16), { out: 0.05 });
      flat(p, W, 0, 4.4, length, 4.56, mix(oak, '#fff', 0.05), { out: 0.08 });
      flat(p, W, 0, 4.36, length, 4.4, GILT, { out: 0.08 });
    }
    tiles(p, -4.6, -4, 5, 7, 0.8, ['#e6dfd2', '#23252c'], { shine: 0.6 });

    // The hearth. No fire tonight.
    const f = 3.1;
    p.shadow([back(f - 0.2, 0, 0.5), back(f + 2.2, 0, 0.5), back(f + 2.2, 0, 1), back(f - 0.2, 0, 1)], 0.5, 12);
    flat(p, back, f + 0.36, 0, f + 1.64, 1.16, '#0c0a0c', { out: 0.1, flat: true });
    flat(p, back, f + 0.5, 0, f + 1.5, 0.92, '#1a1518', { out: 0.02, flat: true });
    for (const u of [f, f + 1.64]) p.box({ x: -4.6 + u + 0.18, z: 6.82, w: 0.36, d: 0.36, h: 1.2, colour: '#b9ae9c' });
    p.box({ x: -4.6 + f + 1, z: 6.8, y: 1.14, w: 2.1, d: 0.4, h: 0.22, colour: '#c4b9a6' });
    p.box({ x: -4.6 + f + 1, z: 6.76, y: 1.36, w: 2.34, d: 0.52, h: 0.08, colour: '#d2c7b4' });
    for (let i = 0; i < 5; i += 1) p.box({ x: -4.6 + f + 0.62 + i * 0.19, z: 6.62, y: 0.12, w: 0.03, d: 0.3, h: 0.16, colour: '#3a3438' });
    p.sprite(-4.6 + f + 1, 0.14, 6.6, () => p.path('M-34 0C-30 -12 -10 -14 0 -10C14 -16 30 -12 34 0Z', '#3a2a22').path('M-28 -4L20 -12L24 -8L-24 1Z', '#5a4030').path('M-20 -10L28 -2L26 2L-22 -5Z', '#4a3226'));
    candlestick(p, -4.6 + f + 0.02, 1.44, 6.72, 0.26);
    candlestick(p, -4.6 + f + 1.98, 1.44, 6.72, 0.26);

    picture(p, back, f + 0.12, 1.72, 1.76, 2.3, () => weddingPortrait(p, 154, 208), { size: 0.12 });
    p.spotAround('portrait', [back(f + 0.12, 1.72), back(f + 1.88, 4.02)]);

    // Ancestors, watching.
    picture(p, back, 2.05, 2.15, 0.82, 1.15, () => ancestor(p, 66, 99, { coat: '#2a3a4a', hat: '#1a1418', ruff: '#e8e0d0' }), { size: 0.08 });
    picture(p, back, 0.72, 2.75, 1, 1.3, () => ancestor(p, 82, 112, { coat: '#5a2a2a', hair: '#d8d0c4' }), { size: 0.09 });
    picture(p, left, 0.8, 2, 0.95, 1.35, () => ancestor(p, 77, 117, { coat: '#3a3a26', hair: '#7a5a3a' }), { size: 0.09 });

    // The dining room, and the green baize door to the servants' side.
    door(p, back, 0.62, 1.24, 2.3, '#5a3420', { columns: 2, frame: oak });
    p.spotAround('to:dining', [back(0.62, 0), back(1.86, 2.3)]);
    door(p, back, 5.75, 0.98, 2.2, '#2f6a48', { rows: [1], columns: 1, frame: oak });
    const [dx, dy, ds] = p.at(...back(5.86, 1.1, 0.03));
    for (let i = 0; i < 5; i += 1) for (let j = 0; j < 9; j += 1) p.circle(dx + ds * (0.02 + i * 0.185), dy - ds * (0.86 - j * 0.2), 1.3, BRASS, { opacity: 0.8 });
    p.spotAround('to:passage', [back(5.75, 0), back(6.73, 2.2)]);

    // The front door, bolted, with the storm in the fanlight. Once the truth is
    // told it stands open, and the rain has stopped.
    const u = 2.95;
    const opened = see.solved('truth');
    door(p, left, u, 1.7, 2.5, '#38221a', { columns: 2, frame: oak, knob: null, ajar: opened });
    if (opened) p.on([left(u, 2.5, 0.02), left(u + 1.7, 2.5, 0.02), left(u + 1.7, 0, 0.02), left(u, 0, 0.02)], 170, 250, () => village(p));
    p.on([left(u, 3.3, 0.03), left(u + 1.7, 3.3, 0.03), left(u + 1.7, 2.66, 0.03), left(u, 2.66, 0.03)], 170, 64, () => {
      p.clip('M0 64C0 22 36 0 85 0C134 0 170 22 170 64Z', () => (opened ? stars(p, 170, 64, 26) : wetNight(p, 170, 64, { trees: false, moon: [0.45, 0.6], glow: '#d8e8fa' })));
      p.line('M85 64L85 0M85 64L28 14M85 64L142 14M85 64L2 42M85 64L168 42M0 64C0 22 36 0 85 0C134 0 170 22 170 64Z', '#4a2e1c', 5);
    });
    if (!opened) for (const v of [0.45, 2.05]) flat(p, left, u + 0.16, v, u + 1.54, v + 0.09, '#5a5a66', { out: 0.07 });
    p.beam([p.at(...left(u, opened ? 2.4 : 3.2)), p.at(...left(u + 1.7, opened ? 2.3 : 3.1)), p.at(-1.7, 0, 0.9), p.at(-2.4, 0, 3.4)], '#7fb0f0', opened ? 0.42 : 0.26, 20);
    p.beam([p.at(-3.5, 0, 1.4), p.at(-1.9, 0, 1), p.at(-1.7, 0, 2.6), p.at(-3.4, 0, 3)], '#9cc4f8', 0.3, 12);

    // The door at the head of the stairs, and then the stairs. They climb the
    // right-hand wall, so the far, high steps come first.
    const rise = 0.17;
    const run = 0.33;
    const foot = 0.95;
    const landing = 16 * rise;
    door(p, wall([-4.6, landing, 6.98], X, BACK), 7.85, 0.86, 1.72, '#4a2c1c', { frame: oak });
    p.spotAround('to:study', [back(7.8, landing), back(8.76, landing + 1.78)]);
    p.face([[2.55, landing, 7], [4.9, landing, 7], [4.9, landing, foot + 15 * run], [2.55, landing, foot + 15 * run]], '#7a4c2e');
    for (let i = 15; i >= 0; i -= 1) {
      const z = foot + i * run;
      const y = (i + 1) * rise;
      p.face([[2.55, y, z + run], [4.9, y, z + run], [4.9, y, z], [2.55, y, z]], '#7a4c2e', { shine: 0.3 });
      p.face([[2.55, y, z], [4.9, y, z], [4.9, y - rise, z], [2.55, y - rise, z]], '#5a3520');
      p.face([[3.05, y + 0.004, z + run], [4.5, y + 0.004, z + run], [4.5, y + 0.004, z], [3.05, y + 0.004, z]], '#9c343a');
      p.face([[3.05, y, z - 0.004], [4.5, y, z - 0.004], [4.5, y - rise, z - 0.004], [3.05, y - rise, z - 0.004]], '#74222a');
      p.face([[3.05, y - rise + 0.03, z - 0.02], [4.5, y - rise + 0.03, z - 0.02], [4.5, y - rise + 0.012, z - 0.02], [3.05, y - rise + 0.012, z - 0.02]], BRASS);
      if (i === 3 && see.shown('cecily')) {
        p.sprite(3.95, y - 0.44, z + 0.1, () => {
          FIGURES.seatedLady(p, 'cecily', { dress: '#2f7a78', trim: '#e8dcae', long: false, sleeves: false, tilt: -5, hat: true });
          p.path('M-17 -73L0 -69L17 -73L18 -58L0 -53L-18 -58Z', '#28406a').path('M-15 -72L0 -68L0 -55L-16 -59Z', '#efe6cc').path('M15 -72L0 -68L0 -55L16 -59Z', '#cfc4ac').circle(-8, -65, 1.1, '#28406a').circle(-5, -61, 0.8, '#28406a').circle(7, -64, 1.2, '#28406a').line('M-11 -62L-8 -65L-5 -61', '#28406a', 0.5);
        });
        p.spot('cecily', 3.95, y - 0.44, z + 0.1, 0.66, 1.52);
      }
    }
    p.face([[2.55, 0, foot], [2.55, 0, 7], [2.55, landing, 7], [2.55, landing, foot + 15 * run], [2.55, rise, foot]], '#4e2e1c', { normal: [-1, 0, 0] });
    for (let i = 3; i < 15; i += 3) {
      const [z0, z1] = [foot + i * run + 0.12, foot + (i + 3) * run - 0.12];
      const top = (z) => ((z - foot) / run) * rise - 0.06;
      p.face([[2.54, 0.16, z0], [2.54, 0.16, z1], [2.54, top(z1), z1], [2.54, top(z0), z0]], '#3a2014', { normal: [-1, 0, 0] });
      p.face([[2.535, 0.21, z0 + 0.05], [2.535, 0.21, z1 - 0.05], [2.535, top(z1) - 0.07, z1 - 0.05], [2.535, top(z0) - 0.03, z0 + 0.05]], '#5c3824', { normal: [-1, 0, 0] });
    }
    for (let i = 14; i >= 0; i -= 1) {
      p.lathe(2.6, (i + 1) * rise, foot + i * run + 0.16, [[0.022, 0], [0.034, 0.14], [0.016, 0.3], [0.024, 0.5], [0.016, 0.8]], '#9a6640', { shine: 0.3 });
    }
    const railAt = (i, up) => p.at(2.6, i * rise + up, foot + i * run);
    p.poly([railAt(0.4, 1.02), railAt(16, 0.98), railAt(16, 0.9), railAt(0.4, 0.93)], mix(oak, '#fff', 0.1));
    p.poly([railAt(0.4, 1.02), railAt(16, 0.98), railAt(16, 0.965), railAt(0.4, 1.0)], '#e0a468');
    p.box({ x: 2.6, z: foot - 0.05, w: 0.2, d: 0.2, h: 1.16, colour: '#6e4428' });
    p.box({ x: 2.6, z: foot - 0.05, y: 1.16, w: 0.26, d: 0.26, h: 0.05, colour: '#8a5a36' });
    candelabrum(p, 2.6, 1.21, foot - 0.05, 0.4, { arms: 4, spread: 0.2 });

    // The porter's chair, with Lady Honoria in it, guarding the door.
    const [cx, cz] = [-2.55, 1.25];
    p.footprint(cx, cz, 1, 0.9, 0.7, 14);
    p.sprite(cx, 0, cz + 0.2, () => {
      p.path('M-46 0L-46 -112C-48 -170 -30 -190 0 -190C30 -190 48 -170 46 -112L46 0Z', p.linear([['#8a4034', 0], ['#622823', 0.5], ['#2c1012', 1]], 0, 0, 1, 0));
      p.path('M-36 -44L-36 -112C-36 -158 -24 -176 0 -176C24 -176 36 -158 36 -112L36 -44Z', p.linear([['#240c10', 0], ['#54211f', 0.6], ['#3c161b', 1]]));
      for (let i = 0; i < 4; i += 1) for (let j = 0; j < 5; j += 1) p.circle(-24 + j * 12 + (i % 2) * 6 - 3, -150 + i * 20, 1.5, '#c98a4a', { opacity: 0.8 });
      p.line('M-43 -4L-43 -112C-45 -166 -28 -186 0 -186C28 -186 45 -166 43 -112L43 -4', '#d8a45a', 1.6, { 'stroke-dasharray': '.6 4.2' });
      p.rect(-36, -52, 72, 14, '#6e2f2a').rect(-40, -38, 80, 34, p.linear(['#4a1e1c', '#240e10']));
    });
    p.sprite(cx, 0.02, cz, () => FIGURES.seatedLady(p, 'honoria', { dress: '#262032', trim: '#a8a2cc', long: true, hat: true }));
    p.sprite(cx, 0, cz - 0.12, () => {
      p.path('M-50 0L-50 -62C-50 -74 -34 -76 -32 -64L-30 0Z', p.linear([['#9a5040', 0], ['#5a2420', 1]], 0, 0, 1, 0)).path('M50 0L50 -62C50 -74 34 -76 32 -64L30 0Z', p.linear([['#6a2c26', 0], ['#2c1012', 1]], 0, 0, 1, 0));
      p.ellipse(-41, -64, 9, 7, '#a85c48').ellipse(41, -64, 9, 7, '#6a2c26');
    });
    p.sprite(cx + 0.3, 0, cz - 0.25, () => p.line('M0 0L-8 -80', '#1c1210', 2.6).line('M0 0L-8 -80', '#b08a5e', 0.8).path('M-16 -80C-12 -88 0 -87 0 -79L-9 -77Z', '#dfe6ee'));
    p.spot('honoria', cx, 0, cz, 1, 1.9);

    // At the last, the whole household gathers beneath the portrait.
    if (see.ready('truth') || see.solved('truth')) {
      const stand = (x, z, draw) => p.sprite(x, 0, z, draw);
      stand(-1.75, 4.6, () => FIGURES.gentleman(p, 'edmund'));
      stand(-1.15, 4.9, () => FIGURES.lady(p, 'odette', { dress: '#5a4a72' }));
      stand(0.95, 4.9, () => FIGURES.gentleman(p, 'julian'));
      stand(1.5, 4.5, () => FIGURES.gentleman(p, 'colonel', { coat: '#7a1f26', trousers: '#17151f', arms: 'glass' }));
      stand(2.05, 5, () => FIGURES.gentleman(p, 'crane', { waistcoat: '#1c1a24' }));
      p.spotAround('truth', [[-0.85, 0.75, 4.6], [0.55, 1.75, 4.6]]);
    }

    // The hall table: a programme on its stand, and a salver.
    const [tx, tz] = [0.35, 0.1];
    p.footprint(tx, tz, 1.5, 1.2, 0.65, 16);
    p.lathe(tx, 0, tz, [[0.34, 0], [0.3, 0.05], [0.09, 0.12], [0.13, 0.32], [0.07, 0.5], [0.12, 0.72]], '#5a3420', { shine: 0.4 });
    p.lathe(tx, 0.72, tz, [[0.78, 0], [0.82, 0.02], [0.82, 0.05]], '#8a5230', { smooth: false, shine: 0.7 });
    p.lathe(tx + 0.02, 0.77, tz + 0.34, [[0.07, 0], [0.12, 0.1], [0.05, 0.22], [0.08, 0.27]], '#4a6a9a', { shine: 0.6, open: true });
    p.sprite(tx + 0.02, 1.03, tz + 0.34, () => {
      fern(p, { fronds: 9, reach: 24, colour: '#4a7048', droop: 0.5 });
      for (const [x, y, r, c] of [[-14, -18, 6.5, '#e8c2b4'], [0, -26, 7.5, '#f2ddd0'], [13, -17, 6.5, '#d89a96'], [-5, -12, 6, '#d88a8c'], [7, -11, 5.4, '#f0d0c2'], [-22, -8, 4.6, '#e0a8a0']]) {
        p.circle(x, y, r, c).path(`M${x - r} ${y}A${r} ${r} 0 0 0 ${x + r} ${y}Q${x} ${y - r * 0.4} ${x - r} ${y}Z`, mix(c, '#5a2030', 0.35)).circle(x, y - r * 0.1, r * 0.42, mix(c, '#7a2a3a', 0.3));
      }
    });
    p.sprite(tx - 0.42, 0.77, tz - 0.12, () => {
      p.path('M-3 0L-15 -34L15 -34L19 0Z', '#5a3a22').path('M-14 -39L15 -39L18 -3L-11 -3Z', '#f6ecd2').line('M-6 -33L8 -33', '#7a2a2a', 1.6).line('M-8 -27L11 -27M-8 -22L12 -22M-7 -17L12 -17M-7 -12L13 -12M-6 -7L10 -7', '#6a5240', 0.9);
    });
    p.spot('programme', tx - 0.42, 0.77, tz - 0.12, 0.4, 0.42);
    p.lathe(tx + 0.42, 0.775, tz - 0.16, [[0.2, 0], [0.23, 0.02]], '#cfd4dc', { metal: 0.9, smooth: false });
    paper(p, tx + 0.42, 0.8, tz - 0.16, 0.26, 0.17, { yaw: -18, colour: '#e8cf9a', lines: 0 });
    p.sprite(tx + 0.44, 0.83, tz - 0.2, () => p.line('M-15 1L10 -5', '#d8dce4', 1.4).line('M10 -5L17 -6.6', BRASS, 2.4));
    p.spot('telegram', tx + 0.42, 0.72, tz - 0.16, 0.5, 0.2);

    // The chandelier.
    const [hx, hy, hs] = p.at(0, 3.55, 2.2);
    p.line(`M${hx} ${hy - hs}L${hx} ${hy}`, '#6a4a22', 4);
    p.sprite(0, 3.2, 2.2, () => {
      p.path('M0 -48C-14 -40 -10 -26 -4 -20C-10 -8 -6 6 0 12C6 6 10 -8 4 -20C10 -26 14 -40 0 -48Z', p.linear([['#7a4a1a', 0], ['#f8dc94', 0.35], ['#8a5a20', 1]], 0, 0, 1, 0));
      for (const reach of [-62, -40, 40, 62]) p.line(`M0 -6C${reach * 0.4} 14 ${reach} 8 ${reach} -10`, '#8a5a20', 3.4).line(`M0 -7C${reach * 0.4} 12 ${reach - 1} 7 ${reach - 1} -10`, '#f6d890', 1);
      for (let i = -6; i <= 6; i += 1) p.path(`M${i * 9.6} ${6 - Math.abs(i) * 0.6}l2 5l-2 6l-2 -6Z`, '#d8ecf6', { opacity: 0.75 });
    });
    for (const at of [-0.62, -0.4, 0.4, 0.62]) candle(p, at, 3.31, 2.2, 0.16, { halo: 0.36 });
    p.glow(hx, hy + 20, 640, 430, '#ffb866', 0.34);
    p.glow(860, 640, 520, 170, '#ffb060', 0.18);
    p.vignette('#04050c', 0.94, 0.47, 0.45);
  },
};

// ---- The Servants' Passage: scrubbed, practical, and full of bells ----

const passage = {
  focus: 0.45,
  camera: {
    seed: 11,
    eye: [0, 1.5, -2.7],
    focal: 1010,
    horizon: 470,
    ambient: '#41465a',
    lights: [
      { at: [-0.6, 2.5, 1.3], colour: '#ffd190', power: 1.5, reach: 2.2 },
      { at: [3, 2, 2.4], colour: '#8fb4e8', power: 0.6, reach: 1.5 },
    ],
  },
  paint(p, see) {
    const cream = '#cfc3a2';
    const green = '#4e6a58';
    const { back, left, right } = walls(-4.7, 4.7, 3);
    p.face([[-4.7, 2.95, -2], [4.7, 2.95, -2], [4.7, 2.95, 3], [-4.7, 2.95, 3]], '#a89c84');
    for (const z of [2.2, 1, -0.2]) p.box({ x: 0, y: 2.78, z, w: 9.4, h: 0.17, d: 0.2, colour: '#6a5a46' });
    for (const [W, length] of [[back, 9.4], [left, 6], [right, 6]]) {
      flat(p, W, 0, 0, length, 2.95, cream);
      flat(p, W, 0, 0, length, 1.16, green);
      // Glazed bricks, laid in courses.
      if (W === back) for (let row = 0; row < 7; row += 1) for (let i = 0; i < 24; i += 1) flat(p, W, i * 0.4 - (row % 2) * 0.2 + 0.008, row * 0.165 + 0.008, i * 0.4 - (row % 2) * 0.2 + 0.392, row * 0.165 + 0.157, mix(green, p.random() < 0.5 ? '#000' : '#cfe8c8', p.random(0, 0.12)), { shine: 0.4 });
      flat(p, W, 0, 1.16, length, 1.23, '#2e4438', { out: 0.03 });
    }
    for (let row = 0; row < 9; row += 1) for (let i = 0; i < 14; i += 1) {
      const z = 3 - row * 0.62;
      const x = -4.9 + i * 0.75 - (row % 2) * 0.35;
      p.face([[x + 0.01, 0, z - 0.01], [x + 0.74, 0, z - 0.01], [x + 0.74, 0, z - 0.61], [x + 0.01, 0, z - 0.61]], mix('#8a8478', p.random() < 0.5 ? '#3a3a44' : '#d8ccb4', p.random(0.05, 0.3)), { shine: 0.25 });
    }

    // Back through the baize door to the front of the house.
    door(p, back, 0.45, 1, 2.2, '#2f6a48', { rows: [1], columns: 1, frame: '#5a4a38', side: 1 });
    flat(p, back, 1.24, 0.95, 1.4, 1.35, BRASS, { out: 0.03, shine: 0.8 });
    p.spotAround('to:hall', [back(0.45, 0), back(1.45, 2.2)]);

    // The bell-board. Seven bells on coiled springs, a room beneath each.
    const [b0, b1] = [2.2, 6.35];
    p.shadow([back(b0 - 0.05, 1.88), back(b1 + 0.1, 1.88), back(b1 + 0.1, 2.66), back(b0 - 0.05, 2.66)], 0.5, 8);
    flat(p, back, b0, 1.92, b1, 2.68, '#5a3a24', { out: 0.04, shine: 0.3 });
    moulding(p, back, b0, 1.92, b1, 2.68, 0.05, '#7a5032', 0.04);
    flat(p, back, b0 + 0.08, 1.99, b1 - 0.08, 2.13, '#1c1712', { out: 0.05 });
    const names = ['MORNING', 'LIBRARY', 'MUSIC', 'BLUE', 'DINING', 'CONSERV.', 'BILLIARD'];
    names.forEach((name, i) => {
      const u = b0 + 0.36 + i * ((b1 - b0 - 0.72) / 6);
      const [x, y, z] = back(u, 2.36, 0.1);
      p.sprite(x, y, z, () => {
        const swung = see.solved('bells') && [1, 2, 3, 5].includes(i) ? 7 : 0;
        p.line('M-17 -20C-20 -32 2 -34 2 -22C2 -12 -14 -12 -14 -22C-14 -29 -3 -30 -3 -22', '#2a2422', 3.2).line('M-17 -20C-20 -32 2 -34 2 -22C2 -12 -14 -12 -14 -22C-14 -29 -3 -30 -3 -22', '#a8acb4', 1.6);
        p.group({ transform: `rotate(${swung} 0 -18)` }, () => {
          p.path('M0 -17C-9 -16 -9 -4 -15 5L15 5C9 -4 9 -16 0 -17Z', p.linear([['#7a4a18', 0], ['#ffe9a0', 0.3], [BRASS, 0.5], ['#6a3a10', 1]], 0, 0, 1, 0)).ellipse(0, 5, 15, 3.4, '#8a5a20').ellipse(0, 5.4, 11, 2, '#2a1608').circle(0, 8.4, 3, '#c98f3a').path('M-7 -4C-9 0 -10 2 -12 4', 'none', { stroke: '#fff6d0', 'stroke-width': 1.4, opacity: 0.8 });
        });
        p.text(0, 32, name, '#ecd9a4', 7.4, { 'letter-spacing': 0.7 });
      });
    });
    p.spotAround('bells', [back(b0, 1.92), back(b1, 2.7)]);
    // The butler's card beside it.
    p.shadow([back(6.62, 1.86), back(7.0, 1.86), back(7.0, 2.38), back(6.62, 2.38)], 0.5, 4);
    flat(p, back, 6.6, 1.9, 6.96, 2.4, '#f2e8cc', { out: 0.02, gain: 1.1 });
    for (let i = 0; i < 6; i += 1) flat(p, back, 6.65, 2.3 - i * 0.062, 6.9 - (i === 5 ? 0.12 : p.random(0, 0.05)), 2.312 - i * 0.062, '#5a4a6a', { out: 0.025 });
    p.sprite(...back(6.78, 2.37, 0.04), () => p.circle(0, 0, 1.8, BRASS));
    p.spotAround('bell-card', [back(6.55, 1.86), back(7.01, 2.44)]);

    // Copper pans on a rail, above the range of the lamp.
    flat(p, back, 2.25, 1.68, 4.5, 1.7, '#3a3230', { out: 0.06 });
    [[2.5, 0.15], [2.92, 0.13], [3.28, 0.11], [3.58, 0.095], [3.85, 0.08]].forEach(([u, r]) => {
      const [x, y, s] = p.at(...back(u, 1.45, 0.07));
      p.line(`M${x} ${y - s * 0.24}L${x} ${y - s * r}`, '#4a3a30', 3).circle(x + 3, y + 4, r * s, '#000', { opacity: 0.35, filter: p.blur(3) });
      p.circle(x, y, r * s, p.radial([['#ffc89a', 0], ['#c8703a', 0.45], ['#6a2c14', 1]], 0.38, 0.34, 0.75)).circle(x, y, r * s * 0.76, 'none', { stroke: '#ffd8b0', 'stroke-width': 1, opacity: 0.5 });
    });

    // The scullery sink under the window.
    casement(p, back, 7.25, 1.46, 0.95, 0.98, { frame: '#d8ccae', columns: 2, rows: 2, view: (_, w, h) => wetNight(p, w, h, { moon: [0.4, 0.3] }) });
    p.box({ x: 3.12, z: 2.6, w: 1.3, d: 0.75, h: 0.62, colour: '#7a6e5e' });
    p.box({ x: 3.12, z: 2.58, y: 0.62, w: 1.36, d: 0.8, h: 0.24, colour: '#cfc8ba', top: '#e0d9ca' });
    p.face([[2.54, 0.865, 2.9], [3.7, 0.865, 2.9], [3.7, 0.865, 2.26], [2.54, 0.865, 2.26]], '#3c3a3c');
    p.face([[2.58, 0.84, 2.88], [3.66, 0.84, 2.88], [3.66, 0.84, 2.3], [2.58, 0.84, 2.3]], see.shown('soot-cloth') ? '#0c0c10' : '#5a6468', { shine: 0.8 });
    p.sprite(3.12, 1.32, 2.94, () => p.line('M0 0L0 -8C0 -14 -14 -14 -14 -4L-14 6', '#8a6a34', 4).line('M-1 0L-1 -8C-1 -13 -13 -13 -13 -4', '#ffe9a8', 1).line('M-9 0L9 0', '#c89a4a', 2.6));
    if (see.shown('soot-cloth')) {
      p.sprite(3.1, 0.86, 2.42, () => {
        p.path('M-26 4C-30 -8 -14 -16 -4 -12C6 -20 24 -14 28 -2C26 6 10 8 0 6C-8 10 -22 10 -26 4Z', '#7a746e').path('M4 -14C14 -18 26 -12 28 -2C26 6 10 8 0 6C8 0 8 -8 4 -14Z', '#3a3638').line('M-18 -4C-8 -8 0 -4 8 -8M-10 2C0 -2 8 2 18 -4', '#1a181c', 1.8);
        p.path('M20 -6C32 -2 38 14 36 30L28 28C30 16 26 6 16 4Z', '#5a5452').path('M22 -4C30 2 34 14 33 29', 'none', { stroke: '#1a181c', 'stroke-width': 2, opacity: 0.7 });
      });
      p.spot('soot-cloth', 3.16, 0.6, 2.42, 0.9, 0.52);
    }

    // The back door, with the chauffeur's slate beside it.
    door(p, right, 0.5, 0.95, 2.1, '#4a4238', { frame: '#5a4a38', rows: [1, 1], columns: 1 });
    if (see.shown('motor-slate')) {
      p.shadow([back(8.5, 1.2), back(9.1, 1.2), back(9.1, 1.94), back(8.5, 1.94)], 0.5, 5);
      flat(p, back, 8.48, 1.24, 9.04, 1.94, '#8a5a34', { out: 0.04 });
      flat(p, back, 8.53, 1.29, 8.99, 1.89, '#26292e', { out: 0.045 });
      for (let i = 0; i < 5; i += 1) flat(p, back, 8.57, 1.8 - i * 0.1, 8.83 + p.random(0, 0.11), 1.815 - i * 0.1, '#d8dcd8', { out: 0.05, opacity: 0.75 });
      p.spotAround('motor-slate', [back(8.43, 1.2), back(9.08, 1.98)]);
    }
    if (see.shown('menu')) {
      p.shadow([back(5.02, 1.26), back(5.46, 1.26), back(5.46, 1.82), back(5.02, 1.82)], 0.45, 4);
      flat(p, back, 5, 1.28, 5.42, 1.84, '#f0e6cc', { out: 0.02, gain: 1.1 });
      for (let i = 0; i < 6; i += 1) flat(p, back, 5.06, 1.72 - i * 0.07, 5.3 + p.random(0, 0.07), 1.735 - i * 0.07, i === 3 ? '#a82a22' : '#5a4a3a', { out: 0.025 });
      flat(p, back, 5.05, 1.5, 5.39, 1.524, '#c2281e', { out: 0.03 });
      p.spotAround('menu', [back(4.96, 1.24), back(5.46, 1.88)]);
    }

    // Mrs Pruett at the linen table.
    p.sprite(-1.55, 0, 1.75, () => FIGURES.lady(p, 'pruett', { dress: '#343648', apron: '#efe8da', long: true, trim: '#343648' }));
    p.spot('pruett', -1.55, 0.72, 1.75, 0.62, 0.98);
    table(p, { x: -0.7, z: 1.15, w: 2.9, d: 0.8, h: 0.78, colour: '#a07a50', top: '#c49a68', leg: 0.09 });
    [[-1.0, 1.2, 6], [-0.62, 1.24, 9], [-0.22, 1.16, 4], [0.2, 1.24, 7]].forEach(([x, z, high]) => {
      for (let i = 0; i < high; i += 1) p.box({ x: x + p.random(-0.008, 0.008), z, y: 0.78 + i * 0.022, w: 0.3, d: 0.26, h: 0.02, colour: i % 2 ? '#f4eee0' : '#e2dac8' });
    });
    p.box({ x: -1.62, z: 1.05, y: 0.78, w: 0.42, d: 0.3, h: 0.05, colour: '#5a6a8a', top: '#8494b0' });
    lamp(p, 0.52, 0.78, 1.25, { h: 0.52, shade: '#f0d8a0', r: 0.16 });
    p.box({ x: 1.35, z: 1.7, w: 0.62, d: 0.5, h: 0.36, colour: '#8a6438' });
    for (let i = 0; i < 6; i += 1) p.sprite(1.18 + (i % 3) * 0.17, 0.36, 1.8 - Math.floor(i / 3) * 0.16, () => p.path('M-7 0C-8 -8 -3 -13 0 -13C4 -13 8 -8 7 0Z', '#e8e0d0').path('M1 -13C4 -13 8 -8 7 0L1 0Z', '#a8a0a0'));

    // A hanging lamp.
    const [lx, ly, ls] = p.at(-0.6, 2.64, 1.3);
    p.line(`M${lx} ${ly - ls * 0.6}L${lx} ${ly}`, '#2a2622', 3).glow(lx, ly + 10, 520, 380, '#ffcf86', 0.42);
    p.path(`M${lx - 62} ${ly + 22}C${lx - 48} ${ly - 14} ${lx - 14} ${ly - 20} ${lx} ${ly - 20}C${lx + 14} ${ly - 20} ${lx + 48} ${ly - 14} ${lx + 62} ${ly + 22}Z`, p.linear([['#6e8a74', 0], ['#3a5244', 0.5], ['#1c2c24', 1]], 0, 0, 1, 0)).ellipse(lx, ly + 22, 62, 8, '#fff2c8').ellipse(lx, ly + 24, 24, 8, '#fffdf0');
    p.alive('glow', -0.6, 2.58, 1.3, 0.9);
    p.vignette('#07090c', 0.9, 0.46, 0.44);
  },
};

// ---- The Dining Room: windows to the left, fire to the right ----

const dining = {
  focus: 0.46,
  camera: {
    seed: 5,
    eye: [0.05, 1.92, -3.5],
    focal: 1010,
    horizon: 372,
    ambient: '#38324a',
    lights: [
      { at: [0, 1.5, 1.4], colour: '#ffc47c', power: 1.35, reach: 2 },
      { at: [3.2, 0.7, 2.3], colour: '#ff8a3c', power: 1.5, reach: 1.9 },
      { at: [-3.2, 2.2, 2.4], colour: '#86aee8', power: 0.6, reach: 2 },
      { at: [1.6, 2, 4.9], colour: '#ffbe78', power: 0.7, reach: 1.5 },
      { at: [0, 2.3, -2.2], colour: '#ffcf98', power: 0.75, reach: 2.3 },
    ],
  },
  paint(p, see) {
    const red = '#6e2a30';
    const wood = '#5a3420';
    const { back, left, right } = walls(-3.7, 3.7, 5.4);
    p.face([[-3.7, 3.5, -2], [3.7, 3.5, -2], [3.7, 3.5, 5.4], [-3.7, 3.5, 5.4]], '#b8a88c');
    for (const [W, length] of [[back, 7.4], [left, 8], [right, 8]]) {
      flat(p, W, 0, 0, length, 3.5, red);
      // A damask paper, stamped lightly.
      const columns = Math.floor(length / 0.46);
      for (let i = 0; i < columns; i += 1) for (let j = 0; j < 6; j += 1) {
        const u = 0.23 + i * 0.46;
        const v = 1.25 + j * 0.37 + (i % 2) * 0.18;
        if (v < 3.1) p.face([W(u, v + 0.13), W(u + 0.07, v), W(u, v - 0.13), W(u - 0.07, v)], mix(red, '#e89a7a', 0.13));
      }
      panelling(p, W, 0, 0, length, 0.95, Math.round(length / 1.1), wood);
      flat(p, W, 0, 0.93, length, 1.02, mix(wood, '#fff', 0.18), { out: 0.04 });
      flat(p, W, 0, 3.24, length, 3.5, '#c4b496', { out: 0.06 });
      flat(p, W, 0, 3.2, length, 3.25, GILT, { out: 0.08 });
    }
    boards(p, -3.7, -3, 3.7, 5.4, '#6a4228', { width: 0.24, shine: 0.45 });
    rug(p, -1.9, -1.9, 1.9, 4.5, '#5a2430', { medallion: false, inner: '#3a2440' });

    // The window side.
    for (const u of [0.75, 3.1]) casement(p, left, u, 0.75, 1.3, 2.2, { frame: '#cfc0a0', columns: 2, rows: 4, view: (_, w, h) => wetNight(p, w, h), curtain: '#7a2a34' });
    p.beam([p.at(...left(3.1, 2.8)), p.at(...left(4.4, 2.8)), p.at(-1.3, 0, 0.6), p.at(-1.9, 0, 2.6)], '#86b4f0', 0.16, 20);

    // The fire side.
    const f = 2.2;
    flat(p, right, f + 0.3, 0, f + 1.7, 1.12, '#140a08', { out: 0.06, flat: true });
    const [fx, fy, fs] = p.at(...right(f + 1, 0.2, 0.1));
    p.glow(fx + 10, fy - 30, fs * 1.5, fs * 1.1, '#ff7a24', 0.95);
    for (const [du, tall, c] of [[-0.34, 0.42, '#f0621c'], [-0.14, 0.66, '#ff8a2a'], [0.08, 0.56, '#ffb040'], [0.28, 0.4, '#f8742a'], [0, 0.34, '#fff0b0']]) {
      const [x, y, s] = p.at(...right(f + 1 + du, 0.18, 0.1));
      p.path(`M${x - s * 0.1} ${y}C${x - s * 0.14} ${y - s * tall * 0.5} ${x} ${y - s * tall * 0.6} ${x - s * 0.02} ${y - s * tall}C${x + s * 0.12} ${y - s * tall * 0.6} ${x + s * 0.12} ${y - s * tall * 0.3} ${x + s * 0.08} ${y}Z`, c, { opacity: 0.92 });
    }
    p.alive('fire', ...right(f + 1, 0.4, 0.1), 0.9);
    for (const u of [f, f + 1.7]) p.box({ x: 3.56, z: 5.4 - u - 0.15, w: 0.28, d: 0.3, h: 1.2, colour: '#d2c4ac' });
    p.box({ x: 3.54, z: 5.4 - f - 1, y: 1.12, w: 0.34, d: 2.06, h: 0.22, colour: '#dccfb8' });
    p.box({ x: 3.48, z: 5.4 - f - 1, y: 1.34, w: 0.48, d: 2.24, h: 0.07, colour: '#e8dcc4' });
    picture(p, right, f + 0.2, 1.72, 1.6, 1.25, () => {
      p.rect(-20, -20, 178, 143, p.linear([['#7a6a4a', 0], ['#b89a5a', 0.5], ['#3a3420', 1]]));
      p.path('M-20 72C30 56 60 72 90 60C110 54 126 62 160 56L160 124L-20 124Z', '#3a4426').path('M54 74C54 60 74 56 84 64L96 60L92 72L94 92L88 92L86 78L66 78L64 92L58 92Z', '#4a2a1a').circle(98, 58, 5, '#4a2a1a');
    }, { size: 0.11 });
    candlestick(p, 3.42, 1.41, 5.4 - f - 0.12, 0.24);
    candlestick(p, 3.42, 1.41, 5.4 - f - 1.9, 0.24);
    // The fender, and Miss Cecily's shawl drying on it.
    const fz = 5.4 - f - 1;
    p.box({ x: 2.92, z: fz, y: 0.36, w: 0.06, d: 1.9, h: 0.05, colour: BRASS, shine: 0.9 });
    for (const dz of [-0.9, -0.3, 0.3, 0.9]) p.box({ x: 2.92, z: fz + dz, w: 0.04, d: 0.04, h: 0.36, colour: BRASS });
    p.face([[2.9, 0.43, fz + 0.62], [2.9, 0.43, fz - 0.72], [2.84, 0.06, fz - 0.8], [2.84, 0.04, fz + 0.7]], '#2a3c74', { normal: [-1, 0.2, 0] });
    p.face([[2.9, 0.43, fz + 0.62], [2.9, 0.43, fz - 0.72], [3.04, 0.42, fz - 0.7], [3.04, 0.42, fz + 0.6]], '#3c5494');
    for (let i = 0; i < 18; i += 1) p.face([[2.84, 0.06, fz - 0.78 + i * 0.083], [2.84, 0.06, fz - 0.76 + i * 0.083], [2.83, 0, fz - 0.76 + i * 0.083], [2.83, 0, fz - 0.78 + i * 0.083]], '#5a74b8');
    p.face([[2.84, 0.3, fz - 0.5], [2.84, 0.3, fz - 0.34], [2.83, 0.18, fz - 0.34], [2.83, 0.18, fz - 0.5]], '#f2e8cc', { gain: 1.2 });
    p.spotAround('shawl', [[2.9, 0.46, fz + 0.62], [2.84, 0, fz - 0.8], [3.04, 0.42, fz - 0.7]], 6);

    // The sideboard on the back wall. Mr Crane stands beside it.
    door(p, back, 0.75, 1.05, 2.15, '#4e2e1c', { frame: wood });
    p.spotAround('to:hall', [back(0.75, 0), back(1.8, 2.15)]);
    // And on into the music room.
    door(p, back, 6.05, 1.05, 2.15, '#4e2e1c', { frame: wood, side: 1 });
    p.spotAround('to:music', [back(6.05, 0), back(7.1, 2.15)]);
    picture(p, back, 2.95, 1.75, 1.5, 1.15, () => {
      p.rect(0, 0, 128, 93, p.linear([['#8a9aa0', 0], ['#d8c08a', 0.55], ['#5a5a34', 1]]));
      p.path('M0 52C20 40 40 50 62 44C90 36 110 46 128 40L128 93L0 93Z', '#4a5a38').path('M50 48L50 34L56 34L56 28L62 28L62 34L82 34L82 28L88 28L88 34L94 34L94 48Z', '#c8b088').path('M74 34L94 34L94 48L74 48Z', '#8a7458').path('M0 74C30 60 70 78 128 66L128 93L0 93Z', '#2c3a26');
    }, { size: 0.1 });
    p.box({ x: 0.55, z: 5.05, w: 2.5, d: 0.6, h: 0.92, colour: '#5e3620', top: '#7a4a2c', shine: 0.4 });
    for (const u of [2.95, 3.72, 4.5]) { moulding(p, (a, b, c = 0) => back(a + 0.1, b, c + 0.66), u, 0.2, u + 0.62, 0.8, 0.04, '#6a4028', 0.02); }
    p.lathe(-0.45, 0.92, 5, [[0.12, 0], [0.18, 0.08], [0.16, 0.16], [0.03, 0.22], [0.035, 0.26]], '#cfd4dc', { metal: 0.9 });
    p.lathe(-0.1, 0.92, 4.95, [[0.05, 0], [0.09, 0.03], [0.085, 0.13], [0.03, 0.2], [0.035, 0.28]], '#7a2030', { shine: 0.8 });
    p.lathe(0.12, 0.92, 5, [[0.04, 0], [0.075, 0.03], [0.07, 0.11], [0.025, 0.17], [0.03, 0.24]], '#c98a3a', { shine: 0.8 });
    candelabrum(p, 1.36, 0.92, 5.02, 0.42, { arms: 2, spread: 0.17 });
    // The butler's tray, with a chalked plan once he trusts you.
    p.sprite(0.72, 0.92, 4.9, () => {
      p.path('M-34 0L-31 -44L31 -44L34 0Z', '#0c0a0c').path('M-32 -2L-29 -42L29 -42L32 -2Z', p.linear([['#3a3a44', 0], ['#17171e', 1]], 0, 0, 1, 1), { stroke: BRASS, 'stroke-width': 1.6 });
      if (see.ready('alibis') || see.solved('alibis')) p.line('M-22 -10L-20 -34L20 -34L22 -10ZM-6 -10L-6 -34M8 -10L8 -34M-21 -22L-6 -22M8 -22L21 -22', '#dfe4e0', 1.1, { opacity: 0.8 });
      // Six people to place, and then all of them where they really were.
      if (see.ready('alibis')) for (let i = 0; i < 6; i += 1) p.circle(-15 + i * 6, -38, 1.3, '#dfe4e0');
      if (see.solved('alibis')) {
        for (const [x, y, colour] of [[-14, -28, '#b49ad8'], [1, -28, '#8ec8c0'], [14, -28, '#d8d0b8'], [-14, -16, '#c85a4a'], [1, -16, '#e8e4f4'], [14, -16, '#d8b04a']]) p.circle(x, y, 2.3, colour);
        p.circle(1, -16, 4.2, 'none', { stroke: '#f0c868', 'stroke-width': 1 });
      }
    });
    p.spot('alibis', 0.72, 0.9, 4.9, 0.72, 0.5);
    p.sprite(1.95, 0, 4.7, () => {
      FIGURES.gentleman(p, 'crane', { arms: 'holding', waistcoat: '#1c1a24' });
      if (!see.solved('seating')) for (let i = -2; i < 4; i += 1) p.path('M-3.4 -9L3.4 -9L3.4 0L-3.4 0Z', '#f6eeda', { transform: `translate(${-7 + i * 1.6} -108) rotate(${i * 13 - 8})`, stroke: '#a89878', 'stroke-width': 0.3 });
    });
    p.spot('crane', 1.95, 0, 4.7, 0.62, 1.8);

    // The family, scattered as far from one another as manners allow. None of
    // them stands behind the chair they used at dinner.
    p.sprite(-1.6, 0, 4.5, () => FIGURES.gentleman(p, 'edmund', { arms: 'folded' }));
    p.spot('edmund', -1.6, 0, 4.5, 0.62, 1.8);
    chair(p, -2.75, 3.4, { facing: 0, seat: '#8a3038' });
    p.sprite(-2.75, 0, 3.25, () => FIGURES.seatedGentleman(p, 'julian', { arms: 'under', tilt: 6 }));
    p.spot('julian', -2.75, 0, 3.25, 0.66, 1.42);
    p.sprite(-0.92, 0, 4.55, () => FIGURES.lady(p, 'odette', { dress: '#6a5688', trim: '#d8c8ec' }));
    p.spot('odette', -0.92, 0, 4.55, 0.54, 1.68);
    p.sprite(3.08, 0, 3.8, () => FIGURES.gentleman(p, 'colonel', { coat: '#8c242c', trousers: '#17151f', arms: 'glass', tall: 172 }));
    p.spot('colonel', 3.08, 0, 3.8, 0.64, 1.74);

    // The table, and six empty chairs.
    const chairs = [[0, 3.95, 0], [-1.12, 2.7, 90], [1.12, 2.7, -90], [-1.12, 0.95, 90], [1.12, 0.95, -90]];
    chairs.forEach(([x, z, facing], i) => chair(p, x, z, { facing: facing === 0 ? 0 : facing, seat: '#8a3038', back: i === 0 ? 0.72 : 0.54, wide: i === 0 ? 0.56 : 0.46 }));
    table(p, { x: 0, z: 1.75, w: 1.55, d: 3.9, h: 0.76, cloth: '#f0e8d8', drop: 0.3 });
    p.face([[-0.2, 0.765, 3.7], [0.2, 0.765, 3.7], [0.2, 0.765, -0.2], [-0.2, 0.765, -0.2]], '#8c2f38');
    const places = [[0, 3.42], [-0.52, 2.7], [0.52, 2.7], [-0.52, 0.95], [0.52, 0.95], [0, 0.1]];
    places.forEach(([x, z], i) => {
      const y = 0.767;
      const [sx, sy, s] = p.at(x, y, z);
      const tilt = (1.92 - y) / (z + 3.5);
      const dish = (r, fill, extra) => p.ellipse(sx, sy, r * s, r * s * tilt, fill, extra);
      dish(0.15, '#000', { opacity: 0.35, filter: p.blur(3) });
      dish(0.135, '#fbf6ea', { stroke: GILT, 'stroke-width': 1.2 });
      dish(0.09, '#e6dfd0');
      if (see.solved('seating')) {
        p.sprite(x + (Math.abs(x) > 0.1 ? -Math.sign(x) * 0.2 : 0.2), y, z + 0.08, () => p.path('M-7 0L-6 -6L6 -6L7 0Z', '#fffaf0', { stroke: '#b89a5a', 'stroke-width': 0.5 }).line('M-3 -3L3 -3', '#4a3a5a', 0.8));
      }
      const g = Math.abs(x) > 0.1 ? [x - Math.sign(x) * 0.05, z + 0.2] : [x + 0.17, z + (i ? 0.12 : -0.1)];
      p.sprite(g[0], y, g[1], () => p.ellipse(0, 0, 3.4, 1.4, '#dfe8ee', { opacity: 0.8 }).line('M0 0L0 -8', '#dfe8ee', 0.8).path('M-3.6 -17C-4 -10 -2 -8 0 -8C2 -8 4 -10 3.6 -17Z', '#e8f2f8', { opacity: 0.5 }).path('M-3.4 -12.5C-3 -9 -1.4 -8.4 0 -8.4C1.4 -8.4 3 -9 3.4 -12.5Z', i % 2 ? '#7a1c2a' : '#d8b04a', { opacity: 0.9 }).line('M-2.6 -16L-2.8 -11', '#fff', 0.6));
    });
    p.spotAround('seating', [[-0.78, 0.76, 0], [0.78, 0.76, 0], [0.78, 0.96, 3.2], [-0.78, 0.96, 3.2]]);
    // The silver pheasant in the middle, between two candelabra.
    candelabrum(p, 0, 0.77, 2.95, 0.42, { arms: 4, spread: 0.17 });
    p.sprite(0, 0.77, 1.9, () => {
      p.ellipse(0, 0, 13, 3, '#5a6068').path('M-2 0L-2 -9L2 -9L2 0Z', '#8a929c');
      p.path('M-14 -14C-12 -24 6 -26 11 -20C13 -24 14 -28 18 -28C22 -28 23 -24 20 -22L24 -21L19 -19C17 -12 10 -6 0 -7C-8 -7 -13 -9 -14 -14Z', p.linear([['#fbfdff', 0], ['#aab4c0', 0.5], ['#5a6472', 1]], 0, 0, 1, 1));
      p.path('M-12 -15C-24 -18 -40 -30 -48 -28C-40 -22 -26 -10 -10 -10Z', '#8a94a0').path('M-12 -15C-24 -18 -40 -30 -48 -28', 'none', { stroke: '#fff', 'stroke-width': 0.9 }).line('M-7 -17C-2 -12 6 -12 9 -16M-8 -20C-3 -16 4 -16 7 -19', '#5a6472', 0.8).circle(18.4, -25, 0.9, '#c2281e');
    });
    candelabrum(p, 0, 0.77, 0.9, 0.42, { arms: 4, spread: 0.17 });
    p.glow(800, 420, 560, 300, '#ffb45c', 0.3);
    p.vignette('#08050c', 0.95, 0.52, 0.5);
  },
};

// ---- The Music Room: a grand piano, a pianola and forty gilt chairs ----

// A shape in plan, raised off the floor: the case of a grand piano.
function grandPiano(p, ox, oz, yaw, { open = 34 } = {}) {
  const c = Math.cos((yaw * Math.PI) / 180);
  const s = Math.sin((yaw * Math.PI) / 180);
  const at = (x, y, z) => [ox + x * c + z * s, y, oz - x * s + z * c];
  const plan = [[0, 0], [1.5, 0], [1.5, 0.62], [1.45, 0.86], [1.28, 1.1], [1.08, 1.3], [0.96, 1.52], [0.86, 1.78], [0.68, 1.98], [0.44, 2.06], [0.18, 2.0], [0, 1.82]];
  const black = '#1a171d';
  p.shadow(plan.map(([x, z]) => at(x, 0, z)), 0.75, 16);
  for (const [x, z] of [[0.14, 0.2], [1.36, 0.2], [0.46, 1.78]]) p.lathe(...at(x, 0, z), [[0.05, 0], [0.04, 0.06], [0.07, 0.3], [0.06, 0.62]], black, { shine: 0.7 });
  const y0 = 0.6;
  const y1 = 0.94;
  const sides = plan.map(([x, z], i) => {
    const [nx, nz] = plan[(i + 1) % plan.length];
    return { points: [at(x, y0, z), at(nx, y0, nz), at(nx, y1, nz), at(x, y1, z)], far: Math.hypot(at((x + nx) / 2, 0, (z + nz) / 2)[0] - p.eye[0], at((x + nx) / 2, 0, (z + nz) / 2)[2] - p.eye[2]), i };
  });
  sides.sort((a, b) => b.far - a.far);
  const half = sides.length / 2;
  sides.slice(0, half).forEach(({ points }) => p.face(points, black, { shine: 1.2 }));
  // Inside: the iron frame and the strings.
  p.face(plan.map(([x, z]) => at(x, y1 - 0.05, z)), '#6a4420');
  p.face([[0.14, 0.42], [1.36, 0.42], [1.34, 0.78], [0.94, 1.24], [0.74, 1.72], [0.44, 1.9], [0.14, 1.7]].map(([x, z]) => at(x, y1 - 0.045, z)), '#c89038', { shine: 0.8 });
  for (let i = 0; i < 26; i += 1) {
    const x = 0.2 + i * 0.044;
    const [x0, q0] = p.at(...at(x, y1 - 0.04, 0.44));
    const [x1, q1] = p.at(...at(0.16 + i * 0.03, y1 - 0.04, 1.72 - i * 0.03));
    p.line(`M${x0} ${q0}L${x1} ${q1}`, '#ffe9b0', 0.6, { opacity: 0.6 });
  }
  // The lid, hinged along the straight side.
  const lift = (open * Math.PI) / 180;
  const lid = plan.filter(([, z]) => z >= 0.4 || z === 0).map(([x, z]) => [x, Math.max(z, 0.4)]);
  const raised = lid.map(([x, z]) => at(x * Math.cos(lift), y1 + 0.02 + x * Math.sin(lift), z));
  p.face(raised, '#2a252e', { shine: 1.6, gain: 1.3 });
  p.line(`M${raised.slice(1).map((point) => p.at(...point).slice(0, 2).map(Math.round).join(' ')).join('L')}`, '#e8c890', 1.4, { opacity: 0.75 });
  const [px, py] = p.at(...at(1.4, y1, 0.8));
  const [qx, qy] = p.at(...at(1.32 * Math.cos(lift), y1 + 1.32 * Math.sin(lift), 0.8));
  p.line(`M${px} ${py}L${qx} ${qy}`, '#0e0c10', 4).line(`M${px} ${py}L${qx} ${qy}`, '#8a7a6a', 1);
  sides.slice(half).forEach(({ points }) => p.face(points, black, { shine: 1.4 }));
  // Keys. They stick out in front of the case.
  p.face([at(0, 0.72, 0), at(1.5, 0.72, 0), at(1.5, 0.72, -0.2), at(0, 0.72, -0.2)], black);
  p.face([at(0, 0.6, -0.2), at(1.5, 0.6, -0.2), at(1.5, 0.72, -0.2), at(0, 0.72, -0.2)], '#26222a', { shine: 1 });
  for (let i = 0; i < 28; i += 1) p.face([at(0.1 + i * 0.0465, 0.735, -0.01), at(0.1 + i * 0.0465 + 0.042, 0.735, -0.01), at(0.1 + i * 0.0465 + 0.042, 0.735, -0.17), at(0.1 + i * 0.0465, 0.735, -0.17)], '#fbf4e2', { gain: 1.2 });
  for (let i = 0; i < 27; i += 1) if (![2, 6].includes(i % 7)) p.face([at(0.13 + i * 0.0465, 0.745, -0.01), at(0.155 + i * 0.0465, 0.745, -0.01), at(0.155 + i * 0.0465, 0.745, -0.11), at(0.13 + i * 0.0465, 0.745, -0.11)], '#17141a');
  // A music stand with a manuscript.
  p.face([at(0.45, y1, 0.12), at(1.05, y1, 0.12), at(1.05, y1 + 0.3, 0.24), at(0.45, y1 + 0.3, 0.24)], '#2a252e', { shine: 0.8 });
  p.face([at(0.52, y1 + 0.02, 0.1), at(0.98, y1 + 0.02, 0.1), at(0.98, y1 + 0.27, 0.2), at(0.52, y1 + 0.27, 0.2)], '#f6edd6', { gain: 1.15 });
  return at;
}

// Lamplit leaves, seen through the conservatory doors.
function underGlass(p, w, h) {
  p.rect(-20, -20, w + 40, h + 40, p.linear([['#1f3a4c', 0], ['#4a7a5c', 0.5], ['#2a4a34', 0.8], ['#8a6a4a', 1]]));
  p.ellipse(w * 0.6, h * 0.5, w * 0.7, h * 0.3, p.radial([['#ffe2a0', 0, 0.85], ['#c8d890', 0.45, 0.4], ['#4a7a5c', 1, 0]]));
  p.line(`M${-10} ${h * 0.3}C${w * 0.2} ${-h * 0.05} ${w * 0.8} ${-h * 0.05} ${w + 10} ${h * 0.3}`, '#23403c', 3);
  p.group({ transform: `translate(${w * 0.2} ${h * 0.96})` }, () => palm(p, { leaves: 9, reach: 78, stem: 96, colour: '#3f7a4a' }));
  p.group({ transform: `translate(${w * 0.86} ${h * 0.98})` }, () => palm(p, { leaves: 9, reach: 70, stem: 60, colour: '#2f6440' }));
  p.group({ transform: `translate(${w * 0.52} ${h})` }, () => fern(p, { fronds: 11, reach: 60, colour: '#5f9a58' }));
}

function giltChair(p, x, z, facing) {
  chair(p, x, z, { facing, seat: '#b03a44', wood: '#d0a048', back: 0.48, wide: 0.42 });
}

const music = {
  focus: 0.5,
  camera: {
    seed: 21,
    eye: [0.1, 1.66, -4.1],
    focal: 1080,
    horizon: 430,
    ambient: '#3a4260',
    lights: [
      { at: [0.2, 3.1, 1.8], colour: '#ffcd90', power: 1.35, reach: 2.7 },
      { at: [-1.2, 2.6, 5], colour: '#90b8f0', power: 1, reach: 2.4 },
      { at: [3.1, 1.6, 2.4], colour: '#ffb468', power: 0.85, reach: 1.4 },
      { at: [0, 2.4, -2.2], colour: '#ffd2a0', power: 0.95, reach: 2.6 },
    ],
  },
  paint(p, see) {
    const paint = '#6d8480';
    const white = '#d8d2c0';
    const { back, left, right } = walls(-4.4, 4.4, 6);
    p.face([[-4.4, 4, -3], [4.4, 4, -3], [4.4, 4, 6], [-4.4, 4, 6]], '#c8c0ac');
    for (const [W, length] of [[back, 8.8], [left, 9], [right, 9]]) {
      flat(p, W, 0, 0, length, 4, paint);
      flat(p, W, 0, 0, length, 0.7, mix(paint, white, 0.5));
      flat(p, W, 0, 0.68, length, 0.76, white, { out: 0.03 });
      flat(p, W, 0, 3.72, length, 4, white, { out: 0.06 });
      flat(p, W, 0, 3.68, length, 3.73, GILT, { out: 0.08 });
    }
    for (const u of [1.6, 4.3]) { moulding(p, left, u, 1, u + 2, 3.4, 0.06, GILT, 0.02); moulding(p, right, u, 1, u + 2, 3.4, 0.06, GILT, 0.02); }
    // Parquet, laid in a chevron.
    for (let row = 0; row < 16; row += 1) for (let i = 0; i < 18; i += 1) {
      const z = 6 - row * 0.6;
      const x = -4.5 + i * 0.5;
      const lean = i % 2 ? 0.3 : -0.3;
      p.face([[x, 0, z + lean], [x + 0.5, 0, z - lean], [x + 0.5, 0, z - lean - 0.6], [x, 0, z + lean - 0.6]], mix('#9a6a3e', (row + i) % 2 ? '#3a2010' : '#f0c890', p.random(0.05, 0.26)), { shine: 0.6 });
    }

    // A tall window, glass doors to the conservatory, and double doors to dinner.
    casement(p, back, 3.55, 0.04, 1.45, 3.31, { frame: white, columns: 2, rows: 5, sill: false, view: (_, w, h) => underGlass(p, w, h), curtain: '#a8823a' });
    p.spotAround('to:conservatory', [back(3.55, 0.04), back(5, 3.35)]);
    casement(p, back, 0.9, 0.35, 1.45, 3, { frame: white, columns: 2, rows: 5, sill: false, view: (_, w, h) => wetNight(p, w, h, { moon: [0.5, 0.25] }), curtain: '#a8823a' });
    for (const u of [1.62, 4.27]) p.beam([p.at(...back(u - 0.6, 3)), p.at(...back(u + 0.6, 3)), p.at(-4.4 + u + 1.3, 0, 2.2), p.at(-4.4 + u - 0.6, 0, 2.2)], '#9cc4ff', 0.14, 22);

    door(p, back, 6.15, 1.6, 2.75, '#c8c4b4', { rows: [0.5, 0.75], columns: 2, frame: white });
    flat(p, back, 6.94, 0.02, 6.96, 2.74, '#5a5648', { out: 0.02 });
    p.spotAround('to:dining', [back(6.15, 0), back(7.75, 2.75)]);

    // Gilt chairs in rows, waiting.
    for (const z of [4.6, 3.8]) for (const x of [-3.5, -2.85, -2.2, 1.6, 2.25, 2.9]) giltChair(p, x, z, x < 0 ? -20 : 20);

    // The music cabinet, wired to the piano. It holds a folder.
    const open = see.solved('cabinet');
    const [cx, cz] = [-3.05, 1.35];
    p.footprint(cx, cz, 1, 0.6, 0.7, 12);
    p.box({ x: cx, z: cz, w: 0.92, d: 0.5, h: 1.5, colour: '#6a3a22', shine: 0.5 });
    p.box({ x: cx, z: cz, y: 1.5, w: 1.02, d: 0.6, h: 0.07, colour: '#8a5030' });
    const front = wall([cx - 0.46, 0, cz - 0.25], X, BACK);
    if (open) {
      flat(p, front, 0.07, 0.14, 0.85, 1.42, '#1a0f0a', { out: 0.005 });
      for (const v of [0.5, 0.88]) flat(p, front, 0.07, v, 0.85, v + 0.03, '#8a5a38', { out: 0.01 });
      for (let i = 0; i < 9; i += 1) flat(p, front, 0.13 + i * 0.07, 0.53, 0.19 + i * 0.07, 0.8 - (i % 3) * 0.04, i % 2 ? '#e8dcc0' : '#c8b894', { out: 0.012 });
      flat(p, front, 0.16, 0.93, 0.74, 1.16, '#7a6a9a', { out: 0.014 });
      flat(p, front, 0.42, 0.93, 0.47, 1.16, '#c2283a', { out: 0.016 });
      p.face([front(0.85, 0.14), front(0.85, 1.42), front(1.12, 1.42, 0.62), front(1.12, 0.14, 0.62)], '#8a5030', { shine: 0.5 });
    } else {
      for (const u of [0.07, 0.47]) { moulding(p, front, u, 0.14, u + 0.38, 1.42, 0.05, '#7a4428', 0.02); flat(p, front, u + 0.06, 0.2, u + 0.32, 1.36, '#5e321d', { out: 0.01 }); }
      flat(p, front, 0.62, 0.72, 0.65, 0.84, BRASS, { out: 0.04 });
    }
    flat(p, front, 0.2, 1.2, 0.72, 1.36, '#e0ae50', { out: 0.035, shine: 1 });
    for (let i = 0; i < 3; i += 1) flat(p, front, 0.25, 1.318 - i * 0.042, 0.67 - (i === 2 ? 0.14 : 0), 1.328 - i * 0.042, '#5a3410', { out: 0.04 });
    p.spotAround('cabinet-plate', [front(0.14, 1.16), front(0.78, 1.4)]);
    p.spotAround('cabinet', [front(0.05, 0.1), front(0.9, 1.12)]);
    p.lathe(cx - 0.2, 1.57, cz, [[0.07, 0], [0.12, 0.12], [0.06, 0.24], [0.09, 0.3]], '#d8d4e4', { shine: 0.7, open: true });
    p.sprite(cx - 0.2, 1.86, cz, () => fern(p, { fronds: 7, reach: 26, colour: '#6a8a5a', droop: 0.6 }));

    // The pianola, which needs nobody at all.
    const [px, pz] = [2.95, 1.75];
    p.footprint(px, pz, 1.7, 0.9, 0.7, 14);
    p.box({ x: px, z: pz + 0.12, w: 1.6, d: 0.56, h: 1.36, colour: '#7a4526', shine: 0.6 });
    p.box({ x: px, z: pz + 0.1, y: 1.36, w: 1.68, d: 0.64, h: 0.06, colour: '#93552e' });
    p.box({ x: px, z: pz - 0.26, y: 0.66, w: 1.6, d: 0.34, h: 0.1, colour: '#6a3a20' });
    for (const side of [-0.74, 0.74]) p.box({ x: px + side, z: pz - 0.3, w: 0.1, d: 0.14, h: 0.68, colour: '#7a4526' });
    const face = wall([px - 0.8, 0, pz - 0.17], X, BACK);
    moulding(p, face, 0.1, 0.92, 0.42, 1.28, 0.04, '#8a5030', 0.02);
    moulding(p, face, 1.18, 0.92, 1.5, 1.28, 0.04, '#8a5030', 0.02);
    flat(p, face, 0.5, 0.88, 1.1, 1.31, '#241610', { out: 0.005 });
    flat(p, face, 0.54, 0.96, 1.06, 1.23, '#f4ead0', { out: 0.02, gain: 1.15 });
    // The holes in the paper roll.
    for (let i = 0; i < 46; i += 1) {
      const u = 0.57 + Math.floor(p.random(0, 24)) * 0.02;
      const v = 0.975 + p.random(0, 0.2);
      flat(p, face, u, v, u + 0.012, v + p.random(0.01, 0.045), '#3a2418', { out: 0.025 });
    }
    for (const v of [0.93, 1.25]) { const [x0, y0, s] = p.at(...face(0.52, v, 0.03)); p.rect(x0, y0 - s * 0.024, s * 0.56, s * 0.048, p.linear([['#fff0c0', 0], [BRASS, 0.4], ['#5a3410', 1]]), { rx: 4 }); }
    for (let i = 0; i < 24; i += 1) p.face([[px - 0.68 + i * 0.057, 0.765, pz - 0.12], [px - 0.628 + i * 0.057, 0.765, pz - 0.12], [px - 0.628 + i * 0.057, 0.765, pz - 0.4], [px - 0.68 + i * 0.057, 0.765, pz - 0.4]], '#fbf4e2', { gain: 1.15 });
    for (let i = 0; i < 23; i += 1) if (![2, 6].includes(i % 7)) p.face([[px - 0.642 + i * 0.057, 0.775, pz - 0.12], [px - 0.612 + i * 0.057, 0.775, pz - 0.12], [px - 0.612 + i * 0.057, 0.775, pz - 0.3], [px - 0.642 + i * 0.057, 0.775, pz - 0.3]], '#17141a');
    p.spotAround('pianola', [[px - 0.8, 0.5, pz - 0.4], [px + 0.8, 1.42, pz - 0.2]]);
    lamp(p, px + 0.58, 1.42, pz + 0.1, { h: 0.42, shade: '#e8c070', r: 0.13 });
    // A chair that someone substantial has slept in.
    giltChair(p, 1.85, 0.95, 28);

    // The grand piano.
    grandPiano(p, -1.5, 0.35, -38, { open: 36 });
    for (const [x, z] of [[-1.05, -0.5], [-0.62, -0.05], [-0.9, -0.76], [-0.46, -0.32]]) p.lathe(x, 0, z, [[0.022, 0], [0.034, 0.2], [0.026, 0.42]], '#2a1a14', { shine: 0.5 });
    p.box({ x: -0.75, z: -0.42, y: 0.42, w: 0.8, d: 0.34, h: 0.1, colour: '#8c2f38', yaw: -38 });

    // The chandelier's reflection of a ball that has not begun.
    const [hx, hy, hs] = p.at(0.2, 3.3, 2.4);
    p.line(`M${hx} ${hy - hs}L${hx} ${hy}`, '#8a6a34', 3.4);
    p.sprite(0.2, 2.95, 2.4, () => {
      for (const [r, y, count] of [[52, 0, 15], [38, 12, 11], [22, 24, 7]]) {
        p.ellipse(0, y - 6, r, r * 0.2, 'none', { stroke: '#e8c070', 'stroke-width': 2 });
        for (let i = 0; i < count; i += 1) { const x = -r + (2 * r * i) / (count - 1); p.path(`M${x} ${y - 6 + (1 - (x / r) ** 2) * r * 0.2}l2.4 6l-2.4 8l-2.4 -8Z`, i % 2 ? '#e8f4fc' : '#a8c8e0', { opacity: 0.85 }); }
      }
      p.path('M-3 -42L3 -42L6 -8L-6 -8Z', '#e8c070');
    });
    for (const at of [-0.5, -0.3, 0, 0.3, 0.5]) candle(p, 0.2 + at, 2.98 + (at ? 0 : 0.08), 2.4, 0.13, { halo: 0.3 });
    p.glow(hx, hy + 40, 600, 420, '#ffd08a', 0.3);
    p.vignette('#060812', 0.92, 0.5, 0.48);
  },
};

// ---- The Library: books to the ceiling, smoke, and a brass sky ----

export function orrery(p, x, z, { solved = false } = {}) {
  const [sx, , s] = p.at(x, 0, z);
  p.footprint(x, z, 1.5, 1.3, 0.75, 18);
  p.lathe(x, 0, z, [[0.52, 0], [0.5, 0.08], [0.42, 0.12]], '#5a3420', { shine: 0.4 });
  p.lathe(x, 0.12, z, [[0.38, 0], [0.36, 0.32], [0.4, 0.36]], '#7a4a2a', { shine: 0.4, smooth: false });
  const [dx, dy] = p.at(x, 0.2, z - 0.38);
  if (solved) {
    p.box({ x, z: z - 0.46, y: 0.2, w: 0.36, d: 0.3, h: 0.14, colour: '#8a5630', top: '#1c100a' });
    p.sprite(x, 0.32, z - 0.5, () => p.path('M-12 0L12 0L10 -4L-10 -4Z', '#7a2a38'));
  } else p.rect(dx - s * 0.17, dy - s * 0.15, s * 0.34, s * 0.14, 'none', { stroke: '#3a1e10', 'stroke-width': 2 });
  p.circle(dx, dy - s * 0.08 + (solved ? 26 : 0), 5, BRASS);
  p.lathe(x, 0.48, z, [[0.2, 0], [0.09, 0.08], [0.06, 0.3], [0.12, 0.42], [0.05, 0.56], [0.045, 1.05]], BRASS, { metal: 1 });
  const top = 1.55;
  const tilt = 0.24;
  const cy = p.at(x, top, z)[1];
  const ring = (r, y, part) => {
    const rx = r * s;
    const ry = rx * tilt;
    const d = part === 'back' ? `M${sx - rx} ${y}A${rx} ${ry} 0 0 1 ${sx + rx} ${y}` : `M${sx - rx} ${y}A${rx} ${ry} 0 0 0 ${sx + rx} ${y}`;
    p.line(d, '#5a3410', 7).line(d, BRASS, 4.6).line(d, '#ffeab0', 1.2);
  };
  // The zodiac band, then five arms at the angles of some other night.
  const orbits = [0.3, 0.46, 0.62, 0.8, 1];
  const angles = solved ? [150, 40, 185, 300, 15] : [70, 200, 320, 120, 245];
  const balls = [[0.045, '#b8b4ac'], [0.065, '#e8d2a0'], [0.055, '#c2563a'], [0.12, '#d8a878'], [0.1, '#e0c48a']];
  orbits.forEach((r, i) => ring(r, cy - i * 5, 'back'));
  ring(1.14, cy + 20, 'back');
  const place = (i) => {
    const angle = (angles[i] * Math.PI) / 180;
    return [sx + Math.cos(angle) * orbits[i] * s, cy - i * 5 - Math.sin(angle) * orbits[i] * s * tilt, Math.sin(angle)];
  };
  const planet = (i) => {
    const [bx, by] = place(i);
    const [r, colour] = balls[i];
    p.line(`M${sx} ${cy - i * 5}L${bx} ${by}`, '#6a3e14', 5).line(`M${sx} ${cy - i * 5 - 1}L${bx} ${by - 1}`, '#f0cc80', 1.4);
    p.line(`M${bx} ${by}L${bx} ${by - s * 0.14}`, '#c8923c', 3);
    p.circle(bx, by - s * 0.14 - r * s, r * s, p.radial([['#fffdf0', 0], [colour, 0.4], [mix(colour, '#2a1008', 0.75), 1]], 0.36, 0.32, 0.72));
    if (i === 4) p.line(`M${bx - r * s * 1.8} ${by - s * 0.14 - r * s + 5}Q${bx} ${by - s * 0.14 - r * s + 22} ${bx + r * s * 1.8} ${by - s * 0.14 - r * s - 5}`, '#f4dca0', 3.4);
    p.rect(bx - 15, by + 3, 30, 9, '#f0d080', { stroke: '#6a4414', 'stroke-width': 1 });
  };
  [0, 1, 2, 3, 4].filter((i) => place(i)[2] > 0).forEach(planet);
  p.glow(sx, cy - s * 0.22, 120, 120, '#ffd46a', 0.9).circle(sx, cy - s * 0.2, s * 0.15, p.radial([['#fffbe0', 0], ['#ffd060', 0.5], ['#c87820', 1]], 0.4, 0.36, 0.7));
  for (let i = 0; i < 16; i += 1) { const a = (i * Math.PI) / 8; p.line(`M${sx + Math.cos(a) * s * 0.17} ${cy - s * 0.2 + Math.sin(a) * s * 0.17}L${sx + Math.cos(a) * s * 0.22} ${cy - s * 0.2 + Math.sin(a) * s * 0.22}`, '#f0c058', 2.4); }
  orbits.forEach((r, i) => ring(r, cy - i * 5, 'front'));
  [0, 1, 2, 3, 4].filter((i) => place(i)[2] <= 0).forEach(planet);
  ring(1.14, cy + 20, 'front');
  for (let i = 0; i < 24; i += 1) { const a = (i * Math.PI) / 12; if (Math.sin(a) < 0.1) p.circle(sx + Math.cos(a) * 1.14 * s, cy + 20 - Math.sin(a) * 1.14 * s * tilt, 3.4, '#fff0b8'); }
  p.alive('glow', x, top + 0.2, z, 0.8);
}

const library = {
  focus: 0.62,
  camera: {
    seed: 8,
    eye: [-0.1, 1.68, -4],
    focal: 1060,
    horizon: 420,
    ambient: '#393650',
    lights: [
      { at: [-2.5, 1.7, 1.3], colour: '#ffb866', power: 1.5, reach: 2 },
      { at: [1.9, 2.2, 1.9], colour: '#ffce8a', power: 0.9, reach: 1.7 },
      { at: [3.1, 2.7, 5], colour: '#8cb4f0', power: 1.2, reach: 2.4 },
      { at: [-0.6, 2.9, 4.6], colour: '#ffb060', power: 0.55, reach: 1.8 },
      { at: [0, 2.2, -2.4], colour: '#ffcf98', power: 0.7, reach: 2.4 },
    ],
  },
  paint(p, see) {
    const wood = '#5a3018';
    const { back, left, right } = walls(-4.2, 4.6, 5.6);
    p.face([[-4.2, 3.9, -3], [4.6, 3.9, -3], [4.6, 3.9, 5.6], [-4.2, 3.9, 5.6]], '#4e3826');
    for (let z = 5; z > -2; z -= 1.6) p.box({ x: 0.2, y: 3.68, z, w: 8.8, h: 0.22, d: 0.24, colour: '#4a2a18' });
    flat(p, back, 0, 0, 8.8, 3.9, '#3f4a3a');
    flat(p, left, 0, 0, 8.6, 3.9, '#3f4a3a');
    flat(p, right, 0, 0, 8.6, 3.9, '#3f4a3a');
    boards(p, -4.2, -3, 4.6, 5.6, '#5e3a22', { shine: 0.45 });
    rug(p, -3.1, -0.7, 0.9, 3.9, '#7a2c2a', { inner: '#2e3a4e' });

    for (const [u, w] of [[0.05, 1.9], [2, 1.9], [3.95, 1.3]]) bookcase(p, back, u, w, 3.5, { colour: wood, shelves: 7 });
    for (const [u, w] of [[0.1, 1.9], [2.1, 1.9], [4.1, 1.9]]) bookcase(p, left, u, w, 3.5, { colour: wood, shelves: 7 });

    // The bay window, with the brass sky standing in it.
    const bay = 5.55;
    flat(p, back, bay - 0.15, 0, 8.7, 3.6, wood);
    for (const u of [bay, bay + 1.04, bay + 2.08]) casement(p, back, u, 0.6, 0.92, 2.7, { frame: '#8a6a48', columns: 2, rows: 5, sill: false, view: (_, w, h) => wetNight(p, w, h, { moon: [0.55, 0.28], glow: '#c8dcf2' }) });
    drape(p, back, bay - 0.42, 0, 0.55, 3.5, '#2f5a4e');
    drape(p, back, bay + 2.95, 0, 0.5, 3.5, '#2f5a4e');
    p.beam([p.at(...back(bay + 0.1, 3)), p.at(...back(bay + 2.9, 3)), p.at(3.4, 0, 0.6), p.at(0.7, 0, 1.6)], '#90bcf4', 0.2, 24);

    door(p, right, 0.85, 1.05, 2.25, '#6a3c22', { frame: wood, side: -1 });
    p.spotAround('to:hall', [right(0.85, 0), right(1.9, 2.25)]);

    // A ladder on its rail.
    const step = (t) => [-1.9 + t * 0.28, t * 2.95, 5 - (1 - t) * 0.0];
    for (const dx of [-0.2, 0.2]) { const [a, b] = [p.at(step(0)[0] + dx, 0, 4.7), p.at(step(1)[0] + dx * 0.8, 2.95, 5.2)]; p.line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, '#3a2010', 8).line(`M${a[0] - 1.5} ${a[1]}L${b[0] - 1.5} ${b[1]}`, '#a86a3a', 2.4); }
    for (let i = 1; i < 10; i += 1) { const t = i / 10; const [x, y, z] = [step(t)[0], t * 2.95, 4.7 + t * 0.5]; const [a, b] = [p.at(x - 0.19, y, z), p.at(x + 0.19, y, z)]; p.line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, '#7a4826', 5).line(`M${a[0]} ${a[1] - 2}L${b[0]} ${b[1] - 2}`, '#c88a54', 1.4); }

    // The family Bible on its lectern.
    p.footprint(-0.35, 2.9, 0.7, 0.5, 0.6, 9);
    p.lathe(-0.35, 0, 2.9, [[0.24, 0], [0.2, 0.05], [0.05, 0.12], [0.07, 0.5], [0.045, 1]], wood, { shine: 0.4 });
    p.face([[-0.72, 1.24, 3.08], [0.02, 1.24, 3.08], [0.02, 1.02, 2.72], [-0.72, 1.02, 2.72]], '#7a4a2a');
    for (const side of [-1, 1]) p.face([[-0.35, 1.27, 3.06], [-0.35 + side * 0.31, 1.28, 3.05], [-0.35 + side * 0.31, 1.06, 2.74], [-0.35, 1.05, 2.75]], '#f4e8cc', { gain: 1.2 });
    for (const side of [-1, 1]) for (let i = 0; i < 5; i += 1) { const t = 0.16 + i * 0.16; p.face([[-0.35 + side * 0.05, 1.28 - t * 0.22, 3.06 - t * 0.31], [-0.35 + side * 0.26, 1.28 - t * 0.22, 3.06 - t * 0.31], [-0.35 + side * 0.26, 1.274 - t * 0.22, 3.05 - t * 0.31], [-0.35 + side * 0.05, 1.274 - t * 0.22, 3.05 - t * 0.31]], '#6a4a3a'); }
    p.face([[-0.36, 1.285, 3.06], [-0.33, 1.285, 3.06], [-0.33, 0.98, 2.7], [-0.36, 0.98, 2.7]], '#b02a30');
    p.spot('bible', -0.35, 0.98, 2.85, 0.84, 0.36);

    // An armchair with a reading glass on its arm, and a table beside it.
    const [ax, az] = [-2.25, 0.95];
    p.footprint(ax, az, 1.1, 1, 0.7, 14);
    p.sprite(ax, 0, az, () => {
      const leather = p.linear([['#c4694c', 0], ['#97432f', 0.45], ['#5c2219', 1]]);
      const shade = p.linear([['#a24c36', 0], ['#4a1a14', 1]]);
      p.path('M-44 0L-42 -14L-34 -14L-36 0ZM44 0L42 -14L34 -14L36 0Z', '#2a140c');
      p.path('M-46 -40C-52 -78 -50 -112 -30 -116C-14 -120 14 -120 30 -116C50 -112 52 -78 46 -40Z', leather);
      p.path('M30 -116C50 -112 52 -78 46 -40L20 -40C30 -70 32 -100 30 -116Z', '#3a1410', { opacity: 0.4 });
      for (let row = 0; row < 3; row += 1) for (let i = 0; i < 4 - (row % 2); i += 1) {
        const bx = -30 + i * 20 + (row % 2) * 10;
        const by = -104 + row * 17;
        p.line(`M${bx} ${by}L${bx - 10} ${by + 17}M${bx} ${by}L${bx + 10} ${by + 17}`, '#5c2219', 1).circle(bx, by, 1.8, '#4a1a12').circle(bx - 0.5, by - 0.6, 0.7, '#f0b088');
      }
      p.path('M-34 -14L-34 -46C-20 -54 20 -54 34 -46L34 -14Z', shade).path('M-34 -34C-34 -50 -20 -52 0 -52C20 -52 34 -50 34 -34C20 -30 -20 -30 -34 -34Z', '#b45a40').path('M-34 -34C-20 -30 20 -30 34 -34L34 -31C20 -27 -20 -27 -34 -31Z', '#6a2a1e');
      for (const side of [-1, 1]) {
        p.path(`M${side * 32} -10L${side * 32} -56C${side * 30} -70 ${side * 60} -72 ${side * 60} -58C${side * 60} -50 ${side * 54} -48 ${side * 54} -40L${side * 54} -10Z`, side < 0 ? leather : shade);
        p.ellipse(side * 46, -59, 11.5, 8.5, side < 0 ? '#d07a5a' : '#a04c36').ellipse(side * 46, -59, 7, 5, 'none', { stroke: '#5c2219', 'stroke-width': 1 });
        for (let i = 0; i < 6; i += 1) p.circle(side * 52, -46 + i * 6.4, 0.9, '#f0c070');
      }
      p.path('M-54 -10L54 -10L54 -14L-54 -14Z', '#4a1a14');
    });
    if (!see.taken('glass-item')) p.sprite(ax + 0.44, 0.68, az - 0.02, () => p.ellipse(0, -1, 10, 4.4, 'rgba(200,230,240,.35)', { stroke: '#dfe6ee', 'stroke-width': 2 }).line('M9 1L21 6', '#cfd6e0', 3).ellipse(-3, -2, 3.6, 1.4, '#fff', { opacity: 0.7 }));
    p.spot('glass-item', ax + 0.5, 0.6, az - 0.02, 0.42, 0.2);

    const [tx, tz] = [-3.3, 1.4];
    p.footprint(tx, tz, 0.8, 0.8, 0.6, 10);
    p.lathe(tx, 0, tz, [[0.24, 0], [0.05, 0.08], [0.06, 0.4], [0.04, 0.68]], wood, { shine: 0.4 });
    p.lathe(tx, 0.68, tz, [[0.42, 0], [0.42, 0.04]], '#7a4a2a', { smooth: false, shine: 0.5 });
    lamp(p, tx + 0.02, 0.72, tz + 0.16, { h: 0.6, shade: '#3f8a5a', r: 0.2, halo: 0.75 });
    p.box({ x: tx - 0.04, z: tz - 0.18, y: 0.72, w: 0.32, d: 0.22, h: 0.06, colour: '#c8a04a', top: '#d8b45c', yaw: 14 });
    p.spot('memoir', tx - 0.02, 0.68, tz - 0.18, 0.5, 0.2);

    // A map table with the almanac on it.
    table(p, { x: 0.55, z: 0.2, w: 1.15, d: 0.7, h: 0.74, colour: wood, top: '#7a4a2a' });
    p.box({ x: 0.5, z: 0.18, y: 0.74, w: 0.58, d: 0.4, h: 0.03, colour: '#28406a', yaw: 8 });
    paper(p, 0.36, 0.775, 0.2, 0.27, 0.36, { yaw: 8, lines: 6 });
    paper(p, 0.64, 0.775, 0.16, 0.27, 0.36, { yaw: 8, lines: 6, colour: '#e8dab8' });
    candlestick(p, 0.98, 0.74, 0.34, 0.2);
    p.spot('almanac', 0.5, 0.7, 0.1, 0.74, 0.24);

    orrery(p, 2.55, 2.5, { solved: see.solved('orrery') });
    p.spotAround('orrery', [[1.5, 0.95, 2.5], [3.6, 2.3, 2.5]]);
    // The clockmaker's note, folded very small.
    p.sprite(2.02, 0.02, 1.85, () => p.path('M-13 2L-8 -7L12 -8L14 0Z', '#f6ecce').path('M-8 -7L2 -3L12 -8Z', '#d8caa4').line('M-13 2L2 -3L14 0', '#a8946a', 0.7));
    p.spot('orrery-note', 2.02, -0.08, 1.85, 0.46, 0.26);

    // What is left of the smoke.
    for (const [x, y, rx, ry, o] of [[420, 190, 420, 70, 0.2], [900, 130, 460, 60, 0.18], [640, 280, 380, 50, 0.12]]) p.ellipse(x, y, rx, ry, '#b8b0a8', { opacity: o, filter: p.blur(26) });
    p.vignette('#07060c', 0.94, 0.5, 0.5);
  },
};

// ---- The Conservatory: iron, glass and dripping leaves ----

const conservatory = {
  focus: 0.5,
  camera: {
    seed: 14,
    eye: [0, 1.6, -3.9],
    focal: 1040,
    horizon: 450,
    ambient: '#36505a',
    lights: [
      { at: [0.4, 3.6, 4], colour: '#a4ccf4', power: 1.05, reach: 3.2 },
      { at: [-2.2, 1.6, 1.6], colour: '#ffbe6a', power: 1.15, reach: 1.5 },
      { at: [0.1, 1.7, 4.2], colour: '#d8f0c0', power: 1.1, reach: 1.5 },
      { at: [2.6, 1.8, 1.2], colour: '#ffb868', power: 0.8, reach: 1.3 },
    ],
  },
  paint(p, see) {
    const iron = '#3a4e48';
    // Night, seen through a barrel roof.
    p.rect(0, 0, 1600, 900, p.linear([['#0c1830', 0], ['#1f3a5c', 0.5], ['#3f6076', 1]]));
    p.ellipse(1060, 150, 520, 330, p.radial([['#cfe4f8', 0, 0.75], ['#7fa8d0', 0.25, 0.4], ['#3a6090', 1, 0]])).circle(1060, 140, 38, p.radial([['#ffffff', 0], ['#f0f4f4', 0.7], ['#cfdce4', 1]])).ellipse(1050, 132, 9, 6, '#c8d4dc', { opacity: 0.5 }).ellipse(1070, 150, 12, 7, '#c8d4dc', { opacity: 0.45 }).ellipse(1068, 126, 5, 4, '#c8d4dc', { opacity: 0.4 });
    for (const [x, y, rx, ry] of [[900, 170, 260, 26], [1200, 210, 300, 30], [560, 110, 320, 30], [1340, 90, 200, 22]]) p.ellipse(x, y, rx, ry, '#1c3048', { opacity: 0.75, filter: p.blur(14) });
    p.path('M0 470C120 400 220 450 330 420C460 390 520 450 640 430C800 400 900 452 1040 424C1180 398 1300 446 1420 414C1500 396 1560 420 1600 410L1600 900L0 900Z', '#0e2028');
    p.path('M620 436L620 396L640 396L640 380L652 380L652 396L720 396L720 380L732 380L732 396L752 396L752 436Z', '#0a1820');

    const rib = (z, w, colour) => {
      const points = Array.from({ length: 21 }, (_, i) => { const a = Math.PI * (i / 20); return p.at(-Math.cos(a) * 3.9, 1.9 + Math.sin(a) * 2.1, z); });
      const d = `M${p.at(-3.9, 0, z).slice(0, 2).map(Math.round).join(' ')}L${points.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join('L')}L${p.at(3.9, 0, z).slice(0, 2).map(Math.round).join(' ')}`;
      p.line(d, '#1a2a28', w + 2).line(d, colour, w);
      p.line(d, '#a8c8d0', Math.max(0.8, w * 0.18), { opacity: 0.5, transform: 'translate(-1.5 -1.5)' });
    };
    for (let i = 0; i < 13; i += 1) {
      const a = Math.PI * (i / 12);
      const [x0, y0] = p.at(-Math.cos(a) * 3.9, 1.9 + Math.sin(a) * 2.1, 5.6);
      const [x1, y1] = p.at(-Math.cos(a) * 3.9, 1.9 + Math.sin(a) * 2.1, -2.4);
      p.line(`M${x0} ${y0}L${x1} ${y1}`, iron, 3.4).line(`M${x0} ${y0 - 1}L${x1} ${y1 - 1}`, '#9cc0c8', 0.8, { opacity: 0.4 });
    }
    for (const z of [5.6, 4.4, 3.2, 2, 0.8, -0.4, -1.6]) rib(z, 3 + (5.6 - z) * 1.1, iron);
    // The far wall of glass, with a fan at the top.
    for (let i = -3; i <= 3; i += 1) { const [a, b] = [p.at(i * 1.1, 0, 5.6), p.at(i * 1.1, 1.9 + Math.sqrt(Math.max(0, 1 - (i * 1.1 / 3.9) ** 2)) * 2.1, 5.6)]; p.line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, iron, 4); }
    for (const v of [0.9, 1.9, 2.9]) { const [a, b] = [p.at(-3.8, v, 5.6), p.at(3.8, v, 5.6)]; p.line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, iron, 4); }
    for (const side of [-1, 1]) for (const v of [0.95, 1.9]) { const [a, b] = [p.at(side * 3.9, v, 5.6), p.at(side * 3.9, v, -2.6)]; p.line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, iron, 5); }
    for (const side of [-1, 1]) p.face([[side * 3.9, 0, 5.6], [side * 3.9, 0, -3], [side * 3.9, 0.55, -3], [side * 3.9, 0.55, 5.6]], '#8a6a52');
    p.face([[-3.9, 0, 5.58], [3.9, 0, 5.58], [3.9, 0.55, 5.58], [-3.9, 0.55, 5.58]], '#8a6a52');
    // The way back to the house, with lamplight behind the glass.
    const side = wall([3.88, 0, 5.6], BACK, [-1, 0, 0]);
    flat(p, side, 1.75, 0, 2.95, 2.3, iron, { out: 0.02 });
    p.on([side(1.83, 2.2, 0.03), side(2.87, 2.2, 0.03), side(2.87, 0.05, 0.03), side(1.83, 0.05, 0.03)], 104, 215, () => p.rect(-20, -20, 150, 260, p.linear([['#a8682e', 0], ['#ffd48a', 0.4], ['#c8803a', 0.75], ['#5a3420', 1]])).path('M28 215L28 118C28 104 38 96 46 96C54 96 64 104 64 118L64 215Z', '#7a4424', { opacity: 0.5 }));
    flat(p, side, 2.33, 0, 2.38, 2.25, iron, { out: 0.04 });
    for (const v of [0.7, 1.45]) flat(p, side, 1.8, v, 2.9, v + 0.05, iron, { out: 0.04 });
    p.glow(...p.at(...side(2.35, 1.3)).slice(0, 2), 170, 210, '#ffb45a', 0.4);
    p.spotAround('to:library', [side(1.75, 0), side(2.95, 2.3)]);
    // Encaustic tiles.
    tiles(p, -3.9, -3, 3.9, 5.6, 0.52, ['#a4604a', '#d8c8a4'], { shine: 0.7 });
    p.beam([p.at(1, 3.4, 5), p.at(2.4, 3.2, 5), p.at(1.6, 0, 0.6), p.at(-0.8, 0, 0.8)], '#b4d8ff', 0.2, 26);

    // Great plants at the sides.
    const plant = (x, z, r, h, draw) => { pot(p, x, 0, z, { r, h }); p.sprite(x, h, z, draw); };
    plant(-3.2, 4.9, 0.28, 0.4, () => palm(p, { leaves: 11, reach: 150, stem: 90 }));
    plant(3.1, 4.8, 0.28, 0.4, () => palm(p, { leaves: 11, reach: 140, stem: 100, colour: '#477a4e' }));
    plant(-1.75, 5.1, 0.2, 0.3, () => fern(p, { fronds: 13, reach: 70, colour: '#4f8250' }));
    plant(1.75, 5.1, 0.2, 0.3, () => fern(p, { fronds: 13, reach: 74, colour: '#3f7450' }));

    // The glass fern case at the far end.
    const [fx, fz] = [0, 4.3];
    p.footprint(fx, fz, 1.7, 0.9, 0.7, 14);
    p.box({ x: fx, z: fz, y: 0.62, w: 1.6, d: 0.7, h: 0.22, colour: '#4a6a5c' });
    for (const [i, k] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) p.box({ x: fx + i * 0.72, z: fz + k * 0.28, w: 0.07, d: 0.07, h: 0.62, colour: '#3a564c' });
    p.glow(...p.at(fx, 1.3, fz).slice(0, 2), 230, 200, '#c8f0b0', 0.6);
    p.group({}, () => {
      const [x0, y0] = p.at(fx - 0.74, 1.62, fz);
      const [x1, y1] = p.at(fx + 0.74, 0.84, fz);
      p.rect(x0, y0, x1 - x0, y1 - y0, '#16302c', { opacity: 0.75 });
      p.sprite(fx - 0.36, 0.86, fz, () => fern(p, { fronds: 11, reach: 46, colour: '#7ab868' }));
      p.sprite(fx + 0.4, 0.86, fz, () => fern(p, { fronds: 11, reach: 42, colour: '#68a868' }));
      p.sprite(fx + 0.02, 0.86, fz, () => {
        fern(p, { fronds: 9, reach: 32, colour: '#9ad07c' });
        if (see.solved('ferncase')) p.path('M-15 0C-18 -8 -6 -13 2 -10C12 -14 20 -6 16 0C8 5 -8 5 -15 0Z', '#f6f2ea').line('M-9 -4C-2 -8 6 -8 11 -4', '#b8b0c0', 0.8);
      });
      const open = see.solved('ferncase');
      p.path(`M${x0} ${y0}L${x1} ${y0}L${x1} ${y1}L${x0} ${y1}Z`, 'none', { stroke: '#7a9a86', 'stroke-width': 7 }).path(`M${(x0 + x1) / 2} ${y0}L${(x0 + x1) / 2} ${y1}`, 'none', { stroke: '#7a9a86', 'stroke-width': open ? 0 : 5 });
      const [rx, ry] = p.at(fx, 1.94, fz);
      p.path(`M${x0 - 8} ${y0}L${rx - 58} ${ry}L${rx + 58} ${ry}L${x1 + 8} ${y0}Z`, 'rgba(190,230,220,.26)', { stroke: '#7a9a86', 'stroke-width': 6 });
      if (open) p.path(`M${x1} ${y0}L${x1 + 62} ${y0 + 18}L${x1 + 62} ${y1 + 26}L${x1} ${y1}Z`, 'rgba(200,236,240,.3)', { stroke: '#7a9a86', 'stroke-width': 5 });
      else p.path(`M${x0 + 12} ${y1 - 8}L${x0 + 60} ${y0 + 6}L${x0 + 92} ${y0 + 6}L${x0 + 44} ${y1 - 8}Z`, '#fff', { opacity: 0.16 });
      // Six enamel flowers in the frame.
      ['#6a7ae0', '#c86ab0', '#a08ae8', '#7ab0d8', '#f6f6f0', '#f0c840'].forEach((c, i) => {
        const x = x0 + (x1 - x0) * (0.12 + i * 0.152);
        for (let k = 0; k < 5; k += 1) p.circle(x + Math.cos(k * 1.257 - 1.57) * 4.4, y1 + 13 + Math.sin(k * 1.257 - 1.57) * 4.4, 3.4, c);
        p.circle(x, y1 + 13, 2.4, '#ffe9a0');
      });
    });
    p.spotAround('ferncase', [[fx - 0.8, 0.62, fz], [fx + 0.8, 1.95, fz]]);

    // The orchid shelf, warmed by a little brass lamp.
    const shelf = 0.98;
    for (const x of [-3.3, -1.55]) p.box({ x, z: 1.9, w: 0.05, d: 0.4, h: 1.62, colour: '#5a7a6a' });
    p.box({ x: -2.42, z: 1.9, y: shelf, w: 1.85, d: 0.46, h: 0.04, colour: '#8a6a48' });
    p.box({ x: -2.42, z: 1.9, y: 1.58, w: 1.85, d: 0.46, h: 0.04, colour: '#8a6a48' });
    for (const [x, c] of [[-3.05, '#e8b0d8'], [-2.45, '#f4eef4'], [-1.85, '#c890e0']]) {
      pot(p, x, 1.62, 1.9, { r: 0.085, h: 0.13, colour: '#b0603a' });
      p.sprite(x, 1.75, 1.9, () => {
        p.path('M0 0C-14 -4 -20 -12 -24 -10C-20 -2 -8 4 0 2ZM0 0C14 -5 18 -14 22 -12C20 -3 8 4 0 2Z', '#4a7a46');
        p.line('M0 0C2 -24 10 -38 24 -42', '#6a8a4a', 1.4);
        for (const [fx2, fy] of [[7, -28], [14, -37], [24, -41]]) { for (let k = 0; k < 5; k += 1) p.ellipse(fx2 + Math.cos(k * 1.257 - 1.57) * 4.6, fy + Math.sin(k * 1.257 - 1.57) * 4.6, 3.6, 3, c); p.circle(fx2, fy, 2, '#b02a6a'); }
      });
    }
    if (!see.taken('lamp-item')) {
      p.lathe(-2.42, shelf + 0.04, 1.86, [[0.09, 0], [0.1, 0.03], [0.09, 0.09], [0.03, 0.12], [0.025, 0.17]], BRASS, { metal: 1 });
      flame(p, -2.42, shelf + 0.21, 1.86, 0.04, { halo: 0.7 });
    } else p.ellipse(...p.at(-2.42, shelf + 0.045, 1.86).slice(0, 2), 22, 6, '#3a2a18', { opacity: 0.5 });
    p.spot('lamp-item', -2.42, shelf, 1.86, 0.4, 0.42);
    for (const x of [-3.05, -1.9]) p.lathe(x, shelf + 0.04, 1.9, [[0.025, 0], [0.004, 0.02], [0.004, 0.08], [0.03, 0.12], [0.026, 0.17]], '#d8e8ee', { shine: 0.9 });

    // The potting bench: two books, a stoneware pot, and something underneath.
    const [bx, bz] = [2.4, 1.35];
    table(p, { x: bx, z: bz, w: 2, d: 0.7, h: 0.82, colour: '#6e5638', top: '#94744c', leg: 0.09 });
    p.box({ x: bx, z: bz, y: 0.2, w: 1.8, d: 0.6, h: 0.04, colour: '#5a4630' });
    pot(p, bx + 0.5, 0.24, bz, { r: 0.12, h: 0.18 });
    pot(p, bx + 0.22, 0.24, bz + 0.05, { r: 0.1, h: 0.16, colour: '#b05a36' });
    if (!see.taken('glue-item')) {
      p.lathe(bx + 0.1, 0.82, bz + 0.06, [[0.1, 0], [0.12, 0.05], [0.115, 0.16], [0.09, 0.19], [0.1, 0.21]], '#b8a88a', { open: true, inside: '#6a4a20' });
      p.sprite(bx + 0.12, 1.0, bz + 0.06, () => p.line('M0 0L6 -30', '#4a2e1a', 2.6).line('M-1 0L5 -30', '#c89a68', 0.8).path('M-3 3L3 4L4 -5L-2 -6Z', '#c8a86a'));
    }
    p.spot('glue-item', bx + 0.1, 0.8, bz + 0.06, 0.36, 0.5);
    p.box({ x: bx - 0.62, z: bz - 0.06, y: 0.82, w: 0.42, d: 0.32, h: 0.06, colour: '#4a5a34', top: '#5c6e40', yaw: 10 });
    p.face([[bx - 0.76, 0.884, bz + 0.02], [bx - 0.5, 0.884, bz - 0.02], [bx - 0.515, 0.884, bz - 0.1], [bx - 0.775, 0.884, bz - 0.06]], '#e8d8a8');
    p.spot('garden-book', bx - 0.62, 0.78, bz - 0.06, 0.54, 0.24);
    p.box({ x: bx + 0.62, z: bz - 0.08, y: 0.82, w: 0.3, d: 0.24, h: 0.04, colour: '#a85a78', top: '#c87a96', yaw: -12 });
    p.sprite(bx + 0.62, 0.87, bz - 0.1, () => p.ellipse(0, 0, 8, 2.6, '#f4dca0').circle(0, -0.4, 1.8, '#8a2a4a'));
    p.spot('flower-book', bx + 0.62, 0.78, bz - 0.08, 0.46, 0.2);
    p.sprite(bx - 0.15, 0.02, bz - 0.42, () => p.circle(0, -2, 3, p.radial([['#fff', 0], ['#4a465c', 0.3], ['#08060c', 1]], 0.35, 0.3, 0.7)).path('M0 -12L1.2 -5L8 -4L1.2 -2.6L0 4L-1.2 -2.6L-8 -4L-1.2 -5Z', '#fff', { opacity: 0.6 }).line('M6 0C14 -3 18 3 28 -2', '#1c1824', 0.8));
    p.spot('jet-bead', bx - 0.1, -0.1, bz - 0.42, 0.5, 0.26);

    // A wrought-iron table, for reading a page with nothing on it.
    const [wx, wz] = [-0.75, 0.75];
    p.footprint(wx, wz, 0.9, 0.7, 0.6, 12);
    p.sprite(wx, 0, wz, () => { for (const side of [-1, 1]) p.line(`M0 -66C${side * 20} -56 ${side * 4} -30 ${side * 22} -14C${side * 30} -6 ${side * 34} 0 ${side * 26} 0`, '#1c2a28', 4.4).line(`M0 -66C${side * 20} -56 ${side * 4} -30 ${side * 22} -14C${side * 30} -6 ${side * 34} 0 ${side * 26} 0`, '#6a8a84', 1.2); });
    p.lathe(wx, 0.66, wz, [[0.44, 0], [0.45, 0.03]], '#b8ccc4', { smooth: false, shine: 0.7 });
    p.lathe(wx - 0.26, 0.69, wz + 0.08, [[0.03, 0], [0.004, 0.02], [0.004, 0.08], [0.032, 0.13], [0.028, 0.19]], '#e8c878', { shine: 0.9 });
    p.lathe(wx + 0.28, 0.69, wz + 0.12, [[0.03, 0], [0.004, 0.02], [0.004, 0.08], [0.032, 0.13], [0.028, 0.19]], '#e8f0f4', { shine: 0.9 });
    if (see.ready('lemon') || see.solved('lemon')) {
      paper(p, wx, 0.7, wz - 0.06, 0.34, 0.26, { yaw: -10, lines: see.solved('lemon') ? 6 : 0, ink: '#8a5a2a', colour: '#f8f0d8' });
      p.spot('lemon', wx, 0.62, wz - 0.06, 0.6, 0.3);
    }

    // Leaves close enough to brush past.
    p.sprite(-2.95, 0, -0.7, () => fern(p, { fronds: 15, reach: 100, colour: '#2c5a42', spread: 170 }));
    p.sprite(2.75, -0.1, -1.1, () => fern(p, { fronds: 13, reach: 88, colour: '#264e3c', spread: 170 }));
    for (let i = 0; i < 40; i += 1) { const x = p.random(200, 1400); const y = p.random(80, 700); p.circle(x, y, p.random(0.7, 1.8), '#d8f0ff', { opacity: p.random(0.2, 0.7) }); }
    p.glow(800, 380, 520, 330, '#bfe8c0', 0.14);
    p.vignette('#030a0c', 0.92, 0.5, 0.48);
  },
};

// ---- The Late Earl's Study: ten years of dust ----

const study = {
  focus: 0.5,
  camera: {
    seed: 17,
    eye: [0.05, 1.66, -3.1],
    focal: 1060,
    horizon: 390,
    ambient: '#3a3850',
    lights: [
      { at: [0.95, 1.5, 0.75], colour: '#ffbe6e', power: 1.6, reach: 1.9 },
      { at: [-2.4, 2.4, 2.9], colour: '#94bcf4', power: 1.2, reach: 2.2 },
    ],
  },
  paint(p, see) {
    const wood = '#5c3620';
    const paint = '#4a4a5e';
    const { back, left, right } = walls(-3.3, 3.4, 3.6);
    p.face([[-3.3, 3.2, -2], [3.4, 3.2, -2], [3.4, 3.2, 3.6], [-3.3, 3.2, 3.6]], '#8a7e70');
    for (const [W, length] of [[back, 6.7], [left, 6], [right, 6]]) {
      flat(p, W, 0, 0, length, 3.2, paint);
      for (let i = 0; i < length / 0.3; i += 1) flat(p, W, i * 0.3 + 0.02, 1, i * 0.3 + 0.05, 3, mix(paint, '#c8b88a', 0.22));
      panelling(p, W, 0, 0, length, 0.95, Math.round(length / 0.9), wood);
      flat(p, W, 0, 0.93, length, 1.01, mix(wood, '#fff', 0.2), { out: 0.04 });
      flat(p, W, 0, 3, length, 3.2, mix(wood, '#fff', 0.06), { out: 0.06 });
    }
    boards(p, -3.3, -2.6, 3.4, 3.6, '#5a3a26', { shine: 0.2 });
    rug(p, -2, -0.9, 2.1, 2.5, '#3f4a5c', { inner: '#5a3034' });

    // Moonlight through dust.
    casement(p, back, 0.55, 0.95, 1.35, 1.85, { frame: '#a89474', columns: 2, rows: 4, view: (_, w, h) => wetNight(p, w, h, { moon: [0.5, 0.3], glow: '#dceafa' }), curtain: '#5a4a34' });
    p.beam([p.at(...back(0.55, 2.8)), p.at(...back(1.9, 2.8)), p.at(0.5, 0, 0.2), p.at(-1.7, 0, 0.6)], '#a8ccff', 0.3, 20);

    // The reading shelf: eight books kept apart from the rest.
    const s0 = 2.75;
    p.shadow([back(s0 - 0.05, 1.4), back(s0 + 1.7, 1.4), back(s0 + 1.7, 2), back(s0 - 0.05, 2)], 0.4, 8);
    p.box({ x: -3.3 + s0 + 0.8, z: 3.46, y: 1.44, w: 1.66, d: 0.28, h: 0.05, colour: '#7a4c2c' });
    const spines = ['#7a3a2a', '#4a6a5a', '#2c3a5a', '#8a6a34', '#5a2a44', '#3a4a34', '#6a2a2a', '#3a5a6a'];
    let at = s0 + 0.18;
    spines.forEach((colour, i) => {
      const w = [0.13, 0.12, 0.17, 0.15, 0.19, 0.11, 0.14, 0.15][i];
      const h = [0.38, 0.34, 0.42, 0.4, 0.44, 0.35, 0.41, 0.37][i];
      p.box({ x: -3.3 + at + w / 2, z: 3.42, y: 1.49, w: w - 0.012, d: 0.22, h, colour });
      flat(p, back, at + 0.02, 1.49 + h * 0.74, at + w - 0.03, 1.49 + h * 0.8, '#e8c870', { out: 0.3 });
      flat(p, back, at + 0.02, 1.49 + h * 0.2, at + w - 0.03, 1.49 + h * 0.23, '#e8c870', { out: 0.3 });
      at += w;
    });
    for (const u of [s0 + 0.09, s0 + 1.5]) p.lathe(-3.3 + u, 1.49, 3.42, [[0.05, 0], [0.03, 0.05], [0.05, 0.12], [0.02, 0.2]], BRASS, { metal: 0.9 });
    p.spotAround('shelf', [back(s0, 1.42, 0.2), back(s0 + 1.62, 1.98, 0.2)]);
    picture(p, back, 3.05, 2.2, 1, 0.68, () => {
      p.rect(0, 0, 84, 52, p.linear([['#a8b8c0', 0], ['#e0d0a0', 0.6], ['#6a7a4a', 0.62], ['#3a4a2c', 1]])).path('M0 32C20 26 40 34 84 28L84 52L0 52Z', '#5a6a3a').path('M10 40C30 34 56 44 84 38L84 52L10 52Z', '#8aa0ac');
    }, { size: 0.08 });

    // A tall bookcase, the door to the landing, and a globe.
    bookcase(p, back, 5, 1.55, 2.75, { colour: wood, shelves: 6, tidy: 0.8 });
    door(p, right, 0.32, 0.98, 2.15, '#6a3e24', { frame: wood, side: -1 });
    p.spotAround('to:hall', [right(0.32, 0), right(1.3, 2.15)]);
    p.footprint(-2.5, 1.7, 0.6, 0.6, 0.6, 9);
    p.lathe(-2.5, 0, 1.7, [[0.24, 0], [0.05, 0.08], [0.06, 0.4], [0.03, 0.56]], wood, { shine: 0.4 });
    p.ball(-2.5, 0.86, 1.7, 0.27, '#a89a6a');
    p.sprite(-2.5, 0.86, 1.7, () => p.path('M-12 -16C-4 -22 6 -20 8 -12C4 -6 8 0 0 4C-8 2 -6 -6 -14 -8Z', '#6a7a4a', { opacity: 0.8 }).path('M10 2C18 2 20 10 14 18C8 16 6 8 10 2Z', '#6a7a4a', { opacity: 0.8 }).line('M-27 0C-14 8 14 8 27 0M0 -27C-10 -10 -10 10 0 27', '#5a4a30', 0.7, { opacity: 0.6 }).line('M-22 -18A29 29 0 0 0 22 18', BRASS, 2.4));

    // The Earl's chair, pushed back as he left it.
    chair(p, 0.1, 2.1, { facing: 6, seat: '#6a3a2c', wood: '#5a3420', back: 0.7, wide: 0.6 });

    // The desk.
    const [dx, dz] = [0, 0.95];
    p.footprint(dx, dz, 2.6, 1.2, 0.75, 16);
    p.box({ x: dx, z: dz + 0.1, w: 2.3, d: 0.9, h: 0.72, colour: '#6a3e24', shine: 0.4 });
    const desk = wall([dx - 1.15, 0, dz - 0.35], X, BACK);
    for (const u of [0.06, 1.62]) for (const [v, h] of [[0.06, 0.28], [0.38, 0.13], [0.54, 0.13]]) { moulding(p, desk, u, v, u + 0.62, v + h, 0.025, '#7a4a2c', 0.015); p.circle(...p.at(...desk(u + 0.31, v + h / 2, 0.03)).slice(0, 2), 6, BRASS); }
    flat(p, desk, 0.74, 0, 1.56, 0.6, '#140c0a', { out: 0.004 });
    p.box({ x: dx, z: dz + 0.08, y: 0.72, w: 2.44, d: 1.02, h: 0.05, colour: '#8a5632', shine: 0.5 });
    p.face([[dx - 1.05, 0.774, dz + 0.5], [dx + 1.05, 0.774, dz + 0.5], [dx + 1.05, 0.774, dz - 0.3], [dx - 1.05, 0.774, dz - 0.3]], '#2f5a48');
    p.line(`M${[[-1.02, 0.47], [1.02, 0.47], [1.02, -0.27], [-1.02, -0.27]].map(([a, b]) => p.at(dx + a, 0.776, dz + b).slice(0, 2).map(Math.round).join(' ')).join('L')}Z`, GILT, 1.6);

    // The writing box, with five letter-wheels.
    const open = see.solved('writingbox');
    const [wx, wz] = [0.1, dz + 0.14];
    p.footprint(wx, wz, 0.74, 0.44, 0.6, 7, 0.775);
    p.box({ x: wx, z: wz, y: 0.775, w: 0.68, d: 0.4, h: open ? 0.17 : 0.25, colour: '#7a3a24', top: open ? '#1c0e0a' : '#94492c', shine: 0.6 });
    if (open) {
      p.face([[wx - 0.34, 0.945, wz + 0.2], [wx + 0.34, 0.945, wz + 0.2], [wx + 0.34, 1.29, wz + 0.32], [wx - 0.34, 1.29, wz + 0.32]], '#a8583a');
      p.face([[wx - 0.29, 0.98, wz + 0.2], [wx + 0.29, 0.98, wz + 0.2], [wx + 0.29, 1.25, wz + 0.3], [wx - 0.29, 1.25, wz + 0.3]], '#6a2a38');
      p.face([[wx - 0.2, 0.95, wz + 0.1], [wx + 0.2, 0.95, wz + 0.1], [wx + 0.24, 1.0, wz - 0.14], [wx - 0.16, 1.0, wz - 0.14]], '#f8eed4', { gain: 1.2 });
    }
    const face = wall([wx - 0.34, 0.775, wz - 0.2], X, BACK);
    flat(p, face, 0.12, 0.035, 0.56, 0.135, BRASS, { out: 0.006, shine: 0.8 });
    for (let i = 0; i < 5; i += 1) {
      flat(p, face, 0.145 + i * 0.08, 0.045, 0.21 + i * 0.08, 0.125, '#f0dcae', { out: 0.012 });
      const [x, y, s] = p.at(...face(0.178 + i * 0.08, 0.06, 0.014));
      p.text(x, y, open ? 'HOMES'[i] : 'QXKZV'[i], '#3a2010', s * 0.066, { 'font-weight': 700 });
    }
    p.spotAround('writingbox', [face(-0.02, -0.02), face(0.7, open ? 0.5 : 0.26)]);
    p.sprite(wx - 0.52, 0.777, wz - 0.24, () => p.path('M-14 0L-10 -17L13 -19L16 -2Z', '#f6ecd2').path('M-14 0L-10 -17L-7 -17L-10 0Z', '#c8b898').line('M-5 -13L9 -14M-6 -10L10 -11M-6 -7L8 -8', '#6a4a6a', 0.9));
    p.spot('box-note', wx - 0.51, 0.76, wz - 0.24, 0.38, 0.24);

    // The account book, a rolled chart, his pipe, and the candle you brought.
    p.box({ x: -0.86, z: dz + 0.2, y: 0.775, w: 0.36, d: 0.44, h: 0.05, colour: '#4a2a4a', yaw: 12 });
    p.face([[-1.02, 0.83, dz + 0.4], [-0.68, 0.83, dz + 0.33], [-0.72, 0.83, dz - 0.04], [-1.05, 0.83, dz + 0.02]], '#efe2c0', { gain: 1.1 });
    for (let i = 0; i < 6; i += 1) p.face([[-0.98, 0.834, dz + 0.34 - i * 0.055], [-0.74, 0.834, dz + 0.29 - i * 0.055], [-0.74, 0.834, dz + 0.282 - i * 0.055], [-0.98, 0.834, dz + 0.332 - i * 0.055]], i === 3 ? '#b02a24' : '#5a4636');
    p.spot('account', -0.87, 0.76, dz + 0.1, 0.5, 0.26);
    const roll = (x, y, z) => p.at(x, y, z);
    const [ra, rb] = [roll(0.62, 0.81, dz - 0.16), roll(1.12, 0.81, dz - 0.02)];
    p.line(`M${ra[0]} ${ra[1]}L${rb[0]} ${rb[1]}`, '#8a7450', 22).line(`M${ra[0]} ${ra[1] - 2}L${rb[0]} ${rb[1] - 2}`, '#e8d8b0', 17).line(`M${ra[0]} ${ra[1] - 6}L${rb[0]} ${rb[1] - 6}`, '#fff6dc', 5).ellipse(ra[0] - 4, ra[1] - 1, 6, 10, '#cbb68a').ellipse(ra[0] - 4, ra[1] - 1, 3, 5, '#6a5636');
    p.line(`M${(ra[0] + rb[0]) / 2} ${(ra[1] + rb[1]) / 2 - 11}l3 21`, '#a83a4a', 4);
    p.spot('nursery-chart', 0.87, 0.74, dz - 0.1, 0.62, 0.18);
    p.lathe(0.64, 0.775, dz + 0.4, [[0.07, 0], [0.09, 0.03]], '#8a94a0', { open: true, metal: 0.5 });
    p.sprite(0.64, 0.8, dz + 0.4, () => p.path('M-6 -2C-7 -9 1 -9 1 -3C1 1 -5 2 -6 -2Z', '#5a2e18').line('M0 -2C6 -4 10 -7 14 -10', '#2a1810', 1.8));
    candlestick(p, 0.95, 0.775, dz + 0.34, 0.2, { wax: 0.2, halo: 0.8 });

    // Dust, lit from both sides.
    for (let i = 0; i < 110; i += 1) p.circle(p.random(120, 1300), p.random(100, 760), p.random(0.5, 1.7), p.random() < 0.6 ? '#dcebff' : '#ffe2b0', { opacity: p.random(0.12, 0.6) });
    p.line('M1330 60C1350 90 1400 100 1440 90M1320 70C1330 110 1380 140 1450 140M1326 64C1340 110 1400 124 1452 116', '#c8c8d8', 0.8, { opacity: 0.35 });
    p.vignette('#06060c', 0.95, 0.5, 0.52);
  },
};

export default { hall, passage, dining, music, library, conservatory, study };
