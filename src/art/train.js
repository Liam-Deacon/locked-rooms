// The Midnight Meridian, 1934. One picture for each place.
//
// From the engine back: signal desk, baggage van, sleeping car, bar car, blue
// salon, dining car. Doors in the pictures follow that order.
import { mix } from './kit.js';
import { FIGURES } from './people.js';
import { BRASS, GILT, boards, chair, flat, lamp, moulding, paper, table, tiles, wall } from './props.js';
import { LIQUEURS, MERIDIAN, bottle, carriagePlan, clockFace, corners, crest, gangway, inset, mountains, nightingale, operaGlasses, pane, piece, posterArt, signalLamp, sunburst, tallGlass, tub, tulip, vault } from './train-props.js';

const X = [1, 0, 0];
const BACK = [0, 0, -1];
const walls = (left, right, far) => ({
  back: wall([left, 0, far], X, BACK),
  left: wall([left, 0, far], BACK, X),
  right: wall([right, 0, far], BACK, [-1, 0, 0]),
});

// ---- Bar Car "Le Zénith": black lacquer, mirrors and a brass sun ----

const bar = {
  focus: 0.5,
  camera: {
    seed: 31,
    eye: [0, 1.6, -2.6],
    focal: 1040,
    horizon: 390,
    ambient: '#40364a',
    lights: [
      { at: [0.4, 2, 1.9], colour: '#ffcf80', power: 1.35, reach: 1.7 },
      { at: [-2.3, 2, 0.9], colour: '#ffb866', power: 0.9, reach: 1.3 },
      { at: [2.3, 2, 0.9], colour: '#ffb866', power: 0.9, reach: 1.3 },
      { at: [0, 2.3, -1.4], colour: '#ffdcae', power: 0.8, reach: 2 },
    ],
  },
  paint(p, see) {
    const lacquer = '#221c26';
    const jade = '#2c5a50';
    const far = 2.6;
    const back = wall([-2.3, 0, far], X, BACK);
    // The ends of the car are curved, with a door in each.
    const left = wall([-3.05, 0, 1.35], [0.5145, 0, 0.8575], [0.8575, 0, -0.5145]);
    const right = wall([2.3, 0, far], [0.5145, 0, -0.8575], [-0.8575, 0, -0.5145]);

    p.face([[-3.4, 2.65, -2], [3.4, 2.65, -2], [3.4, 2.65, far], [-3.4, 2.65, far]], '#3a2c34', { shine: 0.5 });
    for (const x of [-2.2, -1.1, 0, 1.1, 2.2]) p.face([[x - 0.02, 2.645, -2], [x + 0.02, 2.645, -2], [x + 0.02, 2.645, far], [x - 0.02, 2.645, far]], BRASS);
    // A stepped ceiling light, like a second sun.
    for (const [r, colour] of [[0.92, BRASS], [0.86, '#d8b888'], [0.62, BRASS], [0.57, '#f4dcae'], [0.32, BRASS], [0.28, '#fff6dc']]) p.face(Array.from({ length: 28 }, (_, i) => [Math.cos(i * 0.2244) * r * 1.5, 2.64, 0.95 + Math.sin(i * 0.2244) * r]), colour, { flat: true });
    p.glow(...p.at(0, 2.6, 0.95).slice(0, 2), 620, 170, '#ffd898', 0.5);
    tiles(p, -3.6, -2.4, 3.6, far, 0.6, ['#2a2430', '#c9b48a'], { shine: 1 });

    for (const [W, length] of [[back, 4.6], [left, 1.458], [right, 1.458]]) {
      flat(p, W, 0, 0, length, 2.65, jade);
      flat(p, W, 0, 0, length, 0.92, lacquer, { shine: 0.8 });
      for (const v of [0.94, 2.42]) flat(p, W, 0, v, length, v + 0.035, BRASS, { out: 0.03, shine: 0.6 });
      flat(p, W, 0, 2.5, length, 2.65, lacquer, { out: 0.05 });
    }
    for (const W of [wall([-3.05, 0, 1.35], BACK, X), wall([3.05, 0, 1.35], BACK, [-1, 0, 0])]) {
      flat(p, W, 0, 0, 3.6, 2.65, jade);
      flat(p, W, 0, 0, 3.6, 0.92, lacquer, { shine: 0.8 });
      for (const v of [0.94, 2.42]) flat(p, W, 0, v, 3.6, v + 0.035, BRASS, { out: 0.03 });
    }

    const free = see.solved('cocktail');
    gangway(p, left, 0.24, 0.95, 2.05, { colour: '#3a2030', sign: 'WAGONS-LITS', light: free ? '#ffd28a' : '#a07850', open: free });
    p.spotAround('to:sleeping', corners(left, 0.24, 0, 1.19, 2.05));
    gangway(p, right, 0.27, 0.95, 2.05, { colour: '#3a2030', sign: 'SALON BLEU', light: free ? '#ffd28a' : '#a07850', open: free, side: -1 });
    p.spotAround('to:salon', corners(right, 0.27, 0, 1.22, 2.05));

    // Night at the windows, and the brass sun over the shelves.
    for (const u of [0.16, 3.76]) pane(p, back, u, 1.06, 0.66, 1.16, { wood: lacquer, moon: u > 1 ? [0.55, 0.26] : null, curtain: '#7a2a3a', wide: 0.2 });
    inset(p, back, 1.05, 1.98, 2.5, 0.56, () => {
      p.rect(0, 0, 250, 56, lacquer).group({ transform: 'translate(125 56)' }, () => sunburst(p, 122, { rays: 17 }));
    });
    p.glow(...p.at(0, 2.1, far).slice(0, 2), 330, 130, '#ffc860', 0.45);

    // The mirrored shelves, lit from behind.
    p.shadow([back(1, 0.9), back(3.6, 0.9), back(3.6, 2), back(1, 2)], 0.5, 10);
    flat(p, back, 1.05, 0.9, 3.55, 1.98, lacquer, { out: 0.02 });
    inset(p, back, 1.12, 0.96, 2.36, 0.98, () => {
      p.rect(0, 0, 236, 98, p.linear([['#7a6a78', 0], ['#4a4458', 0.5], ['#2c2a3c', 1]], 0, 0, 1, 1));
      for (const x of [0, 59, 118, 177]) p.path(`M${x} 0L${x + 34} 0L${x + 8} 98L${x} 98Z`, '#fff', { opacity: 0.07 }).line(`M${x} 0L${x} 98`, '#1a1620', 0.8);
      p.rect(98, 0, 138, 64, p.radial([['#fff8dc', 0], ['#ffdf98', 0.5], ['#c8843a', 1]], 0.5, 0.7, 0.75));
      for (const x of [14, 26, 38, 52, 66, 80]) p.path(`M${x - 4} 60L${x - 3} 48L${x + 3} 48L${x + 4} 60Z`, '#e8f2f8', { opacity: 0.4 }).line(`M${x - 3} 48L${x - 3.6} 60`, '#fff', 0.7);
    }, 0.025);
    flat(p, back, 1.05, 1.3, 3.55, 1.335, BRASS, { out: 0.16 });
    ['chartreuse', 'cognac', 'cream', 'cacao', 'curacao', 'grenadine'].forEach((id, i) => {
      p.sprite(...back(2.24 + i * 0.222, 1.335, 0.12), () => bottle(p, LIQUEURS[id], { shape: i % 3 }), { size: 1.22 });
    });
    p.spotAround('bottles', [back(2.1, 1.3, 0.12), back(3.5, 1.9, 0.12)]);

    for (const u of [0.98, 3.62]) tulip(p, back, u, 1.62, { size: 0.9 });

    // Lucien, and the bar he lives behind.
    p.sprite(-0.76, 0, 1.85, () => {
      FIGURES.gentleman(p, 'lucien', { coat: '#f0ead8', trousers: '#17151f', waistcoat: '#17151f', arms: 'holding', tails: false });
      p.path('M-13 -112L-14 -124L-3 -124L-4 -112Z', '#e8f4fa', { opacity: 0.7, stroke: '#fff', 'stroke-width': 0.6 }).path('M-16 -110C-10 -114 -2 -112 2 -106L0 -92C-4 -98 -10 -96 -14 -100Z', '#fffdf4').path('M-4 -111L2 -106L0 -92L-5 -99Z', '#a8a4b8');
    });
    p.spot('lucien', -0.76, 1.1, 1.85, 0.62, 0.72);
    const [x0, x1, z0] = [-2.05, 2.05, 1.05];
    const top = 1.06;
    p.shadow([[x0, 0, z0], [x1, 0, z0], [x1, 0, z0 - 0.5], [x0, 0, z0 - 0.5]], 0.7, 16);
    p.box({ x: 0, z: 1.3, w: x1 - x0, d: 0.5, h: top - 0.05, colour: lacquer, shine: 1 });
    const front = wall([x0, 0, z0], X, BACK);
    for (let i = 0; i < 24; i += 1) if (Math.abs(i - 11.5) > 2.6) flat(p, front, 0.05 + i * 0.167, 0.16, 0.13 + i * 0.167, 0.92, i % 2 ? '#3a303e' : '#2c2430', { out: 0.02, shine: 1 });
    for (const v of [0.1, 0.94]) flat(p, front, 0, v, x1 - x0, v + 0.03, BRASS, { out: 0.03, shine: 0.8 });
    flat(p, front, 1.62, 0.14, 2.48, 0.93, '#17131a', { out: 0.03, shine: 0.6 });
    for (const u of [1.6, 2.46]) flat(p, front, u, 0.13, u + 0.03, 0.94, BRASS, { out: 0.04, shine: 0.8 });
    p.sprite(...front(2.05, 0.56, 0.05), () => crest(p), { size: 0.5 });
    p.spotAround('crest', [front(1.66, 0.14, 0.05), front(2.44, 0.93, 0.05)]);
    p.box({ x: 0, z: 1.26, y: top - 0.05, w: x1 - x0 + 0.16, d: 0.72, h: 0.05, colour: '#3a2c30', top: '#4a363a', shine: 1.6 });
    p.box({ x: 0, z: 0.895, y: top - 0.052, w: x1 - x0 + 0.16, d: 0.02, h: 0.056, colour: BRASS, shine: 1 });
    // A brass foot-rail.
    p.box({ x: 0, z: 0.86, y: 0.16, w: x1 - x0, d: 0.04, h: 0.04, colour: BRASS, shine: 1 });

    // On the bar: the glass to fill, the long spoon, your matchbook.
    p.footprint(-0.02, 1.14, 0.44, 0.2, 0.5, 5, top);
    if (free) {
      p.lathe(-0.04, top, 1.14, [[0.2, 0], [0.22, 0.02]], '#d4dae2', { metal: 0.9, smooth: false });
      MERIDIAN.forEach((colour, i) => p.lathe(-0.16 + i * 0.08, top + 0.02, 1.14, [[0.022, 0], [0.024, 0.05], [0.026, 0.06]], colour, { shine: 0.9 }));
    } else {
      p.lathe(-0.12, top, 1.16, [[0.1, 0], [0.1, 0.008]], '#c8a24a', { smooth: false });
      p.sprite(-0.12, top + 0.01, 1.14, () => tallGlass(p), { size: 1.1 });
    }
    p.sprite(0.12, top + 0.005, 1.04, () => p.line('M-16 -1L15 -4', '#e8eef4', 1.3).ellipse(18, -4.4, 4, 1.5, '#e8eef4').line('M-14 -1.2q3 -2 6 .4q3 -2 6 .2', '#8a94a0', 0.6));
    p.spot('cocktail', -0.01, top - 0.04, 1.14, 0.54, 0.44);
    // Your own glass, with the note under it, and the matchbook beside it.
    p.face([[1.2, top + 0.002, 1.22], [1.38, top + 0.002, 1.24], [1.42, top + 0.002, 1.08], [1.23, top + 0.002, 1.06]], '#f4ead0', { gain: 1.2 });
    p.lathe(1.3, top, 1.14, [[0.034, 0], [0.004, 0.012], [0.004, 0.08], [0.05, 0.13], [0.056, 0.16]], '#dbe8f0', { shine: 1, opacity: 0.75 });
    if (!see.taken('match-item')) {
      p.sprite(1.56, top + 0.005, 1.08, () => p.path('M-10 0L-7 -7.4L9 -8.4L8 -.8Z', '#120e14', { stroke: '#4a3a2a', 'stroke-width': 0.4 }).path('M-10 0L8 -.8L8 .8L-10 1.6Z', BRASS).group({ transform: 'translate(0 -2.4) skewX(-12) scale(1 .6)' }, () => sunburst(p, 5.4, { rays: 9 })));
    }
    p.spot('match-item', 1.56, top - 0.07, 1.08, 0.3, 0.24);
    if (see.shown('glass-item')) {
      p.box({ x: -1.6, z: 1.2, y: top, w: 0.44, d: 0.28, h: 0.025, colour: '#8a5a2c', top: '#a8743c' });
      if (!see.taken('glass-item')) p.sprite(-1.6, top + 0.03, 1.2, () => p.ellipse(0, -1, 9, 3.2, '#1a3a88').path('M-9 -1C-9 -8 -7 -9 -6 -12L-2 -7L1 -11L5 -6L9 -9L9 -1C6 3 -6 3 -9 -1Z', p.linear([['#8ab8ff', 0], [LIQUEURS.curacao, 0.5], ['#12307a', 1]], 0, 0, 1, 1), { opacity: 0.9 }).line('M-7 -2L-6 -9', '#dceaff', 1).path('M13 0L16 -5L19 -1ZM-15 1L-13 -3L-11 1Z', '#5a90f0'));
      p.spot('glass-item', -1.6, top - 0.04, 1.2, 0.46, 0.26);
    }

    // Stools, kept clear of the crest.
    for (const x of [-1.62, -0.96, 1.02, 1.68]) {
      p.footprint(x, 0.35, 0.44, 0.4, 0.6, 9);
      p.lathe(x, 0, 0.35, [[0.2, 0], [0.19, 0.02], [0.03, 0.05], [0.025, 0.62], [0.06, 0.66]], BRASS, { metal: 0.9 });
      p.lathe(x, 0.66, 0.35, [[0.17, 0], [0.2, 0.03], [0.2, 0.08], [0.17, 0.11]], '#8a2a3c', { shine: 0.6 });
    }
    p.vignette('#07040a', 0.92, 0.5, 0.5);
  },
};

// ---- The Blue Salon: midnight velvet, a tiny stage and a painted sky ----

const salon = {
  focus: 0.52,
  camera: {
    seed: 42,
    eye: [0.05, 1.62, -3.5],
    focal: 1060,
    horizon: 392,
    ambient: '#343c68',
    lights: [
      { at: [0.5, 2.4, 1.6], colour: '#cfe0ff', power: 1.25, reach: 1.9 },
      { at: [-2.4, 2, 1.6], colour: '#ffcf90', power: 0.85, reach: 1.5 },
      { at: [2.6, 1.9, 0.6], colour: '#86a8ea', power: 0.6, reach: 1.9 },
      { at: [-0.6, 1.4, -0.6], colour: '#ffc684', power: 0.75, reach: 1.4 },
    ],
  },
  paint(p, see) {
    const velvet = '#22367a';
    const wood = '#2c2a4a';
    const silver = '#c4d0e4';
    const far = 3.2;
    const { back, left, right } = walls(-3.2, 3.2, far);
    vault(p, { left: -3.2, right: 3.2, near: -2.6, far, spring: 2.5, crown: 3.25, colour: '#1c2a62', rib: silver, ribs: [2.2, 0.8, -0.6] });
    // Silver stars overhead.
    for (let i = 0; i < 70; i += 1) {
      const a = p.random(0.3, Math.PI - 0.3);
      const [x, y, s] = p.at(-Math.cos(a) * 3.14, 2.5 + Math.sin(a) * 0.72, p.random(-1.4, far));
      p.path(`M${x} ${y - s * 0.03}l${s * 0.008} ${s * 0.022}l${s * 0.022} ${s * 0.008}l${-s * 0.022} ${s * 0.008}l${-s * 0.008} ${s * 0.022}l${-s * 0.008} ${-s * 0.022}l${-s * 0.022} ${-s * 0.008}l${s * 0.022} ${-s * 0.008}Z`, '#dfe8ff', { opacity: p.random(0.35, 0.95) });
    }
    // Three of them are lamps.
    for (const [x, y, z, r] of [[-1.75, 2.5, 1.9, 0.2], [0.55, 2.72, 1.2, 0.25], [2.35, 2.48, 1.7, 0.2]]) {
      const [sx, sy, s] = p.at(x, y, z);
      const roof = 2.5 + Math.sqrt(1 - (x / 3.2) ** 2) * 0.75;
      p.line(`M${sx} ${sy}L${sx} ${p.at(x, roof, z)[1]}`, silver, 1.6).glow(sx, sy, s * 0.75, s * 0.75, '#dce8ff', 0.6);
      for (let i = 0; i < 8; i += 1) {
        const long = s * r * (i % 2 ? 0.55 : 1);
        const turn = { transform: `translate(${sx} ${sy}) rotate(${i * 45})` };
        p.path(`M0 0L${-long * 0.22} ${-long * 0.3}L0 ${-long}Z`, '#ffffff', turn).path(`M0 0L${long * 0.22} ${-long * 0.3}L0 ${-long}Z`, '#9ab4e8', turn);
      }
      p.alive('glow', x, y, z, 0.7);
    }
    for (const [W, length] of [[back, 6.4], [left, 6], [right, 6]]) {
      flat(p, W, 0, 0, length, 2.5, velvet);
      for (let i = 0; i < length / 0.4; i += 1) flat(p, W, i * 0.4, 0.92, i * 0.4 + 0.012, 2.42, mix(velvet, '#000', 0.4));
      flat(p, W, 0, 0, length, 0.86, wood, { shine: 0.6 });
      for (const v of [0.86, 2.42]) flat(p, W, 0, v, length, v + 0.05, silver, { out: 0.03, shine: 0.6 });
    }
    boards(p, -3.2, -2.6, 3.2, far, '#3a3048', { width: 0.2, shine: 0.8 });
    // A sun in the carpet, rising from the stage.
    const ray = (a, r) => [0.55 + Math.cos(a) * r * 1.15, 0.003, 2 - Math.sin(a) * r];
    const sweep = (r, a0 = 0, a1 = Math.PI) => Array.from({ length: 25 }, (_, i) => ray(a0 + ((a1 - a0) * i) / 24, r));
    p.face(sweep(3.6), '#a8b4cc').face(sweep(3.54), '#1c2c66');
    for (let i = 0; i < 17; i += 1) p.face([ray(((i + 0.12) * Math.PI) / 17, 1.7), ray(((i + 0.5) * Math.PI) / 17, i % 2 ? 3.05 : 3.4), ray(((i + 0.88) * Math.PI) / 17, 1.7)], i % 2 ? '#3a5ab0' : '#5a78c4');
    p.face(sweep(1.7), '#a8b4cc').face(sweep(1.64), '#26407e');

    for (const u of [0.55, 2.35, 4.15]) pane(p, right, u, 1.02, 1.1, 1.15, { frame: silver, wood, moon: u < 1 ? [0.4, 0.25] : null, curtain: '#2c4696' });
    p.beam([p.at(...right(0.6, 2.1)), p.at(...right(1.6, 2.1)), p.at(0.9, 0, 0), p.at(1.6, 0, 1.6)], '#8cb0ff', 0.16, 20);

    gangway(p, left, 0.85, 0.95, 2.08, { colour: '#3a2030', frame: wood, sign: 'LE ZÉNITH' });
    p.spotAround('to:bar', corners(left, 0.85, 0.2, 1.8, 2.08));
    tulip(p, left, 2.35, 1.7);
    const dined = see.solved('clock');
    gangway(p, back, 0.14, 0.86, 2.06, { colour: '#4a4668', frame: silver, sign: 'DÎNER', light: dined ? '#ffd28a' : '#8a7a78', open: dined });
    p.spotAround('to:dining', corners(back, 0.14, 0, 1, 2.06));

    // The stage, in its alcove of curtains.
    const [s0, s1] = [2.72, 4.78];
    inset(p, back, s0, 0.2, s1 - s0, 2.2, () => {
      const [w, h] = [206, 220];
      p.rect(0, 0, w, h, p.radial([['#5a7ad0', 0], ['#24388a', 0.55], ['#0e1844', 1]], 0.5, 0.35, 0.7));
      p.group({ transform: `translate(${w / 2} ${h})` }, () => sunburst(p, 150, { rays: 15, light: '#4a68c0', dark: '#1c2c70' }));
      p.path(`M${w / 2 - 20} 0L${w / 2 + 20} 0L${w / 2 + 86} ${h}L${w / 2 - 86} ${h}Z`, '#dce8ff', { opacity: 0.22 });
    });
    for (const [u, w] of [[s0 - 0.12, 0.5], [s1 - 0.38, 0.5]]) for (let i = 0; i < 6; i += 1) flat(p, back, u + (i * w) / 6, 0.2, u + ((i + 1) * w) / 6, 2.4, i % 2 ? '#8a94b4' : '#dfe6f4', { out: 0.1 });
    inset(p, back, s0 - 0.2, 2.06, s1 - s0 + 0.4, 0.44, () => {
      for (let i = 0; i < 9; i += 1) p.path(`M${i * 27.4} 0L${i * 27.4 + 27.4} 0L${i * 27.4 + 27.4} 22Q${i * 27.4 + 13.7} 46 ${i * 27.4} 22Z`, i % 2 ? '#aab4cc' : '#e8eef8').path(`M${i * 27.4} 22Q${i * 27.4 + 13.7} 46 ${i * 27.4 + 27.4} 22`, 'none', { stroke: BRASS, 'stroke-width': 2 });
    }, 0.14);
    const stage = [];
    for (let i = 0; i <= 12; i += 1) stage.push([0.55 - Math.cos((Math.PI * i) / 12) * 1.25, 0.2, far - 0.02 - Math.sin((Math.PI * i) / 12) * 1.15]);
    p.shadow(stage.map(([x, , z]) => [x, 0, z - 0.1]), 0.6, 12);
    for (let i = 0; i < 12; i += 1) p.face([stage[i], stage[i + 1], [stage[i + 1][0], 0, stage[i + 1][2]], [stage[i][0], 0, stage[i][2]]], i % 2 ? '#4a5a9a' : '#34427e');
    p.face(stage, '#6a5a74', { shine: 1 });
    p.line(`M${stage.map((point) => p.at(...point).slice(0, 2).map(Math.round).join(' ')).join('L')}`, silver, 3);

    // An upright piano, with the wall clock and the conductor's card above it.
    p.footprint(-1.3, 2.75, 1.3, 0.6, 0.7, 10);
    p.box({ x: -1.3, z: 2.9, w: 1.24, d: 0.46, h: 1.12, colour: '#dfe4ee', shine: 0.7 });
    p.box({ x: -1.3, z: 2.88, y: 1.12, w: 1.3, d: 0.52, h: 0.04, colour: '#f4f6fa' });
    p.box({ x: -1.3, z: 2.58, y: 0.62, w: 1.24, d: 0.3, h: 0.08, colour: '#dfe4ee' });
    for (const x of [-1.86, -0.74]) p.box({ x, z: 2.5, w: 0.07, d: 0.08, h: 0.62, colour: '#c8d0e0' });
    for (let i = 0; i < 26; i += 1) p.face([[-1.88 + i * 0.045, 0.705, 2.66], [-1.839 + i * 0.045, 0.705, 2.66], [-1.839 + i * 0.045, 0.705, 2.46], [-1.88 + i * 0.045, 0.705, 2.46]], '#fffaf0', { gain: 1.2 });
    for (let i = 0; i < 25; i += 1) if (![2, 6].includes(i % 7)) p.face([[-1.852 + i * 0.045, 0.712, 2.66], [-1.826 + i * 0.045, 0.712, 2.66], [-1.826 + i * 0.045, 0.712, 2.54], [-1.852 + i * 0.045, 0.712, 2.54]], '#1a1626');
    p.sprite(-1.3, 0.78, 2.65, () => sunburst(p, 30, { rays: 11, light: '#b8c4dc', dark: '#8a98b8' }));
    p.sprite(-1.3, 0, 2, () => p.ellipse(0, 0, 20, 4, '#000', { opacity: 0.4 }).path('M-3 0L-2 -40L2 -40L3 0Z', '#8a94aa').ellipse(0, -1, 15, 3, '#aab4c8').ellipse(0, -44, 21, 6, '#2c4696').ellipse(0, -46, 21, 5.4, '#4a68c0'));

    const [cx, cy] = [1.9, 1.98];
    p.shadow([back(cx - 0.34, cy - 0.42), back(cx + 0.42, cy - 0.42), back(cx + 0.42, cy + 0.34), back(cx - 0.34, cy + 0.34)], 0.5, 9);
    if (dined) {
      p.sprite(...back(cx, cy, 0.05), () => p.circle(0, 0, 36, BRASS).circle(0, 0, 31, '#140f1c').line('M0 -20L0 -8', '#cfa050', 1.6).path('M0 -9a4.4 4.4 0 1 0 .1 0ZM-1.2 -.4L-1.2 14L4 14L4 11.6L1.2 11.6L1.2 9L3.4 9L3.4 7L1.2 7L1.2 -.4Z', '#ffe08a'));
      p.sprite(...back(cx - 0.36, cy, 0.3), () => p.group({ transform: 'scale(.34 .72)' }, () => clockFace(p, { hour: 11, minute: 24 })));
    } else p.sprite(...back(cx, cy, 0.05), () => p.group({ transform: 'scale(.72)' }, () => clockFace(p)));
    p.spotAround('clock', [back(cx - 0.38, cy - 0.37), back(cx + 0.38, cy + 0.38)]);
    p.shadow([back(cx - 0.18, 1.28), back(cx + 0.2, 1.28), back(cx + 0.2, 1.54), back(cx - 0.18, 1.54)], 0.4, 4);
    flat(p, back, cx - 0.19, 1.3, cx + 0.19, 1.55, '#f6eed8', { out: 0.03, gain: 1.15 });
    for (let i = 0; i < 4; i += 1) flat(p, back, cx - 0.15, 1.49 - i * 0.045, cx + (i === 3 ? 0.02 : p.random(0.08, 0.15)), 1.503 - i * 0.045, '#1f7a4a', { out: 0.035 });
    p.spotAround('clock-card', [back(cx - 0.24, 1.21), back(cx + 0.24, 1.58)]);

    // The poster. Her pose is a clue, so it matches the close-up exactly.
    p.shadow([back(5.02, 0.96), back(6.12, 0.96), back(6.12, 2.3), back(5.02, 2.3)], 0.5, 9);
    flat(p, back, 5, 0.98, 6.06, 2.32, silver, { out: 0.04 });
    inset(p, back, 5.04, 1.02, 0.98, 1.26, () => posterArt(p, 98, 126), 0.05);
    p.spotAround('poster', [back(5, 0.98), back(6.06, 2.32)]);

    // Mme Duval, on her stage, with her feet on the drum.
    const [mx, mz] = [0.55, 2.45];
    p.sprite(mx, 0.2, mz + 0.08, () => {
      p.path('M-38 -4C-46 -90 -28 -116 0 -116C28 -116 46 -90 38 -4Z', p.linear([['#f4f7fc', 0], ['#b8c4dc', 0.5], ['#6a7aa4', 1]], 0, 0, 1, 0.4)).path('M-30 -30C-35 -88 -20 -106 0 -106C20 -106 35 -88 30 -30Z', '#93284a');
      for (let i = -2; i <= 2; i += 1) p.line(`M${i * 9} -36Q${i * 12} -80 ${i * 8} -104`, '#5a1230', 1);
    });
    p.sprite(mx, 0.2, mz, () => {
      FIGURES.seatedLady(p, 'coralie', { dress: '#9aa4b4', trim: '#f2f6fa', long: false, sleeves: false, hat: true });
      for (let i = 0; i < 80; i += 1) { const y = p.random(-104, -24); p.circle(p.random(-1, 1) * (y > -64 ? 24 : 16), y, p.random(0.4, 0.9), '#ffffff', { opacity: p.random(0.4, 1) }); }
    });
    p.sprite(mx, 0.2, mz - 0.1, () => {
      for (const side of [-1, 1]) p.path(`M${side * 41} 0L${side * 41} -58C${side * 41} -68 ${side * 27} -68 ${side * 27} -58L${side * 27} 0Z`, p.linear([['#f4f7fc', 0], ['#8a9ac0', 1]], 0, 0, 1, 0));
    });
    p.sprite(mx, 0.2, mz - 0.18, () => {
      p.ellipse(0, 0, 27, 5, '#000', { opacity: 0.4 }).path('M-25 -3C-25 3 25 3 25 -3L25 -26L-25 -26Z', p.linear([['#e8c46a', 0], ['#b03a4a', 0.12], ['#7a1c30', 0.85], ['#4a0e1e', 1]], 0, 0, 1, 0)).ellipse(0, -26, 25, 5.4, '#f4ecd8', { stroke: BRASS, 'stroke-width': 1.6 });
      p.line('M-25 -22L-16 0L-7 -20L2 2L11 -20L19 0L25 -22', '#f0d890', 1).path('M-12 -25C-13 -34 -3 -34 -3 -25ZM3 -25C3 -34 13 -34 12 -25Z', p.linear([['#ffffff', 0], ['#8a96ac', 1]]), { stroke: '#4a5470', 'stroke-width': 0.5 });
    });
    p.spot('coralie', mx, 0.2, mz, 0.84, 1.52);
    // The microphone she did not need in the dark.
    p.sprite(1.3, 0.2, 2.5, () => p.line('M0 0L0 -124', '#aab4c8', 1.8).ellipse(0, 0, 10, 2.4, '#8a94aa').rect(-5, -138, 10, 15, '#dfe6f0', { rx: 5 }).line('M-4 -133L4 -133M-4 -129L4 -129', '#4a5470', 0.8));

    // The working timetable, in a brass stand.
    const [tx, tz] = [2.62, 1.3];
    p.footprint(tx, tz, 0.5, 0.4, 0.6, 8);
    p.lathe(tx, 0, tz, [[0.17, 0], [0.16, 0.02], [0.02, 0.05], [0.016, 0.84]], BRASS, { metal: 0.8 });
    p.sprite(tx, 0.82, tz, () => {
      p.rect(-23, -58, 46, 58, '#8a5a1c').rect(-21, -56, 42, 54, '#f6ecd0').rect(-21, -56, 42, 9, '#1c2a5a').line('M-14 -51.4L14 -51.4', '#f6ecd0', 1.6);
      for (let i = 0; i < 4; i += 1) p.line(`M-17 ${-38 + i * 10}L2 ${-38 + i * 10}M8 ${-38 + i * 10}L17 ${-38 + i * 10}`, '#4a3a4a', 1.5).line(`M-19 ${-33 + i * 10}L19 ${-33 + i * 10}`, '#b8a478', 0.5);
      p.line('M5 -46L5 -3', '#b8a478', 0.6);
    });
    p.spot('timetable', tx, 0.8, tz, 0.52, 0.62);

    // In front: a table with the programme, and velvet seats.
    tub(p, -2, -0.2, '#2c4696');
    const [px, pz] = [-0.62, -0.25];
    p.footprint(px, pz, 0.95, 0.75, 0.65, 13);
    p.lathe(px, 0, pz, [[0.26, 0], [0.24, 0.03], [0.04, 0.07], [0.035, 0.66]], silver, { metal: 0.8 });
    p.lathe(px, 0.66, pz, [[0.46, 0], [0.47, 0.03]], '#4a4a70', { smooth: false, shine: 1 });
    lamp(p, px - 0.2, 0.69, pz + 0.12, { h: 0.42, shade: '#ffd9a0', base: silver, r: 0.13 });
    p.sprite(px + 0.14, 0.69, pz - 0.1, () => {
      p.path('M-2 0L-15 -30L15 -31L17 0Z', '#141c3e').path('M-13 -34L15 -35L18 -1L-10 0Z', p.linear([['#3a5ab8', 0], ['#1c3070', 1]], 0, 0, 1, 1), { stroke: '#dfe8f8', 'stroke-width': 0.8 });
      p.group({ transform: 'translate(2 -22) rotate(-2)' }, () => sunburst(p, 9, { rays: 9, light: '#e8f0ff', dark: '#9ab0dc' })).line('M-7 -17L13 -18M-6 -13L13 -14M-6 -9L14 -10M-5 -5L9 -6', '#dfe8f8', 1.1);
    });
    p.spot('song-programme', px + 0.15, 0.67, pz - 0.1, 0.4, 0.42);

    tub(p, 1.75, 0.1, '#2c4696', { size: 1.12 });
    if (!see.taken('opera-item')) p.sprite(1.75, 0.44, -0.08, () => operaGlasses(p), { size: 0.5 });
    p.spot('opera-item', 1.75, 0.38, -0.08, 0.42, 0.26);
    p.glow(...p.at(0.6, 1.2, 2.6).slice(0, 2), 260, 300, '#c8dcff', 0.3);
    p.vignette('#03040e', 0.94, 0.5, 0.48);
  },
};

// ---- The Sleeping Car: walnut doors, shaded lamps and three open cabins ----

const sleeping = {
  focus: 0.46,
  camera: {
    seed: 53,
    eye: [0, 1.52, -3.9],
    focal: 1060,
    horizon: 345,
    ambient: '#3c3040',
    lights: [
      { at: [-1.85, 1.7, 1.3], colour: '#ffc88c', power: 0.9, reach: 1.1 },
      { at: [0.1, 1.7, 1.3], colour: '#ffcf96', power: 0.9, reach: 1.1 },
      { at: [1.65, 1.7, 1.3], colour: '#ffd28c', power: 0.9, reach: 1.1 },
      { at: [-0.9, 2, 0], colour: '#ffba70', power: 0.8, reach: 1.7 },
      { at: [0.8, 1.9, -1.4], colour: '#ffcc90', power: 0.65, reach: 2 },
    ],
  },
  paint(p, see) {
    const walnut = '#7a4a2a';
    const near = 0.6;
    const deep = 2.2;
    const high = 2.34;
    const head = 2.04;
    const front = wall([-3.6, 0, near], X, BACK);
    const caught = see.solved('impostor');

    p.face([[-3.8, high, -3], [3.8, high, -3], [3.8, high, near], [-3.8, high, near]], '#d8c4a0');
    for (const z of [0.2, -0.7, -1.6]) p.box({ x: 0, y: high - 0.05, z, w: 7.6, h: 0.05, d: 0.08, colour: walnut });

    // Three cabins, each made up for somebody different.
    const cabins = [
      { x: -2.55, w: 1.4, paper: '#4a3a62', bed: '#7a5a9a', moon: null },
      { x: -0.6, w: 1.4, paper: '#3c5650', bed: '#5a7a6a', moon: [0.6, 0.3] },
      { x: 0.95, w: 1.4, paper: '#8a6a34', bed: '#c8923c', moon: null },
    ];
    for (const { x, w, paper: tone, bed, moon } of cabins) {
      const W = walls(x, x + w, deep);
      p.face([[x, high, near], [x + w, high, near], [x + w, high, deep], [x, high, deep]], '#c8b088');
      p.face([[x, 0, near], [x + w, 0, near], [x + w, 0, deep], [x, 0, deep]], mix(tone, '#000', 0.4));
      for (const [side, length] of [[W.back, w], [W.left, deep - near], [W.right, deep - near]]) {
        flat(p, side, 0, 0, length, high, tone);
        flat(p, side, 0, 0, length, 0.95, walnut, { shine: 0.4 });
        flat(p, side, 0, 0.95, length, 0.99, BRASS, { out: 0.02 });
      }
      pane(p, W.back, 0.22, 1.12, w - 0.44, 0.8, { wood: walnut, moon, curtain: bed, wide: 0.24 });
      // The upper berth is folded away and the lower one is made up.
      p.box({ x: x + w / 2, z: deep - 0.24, w: w - 0.04, d: 0.46, h: 0.44, colour: mix(bed, '#000', 0.2), top: bed });
      p.box({ x: x + 0.24, z: deep - 0.24, y: 0.44, w: 0.38, d: 0.36, h: 0.11, colour: '#f4ecdc' });
      flat(p, W.back, 0.1, 2.06, w - 0.1, 2.26, mix(walnut, '#fff', 0.12), { out: 0.12, shine: 0.6 });
    }

    // Livia plays patience. Later, the Professor is dealt in where she can watch him.
    const livia = caught ? -2.28 : -1.98;
    chair(p, livia, 1.5, { seat: '#5a3a6a', back: 0.6 });
    p.sprite(livia, 0, 1.36, () => FIGURES.seatedLady(p, 'livia', { dress: '#2a5a48', trim: '#e2b75c', long: true, sleeves: false, hat: true }));
    const card = (x, z, red, face = true) => p.face([[x - 0.035, 0.655, z + 0.05], [x + 0.035, 0.655, z + 0.05], [x + 0.035, 0.655, z - 0.05], [x - 0.035, 0.655, z - 0.05]], face ? '#fffaf0' : '#a83248', { gain: 1.2, stroke: red ? '#b03040' : '#4a3a4a', 'stroke-width': 0.7 });
    if (caught) {
      chair(p, -1.7, 1.5, { seat: '#5a3a6a', back: 0.6 });
      p.sprite(-1.7, 0, 1.36, () => FIGURES.seatedGentleman(p, 'roth', { coat: '#3c4a3a', trousers: '#2c3428', waistcoat: '#6a5a3a' }));
    }
    p.box({ x: -1.96, z: 1.02, y: 0.6, w: 0.96, d: 0.4, h: 0.05, colour: '#5a3420', top: '#2f6a4a' });
    p.box({ x: -1.96, z: 1.05, w: 0.08, d: 0.08, h: 0.6, colour: '#5a3420' });
    for (let i = 0; i < 6; i += 1) for (let j = 0; j < (caught ? 1 : 2); j += 1) card(-2.29 + i * 0.13, 1.12 - j * 0.09, (i + j) % 2, i !== 4);
    p.spot('livia', livia, 0.62, 1.36, caught ? 0.6 : 0.8, 0.94);

    // The Professor and his handsome watch.
    if (!caught) {
      chair(p, 0.1, 1.5, { seat: '#3a5a4a', back: 0.6 });
      p.sprite(0.1, 0, 1.36, () => {
        FIGURES.seatedGentleman(p, 'roth', { coat: '#3c4a3a', trousers: '#2c3428', waistcoat: '#6a5a3a' });
        p.line('M-5 -78Q-12 -66 -2 -60', BRASS, 0.8).circle(0, -61, 5, BRASS).circle(0, -61, 3.8, '#fffaf0').circle(0, -66.4, 1.2, BRASS);
      });
      p.box({ x: 0.58, z: 1.3, w: 0.28, d: 0.3, h: 0.56, colour: '#5a3420', top: '#7a4a2c' });
      for (const [i, colour] of ['#7a2a2a', '#2a4a6a', '#8a6a2a'].entries()) p.box({ x: 0.58, z: 1.3, y: 0.56 + i * 0.045, w: 0.22 - i * 0.02, d: 0.18, h: 0.04, colour });
      p.spot('roth', 0.1, 0, 1.36, 0.7, 1.42);
    } else {
      chair(p, 0.1, 1.5, { seat: '#3a5a4a', back: 0.6 });
      // All that is left in his cabin: a rented beard.
      p.sprite(0.1, 0.5, 1.4, () => p.path('M-14 -9C-12 -14 -6 -13 0 -10C6 -13 12 -14 14 -9C15 0 9 9 0 12C-9 9 -15 0 -14 -9Z', '#8a8078', { stroke: '#4a423c', 'stroke-width': 0.8 }).path('M-6 -6C-3 -8 3 -8 6 -6C4 -3 -4 -3 -6 -6Z', '#3a5a4a').line('M-10 -4C-9 3 -5 7 -2 10M-5 -1L-3 8M0 -1L0 10M5 -1L3 8M10 -4C9 3 5 7 2 10', '#c8beb4', 0.8).line('M-14 -9C-19 -15 -17 -21 -13 -22M14 -9C19 -15 17 -21 13 -22', '#e8dcc8', 0.9));
      p.spot('roth', -1.7, 0.62, 1.36, 0.5, 0.94);
    }

    // Mr Blackwood has a card in his hand and a sample on the shelf.
    p.box({ x: 2.2, z: 1.55, w: 0.4, d: 0.34, h: 0.7, colour: '#6a4424', top: '#8a5c34' });
    p.sprite(2.2, 0.7, 1.5, () => {
      p.path('M-4 0L-3.4 -7L3.4 -7L4 0Z', '#b0b8c4').path('M-3.4 -7C-10 -12 -10 -25 0 -25C10 -25 10 -12 3.4 -7Z', p.radial([['#ffffff', 0], ['#ffe9a0', 0.6], ['#e8a840', 1]])).line('M-2 -8L-3 -16L0 -13L3 -16L2 -8', '#c87a2a', 0.8);
    });
    p.glow(...p.at(2.2, 0.86, 1.5).slice(0, 2), 80, 80, '#ffe08a', 0.7);
    p.sprite(1.64, 0, 1.2, () => {
      FIGURES.gentleman(p, 'theo', { coat: '#8a6a3e', trousers: '#7a5c34', arms: 'holding', waistcoat: '#c8a860', tails: false, tall: 174 });
      p.path('M-13 -112L1 -115L3 -106L-11 -103Z', '#fffaf0', { stroke: '#8a6a3a', 'stroke-width': 0.4 }).line('M-9 -109.4L-1 -111M-8 -106.6L-3 -107.6', '#4a3a2a', 0.7);
    });
    p.spot('theo', 1.64, 0, 1.2, 0.66, 1.76);

    // The corridor wall in front of them: piers, heads and doors.
    const pier = (x0, x1) => {
      flat(p, front, x0 + 3.6, 0, x1 + 3.6, high, walnut, { shine: 0.5 });
      if (x1 - x0 > 0.3) moulding(p, front, x0 + 3.66, 0.2, x1 + 3.54, 1.98, 0.025, mix(walnut, '#fff', 0.14), 0.01);
    };
    pier(-3.6, -2.55);
    pier(-1.15, -0.6);
    pier(0.8, 0.95);
    pier(2.35, 3.6);
    for (const { x, w } of cabins) {
      flat(p, front, x + 3.6, head, x + w + 3.6, high, walnut, { shine: 0.5 });
      inset(p, front, x + 3.6 + 0.12, head + 0.05, w - 0.24, 0.2, () => p.group({ transform: `translate(${w * 50 - 12} 20)` }, () => sunburst(p, 19, { rays: 11, light: '#e8c890', dark: '#5a3014' })), 0.01);
      for (const at of [x, x + w - 0.035]) flat(p, front, at + 3.6, 0, at + 3.635, head, BRASS, { out: 0.03, shine: 0.7 });
      flat(p, front, x + 3.6, head - 0.03, x + w + 3.6, head, BRASS, { out: 0.03, shine: 0.7 });
    }
    gangway(p, front, 0.28, 0.66, 2, { colour: '#4a3020', sign: 'BAGAGES' });
    p.spotAround('to:van', corners(front, 0.28, 0, 0.94, 2));
    gangway(p, front, 6.24, 0.66, 2, { colour: '#3a2030', sign: 'LE ZÉNITH', side: -1 });
    p.spotAround('to:bar', corners(front, 6.24, 0, 6.9, 2));
    for (const u of [2.72, 4.475]) tulip(p, front, u, 1.72, { size: 0.9 });

    // The carpet that swallows footsteps.
    p.face([[-3.8, 0, near], [3.8, 0, near], [3.8, 0, -3], [-3.8, 0, -3]], '#6a2434');
    for (const z of [near - 0.08, -0.95]) p.face([[-3.8, 0.002, z], [3.8, 0.002, z], [3.8, 0.002, z - 0.05], [-3.8, 0.002, z - 0.05]], GILT);
    for (let i = 0; i < 13; i += 1) {
      const x = -3.6 + i * 0.6;
      p.face([[x, 0.003, 0.3], [x + 0.17, 0.003, -0.2], [x, 0.003, -0.7], [x - 0.17, 0.003, -0.2]], '#c8923c').face([[x, 0.004, 0.18], [x + 0.12, 0.004, -0.2], [x, 0.004, -0.58], [x - 0.12, 0.004, -0.2]], '#3a1422');
    }

    // Inès, with your Meridian held up to the lamp.
    p.sprite(-0.81, 0, 0.22, () => {
      FIGURES.lady(p, 'ines', { dress: '#7a2432', trim: '#e8c46a', sash: '#e8c46a', arms: 'holding', hat: true });
      p.group({ transform: 'translate(-3 -92) scale(.86)' }, () => tallGlass(p, MERIDIAN));
    });
    p.spot('ines', -0.81, 0, 0.22, 0.6, 1.72);

    // At the last, the bird sings here and everybody listens.
    if (see.ready('impostor') || caught) {
      const [x, z] = [0.6, -0.35];
      p.footprint(x, z, 0.7, 0.5, 0.6, 9);
      p.lathe(x, 0, z, [[0.2, 0], [0.18, 0.02], [0.03, 0.05], [0.028, 0.6]], BRASS, { metal: 0.8 });
      p.lathe(x, 0.6, z, [[0.3, 0], [0.31, 0.03]], '#8a5632', { smooth: false, shine: 0.7 });
      p.glow(...p.at(x, 0.86, z).slice(0, 2), 190, 170, '#dff0ff', 0.5);
      p.sprite(x, 0.95, z, () => nightingale(p, { head: 1, wing: 'left', tail: 'low', stone: 'jade' }), { size: 0.4 });
      p.spot('impostor', x, 0.5, z, 0.7, 0.92);
    }
    p.glow(...p.at(-0.88, 1.8, 0.5).slice(0, 2), 300, 240, '#ffbe78', 0.25);
    p.vignette('#0a0508', 0.9, 0.5, 0.48);
  },
};

// ---- The Baggage Van: cold, loud and unvarnished ----

const van = {
  focus: 0.56,
  camera: {
    seed: 64,
    eye: [0.1, 1.55, -3],
    focal: 1040,
    horizon: 420,
    ambient: '#36424e',
    lights: [
      { at: [-0.55, 2, 0.9], colour: '#ffc074', power: 1.7, reach: 1.7 },
      { at: [2.6, 1.7, 1.6], colour: '#9cc4f4', power: 0.9, reach: 1.4 },
    ],
  },
  paint(p, see) {
    const steel = '#6a7478';
    const far = 3.6;
    const { back, left, right } = walls(-2.4, 2.5, far);
    const freed = see.solved('luggage');

    vault(p, { left: -2.4, right: 2.5, near: -2.4, far, spring: 2.3, crown: 2.85, colour: '#7a6a54', rib: '#4a5458', ribs: [2.8, 1.5, 0.2, -1.1] });
    for (const [W, length] of [[back, 4.9], [left, 5.6], [right, 5.6]]) {
      for (let i = 0; i < length / 0.24; i += 1) flat(p, W, i * 0.24, 0, i * 0.24 + 0.235, 2.32, mix('#7e6c52', p.random() < 0.5 ? '#000' : '#fff', p.random(0, 0.12)));
      for (const v of [0.35, 1.25]) flat(p, W, 0, v, length, v + 0.1, steel, { out: 0.03 });
    }
    for (let u = 0.3; u < 5.4; u += 0.6) for (const W of [left, right]) for (const v of [0.4, 1.3]) p.circle(...p.at(...W(u, v, 0.04)).slice(0, 2), 2.6, '#b8c4c8');
    boards(p, -2.4, -2.4, 2.5, far, '#5e5040', { width: 0.26, shine: 0.1 });

    // The door towards the engine is iron, and stays shut until you have a key.
    const signal = see.solved('impostor');
    gangway(p, back, 0.5, 0.88, 1.98, { colour: '#4a5a5e', frame: '#5a686c', sign: 'SIGNAUX', light: signal ? '#ffd28a' : '#6a5a50', open: signal });
    p.spotAround('to:desk', corners(back, 0.5, 0, 1.38, 1.98));
    gangway(p, left, 0.86, 0.95, 1.98, { colour: '#5a3420', frame: '#6a5440', sign: 'WAGONS-LITS' });
    p.spotAround('to:sleeping', corners(left, 0.86, 0.84, 1.81, 1.98));

    // The loading door has slid open a hand's breadth on the snow.
    flat(p, right, 1.2, 0, 3.4, 2.16, steel, { out: 0.02 });
    inset(p, right, 1.3, 0.04, 0.86, 2.06, () => {
      mountains(p, 86, 206, { moon: [0.5, 0.2] });
      for (let i = 0; i < 60; i += 1) p.line(`M${p.random(0, 86).toFixed(1)} ${p.random(0, 206).toFixed(1)}l${p.random(-9, -4).toFixed(1)} 2.4`, '#f4faff', p.random(0.6, 1.5), { opacity: p.random(0.4, 0.9) });
    }, 0.03);
    flat(p, right, 2.16, 0.02, 3.36, 2.12, '#7e8a8e', { out: 0.07 });
    moulding(p, right, 2.26, 0.14, 3.26, 2, 0.05, '#8a969a', 0.09);
    for (const [a, b] of [[2.3, 3.2]]) p.face([right(a, 0.24, 0.1), right(a + 0.1, 0.18, 0.1), right(b, 1.9, 0.1), right(b - 0.1, 1.96, 0.1)], '#8a969a');
    flat(p, right, 1, 2.12, 5, 2.2, '#3a4448', { out: 0.1 });
    p.beam([p.at(...right(1.35, 2)), p.at(...right(2.1, 2)), p.at(0.2, 0, 0.1), p.at(0.6, 0, 1.4)], '#a8ccff', 0.3, 18);

    // Mail sacks, a churn and a bicycle along the far wall.
    p.sprite(-0.7, 0, 3.3, () => {
      p.path('M-34 0C-42 -30 -30 -54 -20 -60L-12 -68L-2 -60C8 -50 14 -24 8 0Z', '#a08c64').path('M-8 -62C8 -50 14 -24 8 0L-10 0C-2 -20 -2 -44 -8 -62Z', '#5a4a34').line('M-22 -59L-2 -59', '#4a2a1a', 2);
      p.path('M-4 0C-10 -22 0 -42 10 -46L18 -54L26 -46C38 -36 40 -16 34 0Z', '#b8a274').path('M22 -48C38 -36 40 -16 34 0L18 0C26 -14 28 -34 22 -48Z', '#6a5840').line('M8 -45L28 -45', '#4a2a1a', 2).path('M8 -24L22 -26L23 -14L9 -13Z', '#3a4a6a', { opacity: 0.7 });
    });
    p.lathe(2.1, 0, 3.2, [[0.17, 0], [0.18, 0.42], [0.1, 0.52], [0.13, 0.6]], '#aab4ba', { metal: 0.5 });
    const wheel = (x, y) => { p.circle(x, y, 27, 'none', { stroke: '#1c2024', 'stroke-width': 2.6 }).circle(x, y, 25, 'none', { stroke: '#aab4ba', 'stroke-width': 0.8 }); for (let i = 0; i < 12; i += 1) p.line(`M${x} ${y}l${(Math.cos(i * 0.524) * 25).toFixed(1)} ${(Math.sin(i * 0.524) * 25).toFixed(1)}`, '#aab4ba', 0.4); };
    p.sprite(1, 1.42, far - 0.1, () => { wheel(-42, 0); wheel(42, 0); p.line('M-42 0L-14 -34L30 -34L42 0M-42 0L2 -2L30 -34M-14 -34L2 -2M-14 -34L-18 -44M30 -34L28 -46L36 -48', '#8a2a32', 3).path('M-28 -46L-10 -46L-14 -42L-24 -42Z', '#2a1a14'); });

    // The ledger, on a clerk's desk.
    const [lx, lz] = [-1.62, 0.2];
    p.footprint(lx, lz, 0.7, 0.55, 0.65, 10);
    for (const [i, k] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) p.box({ x: lx + i * 0.28, z: lz + k * 0.18, w: 0.05, d: 0.05, h: 0.86, colour: '#5a4430' });
    p.box({ x: lx, z: lz, y: 0.76, w: 0.66, d: 0.46, h: 0.12, colour: '#6a5238' });
    p.face([[lx - 0.34, 1.02, lz + 0.24], [lx + 0.34, 1.02, lz + 0.24], [lx + 0.34, 0.88, lz - 0.24], [lx - 0.34, 0.88, lz - 0.24]], '#7a6044');
    const page = (a, b, t) => [lx + a, 1.035 - t * 0.14, lz + 0.22 - t * 0.44 + b];
    p.face([page(-0.29, 0, 0.05), page(0.29, 0, 0.05), page(0.29, 0, 0.92), page(-0.29, 0, 0.92)], '#3a5a4a');
    for (const side of [-1, 1]) p.face([page(0, 0, 0.09), page(side * 0.26, 0, 0.09), page(side * 0.26, 0, 0.88), page(0, 0, 0.88)], '#f2e8cc', { gain: 1.15 });
    // The left-hand page, which had the names, is a torn stub.
    p.face([page(-0.26, 0, 0.09), page(-0.03, 0, 0.09), page(-0.06, 0, 0.4), page(-0.02, 0, 0.6), page(-0.05, 0, 0.88), page(-0.26, 0, 0.88)], '#4a6a58');
    for (let i = 0; i < 6; i += 1) for (const [a, b] of [[0.03, 0.12], [0.15, 0.17], [0.19, 0.24]]) p.face([page(a, 0, 0.18 + i * 0.11), page(b, 0, 0.18 + i * 0.11), page(b, 0, 0.205 + i * 0.11), page(a, 0, 0.205 + i * 0.11)], '#4a3a4a');
    p.spotAround('van-ledger', [page(-0.29, 0, 0.05), page(0.29, 0, 0.05), page(-0.29, 0, 0.92), page(0.29, 0, 0.92)], 6);

    // The net, and what is in it.
    const rope = '#c8ae7a';
    const [n0, n1, nz] = [-0.35, 1.95, 1.55];
    const netting = (top, bottom, faint) => {
      const at = (u, v) => p.at(n0 + (n1 - n0) * u, top - (top - bottom) * v - Math.sin(u * Math.PI) * 0.16 * v, nz - 0.4).slice(0, 2).map((part) => part.toFixed(1)).join(' ');
      let d = '';
      for (let i = 0; i <= 14; i += 1) d += `M${at(i / 14, 0)}L${at(Math.min(1, i / 14 + 0.36), 1)}M${at(i / 14, 0)}L${at(Math.max(0, i / 14 - 0.36), 1)}`;
      for (const u of [0, 1]) d += `M${at(u, 0)}L${at(u, 1)}`;
      p.line(d, '#4a3a22', 3.4, { opacity: faint }).line(d, rope, 1.8, { opacity: faint });
      p.line(`M${at(0, 1)}Q${at(0.5, 1.12)} ${at(1, 1)}`, rope, 4);
    };
    const standing = (id, x, y, z, options = {}, size = 1) => p.sprite(x, y, z, () => piece(p, id, options), { size });
    if (!freed) {
      p.footprint(0.8, nz, 2.3, 0.9, 0.6, 18);
      for (const x of [n0, n1]) for (const z of [nz - 0.4, nz + 0.4]) { const [a, b] = [p.at(x, 0.95, z), p.at(x < 1 ? x - 0.05 : x + 0.05, 2.62, z)]; p.line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, '#4a3a22', 5).line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, rope, 2.6); }
      p.face([[n0, 0.5, nz + 0.4], [n1, 0.5, nz + 0.4], [n1, 0.42, nz - 0.4], [n0, 0.42, nz - 0.4]], '#4a4030');
      standing('trunk', 0.42, 0.42, nz + 0.05, {}, 1.2);
      standing('violin', 0.42, 0.98, nz + 0.05, {}, 1.12);
      standing('hatbox', 1.12, 0.42, nz, {}, 1.12);
      standing('crocodile', 1.62, 0.42, nz + 0.05, {}, 1.05);
      standing('carpet', 1.28, 0.8, nz + 0.12, {}, 1.12);
      netting(0.98, 0.42, 0.8);
      p.spotAround('luggage-net', [[n0 - 0.05, 0.3, nz - 0.3], [n1 + 0.05, 1.34, nz - 0.1]]);
    } else {
      p.sprite(0.9, 0, 1.3, () => p.path('M-150 2C-130 -12 -80 -6 -40 -10C20 -16 90 -4 140 -8C160 -2 120 12 60 10C0 16 -120 14 -150 2Z', '#8a744a').line('M-140 0L-100 8L-60 -6L-20 9L20 -8L60 8L100 -6L138 4M-120 -7L-80 8L-40 -8L0 10L40 -9L80 9L120 -6', '#d8c08c', 1.2));
      for (const [x, w] of [[0.3, 1.1], [1.55, 1]]) p.footprint(x, 1.5, w, 0.4, 0.6, 9);
      standing('hatbox', -0.42, 0, 1.75, { tagged: true }, 1.12);
      standing('trunk', 0.35, 0, 1.55, { open: true, tagged: true }, 1.25);
      standing('crocodile', 1.2, 0, 1.5, { tagged: true }, 1.05);
      standing('carpet', 1.88, 0, 1.7, { tagged: true }, 1.12);
      standing('violin', 1.4, 0, 1.05, { tagged: true }, 1.05);
      p.spotAround('luggage-net', [[0.9, 0, 1.3], [2.15, 0.62, 1.7]]);
      if (see.shown('printer-letter')) {
        p.sprite(0.52, 0.5, 1.5, () => p.path('M-13 0L-9 -20L13 -22L15 -1Z', '#fbf4e0', { stroke: '#a8946a', 'stroke-width': 0.4 }).line('M-5 -16L9 -17M-6 -12L10 -13M-6 -8L10 -9M-7 -4L4 -5', '#4a3a5a', 0.9));
        p.spot('printer-letter', 0.53, 0.44, 1.5, 0.44, 0.34);
      }
    }

    // Blank tags, string and a pencil, waiting on a crate.
    const [gx, gz] = [-0.35, 0.05];
    p.footprint(gx, gz, 0.72, 0.5, 0.65, 9);
    p.box({ x: gx, z: gz, w: 0.66, d: 0.44, h: 0.42, colour: '#8a6c44', top: '#a4845a' });
    for (let i = 0; i < 4; i += 1) flat(p, wall([gx - 0.33, 0, gz - 0.22], X, BACK), 0, 0.02 + i * 0.1, 0.66, 0.025 + i * 0.1, '#4a3820', { out: 0.004 });
    p.sprite(gx, 0.43, gz, () => {
      const tag = 'M-9 -3L-6 -6L10 -6L10 3L-6 3L-9 0Z';
      for (const [x, y, turn] of [[-14, -2, -14], [-3, 1, 6], [8, -3, -4], [-8, -6, 20], [4, -7, 12]]) p.group({ transform: `translate(${x} ${y}) rotate(${turn}) scale(1 .62)` }, () => p.path(tag, '#f6e8c0', { stroke: '#a8884a', 'stroke-width': 0.5 }).circle(-6, -1.4, 1, '#8a6a34'));
      p.circle(22, -3, 5.4, '#c8ae7a').circle(22, -3, 3.6, 'none', { stroke: '#8a744a', 'stroke-width': 0.8 }).circle(22, -3, 1.8, 'none', { stroke: '#8a744a', 'stroke-width': 0.8 }).line('M-22 5L-4 7', '#d8483a', 1.6).line('M-4 7L-1 7.3', '#2a1a14', 1.4);
    });
    p.spot('luggage', gx, 0.36, gz, 0.68, 0.28);

    // One lantern, swinging.
    const [hx, hy, hs] = p.at(-0.55, 2.02, 0.9);
    p.line(`M${hx + 8} ${hy - hs * 0.62}L${hx} ${hy - hs * 0.3}`, '#2a2a30', 3).glow(hx, hy, 330, 300, '#ffb85a', 0.55);
    p.sprite(-0.55, 1.9, 0.9, () => p.path('M-9 -4L-7 -26L7 -26L9 -4Z', p.radial([['#fffbe0', 0], ['#ffd070', 0.5], ['#c87a28', 1]], 0.5, 0.6, 0.7)).path('M-11 -4L11 -4L9 1L-9 1ZM-8 -26L8 -26L4 -33L-4 -33Z', '#3a3e44').line('M-9 -4L-7 -26M9 -4L7 -26M0 -4L0 -26', '#3a3e44', 1.2).line('M-4 -33C-6 -42 6 -42 4 -33', '#3a3e44', 1.4), { turned: 4 });
    p.alive('flame', -0.55, 1.98, 0.9, 0.05);
    p.vignette('#04070b', 0.94, 0.5, 0.48);
  },
};

// ---- The Dining Car: white linen, swans, champagne and a knocking cupboard ----

const swan = (p) =>
  p.path('M-12 0C-16 -8 -10 -12 -4 -11C-10 -16 -14 -22 -8 -26C-3 -28 1 -24 -1 -20C-3 -17 0 -14 4 -13L12 -22L13 -4L8 0Z', '#fffdf6', { stroke: '#b8b0c4', 'stroke-width': 0.5 }).path('M4 -13L12 -22L13 -4L8 0L0 0C4 -4 5 -9 4 -13Z', '#c8c0d4').path('M-9 -25L-14 -23L-8 -22.6Z', '#e8b04a').line('M6 -4L10 -16M9 -3L12 -14', '#9a92ac', 0.6);

const dining = {
  focus: 0.47,
  camera: {
    seed: 75,
    eye: [0, 1.66, -3.3],
    focal: 1060,
    horizon: 372,
    ambient: '#5a4e50',
    lights: [
      { at: [0, 2.3, 1.2], colour: '#ffe2b4', power: 1.15, reach: 2.2 },
      { at: [-1.7, 1.2, 0.6], colour: '#ffb47a', power: 0.75, reach: 1.2 },
      { at: [1.7, 1.2, 0.6], colour: '#ffb47a', power: 0.75, reach: 1.2 },
      { at: [0.7, 1.6, 2.5], colour: '#ffe6b0', power: 0.6, reach: 1 },
      { at: [0, 1.7, -2.4], colour: '#ffe6cc', power: 1.5, reach: 2.2 },
    ],
  },
  paint(p, see) {
    const ivory = '#d8c8a6';
    const wood = '#8a5434';
    const rose = '#b8605a';
    const far = 3.2;
    const { back, left, right } = walls(-2.9, 2.9, far);
    const out = see.solved('menu');
    const found = see.solved('lantern');

    vault(p, { left: -2.9, right: 2.9, near: -2.5, far, spring: 2.4, crown: 2.95, colour: '#e4d6b8', ribs: [2.2, 1, -0.2, -1.4] });
    for (const [W, length] of [[back, 5.8], [left, 5.8], [right, 5.8]]) {
      flat(p, W, 0, 0, length, 2.42, ivory);
      flat(p, W, 0, 0, length, 0.82, wood, { shine: 0.6 });
      for (const v of [0.82, 2.36]) flat(p, W, 0, v, length, v + 0.05, BRASS, { out: 0.03, shine: 0.6 });
    }
    boards(p, -2.9, -2.5, 2.9, far, '#6a4630', { shine: 0.4 });
    p.shadow([[-0.95, 0, far], [0.95, 0, far], [0.95, 0, -2.4], [-0.95, 0, -2.4]], 0.3, 8);
    p.face([[-0.9, 0.004, far], [0.9, 0.004, far], [0.9, 0.004, -2.4], [-0.9, 0.004, -2.4]], GILT).face([[-0.84, 0.005, far], [0.84, 0.005, far], [0.84, 0.005, -2.4], [-0.84, 0.005, -2.4]], '#9a4a48');
    for (let z = 2.8; z > -1.6; z -= 0.7) p.face([[0, 0.006, z + 0.24], [0.26, 0.006, z], [0, 0.006, z - 0.24], [-0.26, 0.006, z]], '#d8a868');

    for (const W of [left, right]) {
      for (const u of [0.75, 2.6, 4.45]) pane(p, W, u, 1.02, 1.12, 1.1, { wood, moon: W === right && u < 1 ? [0.5, 0.25] : null, curtain: '#d88a72', blind: '#e8c9a0' });
      for (const u of [0.42, 2.24, 4.1]) tulip(p, W, u, 1.7, { glass: '#ffc8b0', size: 0.95 });
    }

    // The galley door, with the chef's slip on a nail beside it.
    galleyDoor(p, back, 0.1, 0.92, 2.02);
    p.shadow([back(1.18, 1.32), back(1.5, 1.32), back(1.5, 1.8), back(1.18, 1.8)], 0.4, 4);
    p.sprite(...back(1.33, 1.8, 0.03), () => {
      p.path('M-14 0L14 1L15 44L-13 45Z', '#fffaf0', { stroke: '#c8b48a', 'stroke-width': 0.5 }).line('M-9 10L9 10M-9 16L10 16M-9 22L7 22M-9 28L10 28M-9 34L3 34', '#3a3a6a', 1.6).circle(0, 4, 1.8, '#5a5e68');
    });
    p.spotAround('galley-slip', corners(back, 1.15, 1.3, 1.51, 1.84));

    // The linen cupboard.
    const [c0, cw, ch] = [1.72, 0.84, 2.1];
    p.shadow([back(c0 - 0.1, 0), back(c0 + cw + 0.1, 0), back(c0 + cw + 0.1, ch + 0.1), back(c0 - 0.1, ch + 0.1)], 0.4, 8);
    flat(p, back, c0 - 0.07, 0, c0 + cw + 0.07, ch + 0.08, mix(wood, '#fff', 0.14), { out: 0.02 });
    const leaf = (W) => {
      flat(p, W, 0, 0, cw, ch, '#a4683e', { out: 0.03, shine: 0.6 });
      moulding(p, W, 0.07, 1.22, cw - 0.07, ch - 0.08, 0.03, '#b87a4c', 0.045);
      moulding(p, W, 0.07, 0.1, cw - 0.07, 0.86, 0.03, '#b87a4c', 0.045);
      inset(p, W, 0.12, 1.62, cw - 0.24, 0.36, () => p.group({ transform: `translate(${cw * 50 - 12} 36)` }, () => sunburst(p, 27, { rays: 13, light: '#f0d8a0', dark: '#7a4a24' })), 0.04);
      flat(p, W, 0.14, 1.3, cw - 0.14, 1.54, '#fbf4e0', { out: 0.05, gain: 1.1 });
      for (let i = 0; i < 4; i += 1) flat(p, W, 0.18, 1.49 - i * 0.045, cw - (i === 3 ? 0.4 : 0.18 + p.random(0, 0.06)), 1.5 - i * 0.045, '#4a3a4a', { out: 0.055 });
      // Five letter-wheels.
      flat(p, W, 0.08, 0.92, cw - 0.08, 1.15, BRASS, { out: 0.06, shine: 0.8 });
      for (let i = 0; i < 5; i += 1) {
        flat(p, W, 0.12 + i * 0.123, 0.95, 0.225 + i * 0.123, 1.12, '#f6ead0', { out: 0.065 });
        const [x, y, s] = p.at(...W(0.172 + i * 0.123, 0.995, 0.07));
        p.text(x, y, (out ? 'LINEN' : 'AAAAA')[i], '#2a1a24', s * 0.11, { 'font-weight': 700 });
      }
    };
    const shelf = (v) => flat(p, back, c0, v, c0 + cw, v + 0.03, '#c89a68', { out: 0.02 });
    if (out) {
      flat(p, back, c0, 0, c0 + cw, ch, '#2a1810', { out: 0.025 });
      for (const v of [0.5, 0.95, 1.4, 1.75]) { shelf(v); for (let i = 0; i < 5; i += 1) flat(p, back, c0 + 0.06, v + 0.035 + i * 0.045, c0 + cw - 0.08 - p.random(0, 0.05), v + 0.075 + i * 0.045, i % 2 ? '#fffaf0' : '#d8d0dc', { out: 0.03 }); }
      const swung = wall([c0 - 2.9 + cw, 0, far - 0.02], [0.75, 0, -0.66], [-0.66, 0, -0.75]);
      leaf(swung);
      p.spotAround('cupboard-plate', corners(swung, 0.02, 1.24, cw, ch, 0.05));
      p.spotAround('menu', corners(swung, 0.02, 0.86, cw, 1.2, 0.05));
    } else {
      leaf(wall([c0 - 2.9, 0, far], X, BACK));
      p.spotAround('cupboard-plate', corners(back, c0, 1.25, c0 + cw, ch));
      p.spotAround('menu', corners(back, c0, 0.84, c0 + cw, 1.2));
    }

    // The champagne cabinet. The hollow behind it is shown only once it is found.
    const b0 = found ? 3.55 : 3.15;
    const [bw, bh] = [1.12, 2.3];
    if (found) {
      flat(p, back, 3.08, 0.86, 3.6, 1.66, BRASS, { out: 0.02, shine: 0.6 });
      flat(p, back, 3.12, 0.9, 3.6, 1.62, '#1c1018', { out: 0.03, flat: true });
      flat(p, back, 3.12, 0.9, 3.6, 0.98, '#8a2444', { out: 0.06 });
      p.glow(...p.at(...back(3.34, 1.2)).slice(0, 2), 60, 70, '#8ab4ff', 0.6);
    }
    p.box({ x: b0 - 2.9 + bw / 2, z: far - 0.2, w: bw, d: 0.4, h: bh, colour: '#5a3020', shine: 0.7 });
    const cabinet = wall([b0 - 2.9, 0, far - 0.4], X, BACK);
    inset(p, cabinet, 0.09, 0.62, bw - 0.18, bh - 0.78, () => {
      const [w, h] = [(bw - 0.18) * 100, (bh - 0.78) * 100];
      p.rect(0, 0, w, h, p.linear([['#fff4d0', 0], ['#e8b868', 0.6], ['#8a5a30', 1]]));
      for (let row = 0; row < 3; row += 1) {
        const y = (h / 3) * (row + 1) - 3;
        for (let i = 0; i < 6; i += 1) p.group({ transform: `translate(${9 + i * 15.2} ${y})` }, () => p.path('M-5 0L-5 -20C-5 -28 -1.8 -29 -1.8 -38L1.8 -38C1.8 -29 5 -28 5 -20L5 0Z', p.linear([['#5a8a4a', 0], ['#1c3a24', 0.6], ['#0c1c12', 1]], 0, 0, 1, 0)).path('M-2.2 -38L-2.4 -29L2.4 -29L2.2 -38L1.6 -41L-1.6 -41Z', '#f0cc7a').rect(-4.6, -16, 9.2, 8, '#fbf2dc'));
        p.rect(0, y, w, 3, '#7a4a28');
      }
      p.path(`M${w * 0.1} 0L${w * 0.34} 0L${w * 0.16} ${h}L0 ${h}L0 ${h * 0.4}Z`, '#fff', { opacity: 0.16 }).line(`M${w / 2} 0L${w / 2} ${h}`, '#5a3020', 3);
    });
    moulding(p, cabinet, 0.05, 0.58, bw - 0.05, bh - 0.12, 0.04, BRASS, 0.03);
    moulding(p, cabinet, 0.08, 0.08, bw - 0.08, 0.5, 0.03, '#7a4630', 0.02);
    p.box({ x: b0 - 2.9 + bw / 2, z: far - 0.21, y: bh, w: bw + 0.08, d: 0.46, h: 0.06, colour: BRASS, shine: 0.6 });

    gangway(p, back, 4.86, 0.84, 2.04, { colour: '#2c3a6a', frame: mix(wood, '#fff', 0.14), sign: 'SALON', side: -1 });
    p.spotAround('to:salon', corners(back, 4.86, 0.4, 5.7, 2.04));

    if (see.shown('moreau')) {
      // Out he comes, with half the linen.
      p.sprite(-0.98, 0, 2.55, () => {
        FIGURES.gentleman(p, 'moreau', { coat: '#1a2748', trousers: '#141c34', arms: 'folded', buttons: '#e8c46a', tails: false, hat: true });
        p.path('M-26 -148C-16 -154 -8 -148 -8 -142L-12 -104L-27 -100L-30 -128Z', '#fffaf0', { stroke: '#c8c0d0', 'stroke-width': 0.5 }).path('M-14 -146L-8 -142L-12 -104L-19 -102Z', '#c8c0d4');
      });
      p.spot('moreau', -0.98, 0.55, 2.55, 0.62, 1.32);
      p.sprite(-1.45, 0, 2.3, () => p.path('M-22 2C-26 -6 -12 -14 2 -12C16 -14 28 -6 24 2Z', '#f4ecf0').path('M2 -12C16 -14 28 -6 24 2L4 2Z', '#b8b0c4').line('M-14 -2C-6 -8 4 -8 14 -4', '#a8a0b4', 0.8));
    }
    if (see.shown('handbook')) {
      p.box({ x: -0.62, z: 1.72, w: 0.32, d: 0.24, h: 0.05, colour: '#1f3a6a', top: '#2c5290', yaw: 16 });
      p.sprite(-0.62, 0.055, 1.7, () => p.group({ transform: 'scale(1 .5) rotate(-14)' }, () => p.rect(-9, -8, 18, 14, 'none', { stroke: '#e8c46a', 'stroke-width': 1 }).line('M-5 -3L5 -3M-4 1L4 1', '#e8c46a', 1.2)));
      p.spot('handbook', -0.62, -0.08, 1.7, 0.5, 0.26);
    }

    // Four tables, dressed for dinner.
    const lay = (x, z, dress) => {
      const side = Math.sign(x);
      chair(p, x, z + 0.62, { seat: rose, wood: '#6a3e26', back: 0.56 });
      table(p, { x, z, w: 1.1, d: 0.72, h: 0.74, cloth: '#f4ecdc', drop: 0.36 });
      lamp(p, x + side * 0.38, 0.74, z + 0.16, { h: 0.4, shade: '#f0a088', r: 0.12, halo: 0.5 });
      dress?.();
    };
    const plate = (x, z) => {
      const [sx, sy, s] = p.at(x, 0.745, z);
      const tilt = (1.66 - 0.745) / (z + 3.3);
      p.ellipse(sx, sy, s * 0.13, s * 0.13 * tilt, '#fffdf6', { stroke: BRASS, 'stroke-width': 1.3 }).ellipse(sx, sy, s * 0.085, s * 0.085 * tilt, '#e8e0d8');
      p.sprite(x, 0.75, z, () => swan(p));
    };
    for (const x of [-2.05, 2.05]) lay(x, 1.85, () => { plate(x - 0.22, 1.72); plate(x + 0.2, 1.72); });
    lay(-1.95, 0.3, () => {
      if (found) {
        p.glow(...p.at(-1.72, 1.02, 0.2).slice(0, 2), 190, 180, '#e4f0ff', 0.45);
        const sung = see.solved('nightingale');
        p.sprite(-1.72, 1.09, 0.2, () => nightingale(p, sung ? { head: 1, wing: 'left', tail: 'low', stone: 'jade' } : {}), { size: 0.55 });
        p.spot('nightingale', -1.72, 0.72, 0.2, 0.74, 0.96);
      } else { plate(-2.15, 0.16); plate(-1.72, 0.16); }
    });
    lay(1.95, 0.3, () => {
      plate(2.24, 0.16);
      p.sprite(1.68, 0.745, 0.12, () => {
        p.path('M-2 0L-15 -36L14 -36L18 0Z', '#8a6a3a').path('M-14 -41L15 -42L18 -1L-11 0Z', '#fffaf0', { stroke: BRASS, 'stroke-width': 1 }).line('M-6 -35L8 -35.6', '#7a2a3a', 1.6);
        for (let i = 0; i < 5; i += 1) { p.line(`M-8 ${-28 + i * 5.4}L4 ${-28.4 + i * 5.4}`, '#4a3a4a', 1); for (let k = 0; k < [3, 2, 1, 3, 4][i]; k += 1) p.circle(7 + k * 2.2, -28.6 + i * 5.4, 0.9, '#d8a02a'); }
      });
      p.spot('dinner-menu', 1.7, 0.72, 0.12, 0.44, 0.48);
    });

    // The plan spread on a trolley, and the conductor's lantern beside it.
    if (see.ready('lantern') || found) {
      const [x, z] = [0.42, -0.35];
      p.footprint(x, z, 0.95, 0.6, 0.65, 12);
      for (const [i, k] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) p.box({ x: x + i * 0.42, z: z + k * 0.22, w: 0.03, d: 0.03, h: 0.66, colour: BRASS, shine: 0.7 });
      p.box({ x, z, y: 0.2, w: 0.88, d: 0.48, h: 0.03, colour: wood });
      p.box({ x, z, y: 0.66, w: 0.94, d: 0.54, h: 0.03, colour: wood, top: '#a86a44', shine: 0.5 });
      p.on([[x - 0.4, 0.695, z + 0.2], [x + 0.24, 0.695, z + 0.2], [x + 0.24, 0.695, z - 0.22], [x - 0.4, 0.695, z - 0.22]], 128, 80, () => {
        carriagePlan(p, 128, 80, { read: found });
        if (found) p.line('M107 35L117 45M117 35L107 45', '#3a0a14', 3);
      });
      p.sprite(x + 0.34, 0.695, z + 0.04, () => signalLamp(p, { glass: found ? '#5a9aff' : null }), { size: 0.62 });
      if (found) p.glow(...p.at(x + 0.1, 0.75, z).slice(0, 2), 200, 110, '#5a9aff', 0.6);
      p.spot('lantern', x, 0.62, z, 0.96, 0.42);
    }
    p.vignette('#0c0608', 0.86, 0.5, 0.5);
  },
};

// The galley's swing door: painted, with a porthole and a brass kick-plate.
function galleyDoor(p, W, u, w, h) {
  flat(p, W, u - 0.08, 0, u + w + 0.08, h + 0.1, '#a4683e', { out: 0.01 });
  flat(p, W, u, 0, u + w, h, '#5a7a72', { out: 0.02, shine: 0.4 });
  flat(p, W, u, 0, u + w, 0.3, BRASS, { out: 0.025, shine: 0.7 });
  const [x, y, s] = p.at(...W(u + w / 2, h * 0.72, 0.03));
  p.circle(x, y, s * 0.2, BRASS).circle(x, y, s * 0.165, p.radial([['#fff4c8', 0], ['#ffcf7a', 0.6], ['#b0702a', 1]])).path(`M${x - s * 0.06} ${y + s * 0.16}C${x - s * 0.09} ${y} ${x - s * 0.02} ${y - s * 0.02} ${x + s * 0.02} ${y - s * 0.02}C${x + s * 0.1} ${y} ${x + s * 0.1} ${y + s * 0.1} ${x + s * 0.09} ${y + s * 0.15}Z`, '#8a5a34', { opacity: 0.55 });
  flat(p, W, u + w - 0.16, 0.9, u + w - 0.06, 1.2, BRASS, { out: 0.03 });
}

// ---- The Signal Desk: seven levers and the line ahead ----

const LEVERS = ['north', 'mill', 'lock', 'home', 'distant', 'siding', 'gate'];
const PULLED = ['north', 'lock', 'home', 'distant'];

const desk = {
  focus: 0.5,
  camera: {
    seed: 86,
    eye: [0, 1.58, -2.35],
    focal: 960,
    horizon: 385,
    ambient: '#36383e',
    lights: [
      { at: [1.15, 1.5, 0.5], colour: '#ffc670', power: 1.3, reach: 1.3 },
      { at: [-0.9, 1.9, -0.5], colour: '#ffb060', power: 0.8, reach: 1.5 },
      { at: [0, 1.9, 1.9], colour: '#8fb0dc', power: 0.6, reach: 1.4 },
    ],
  },
  paint(p, see) {
    const iron = '#3c4a48';
    const green = '#2f5448';
    const far = 2.2;
    const { back, left, right } = walls(-1.85, 1.85, far);
    const set = see.solved('levers');

    vault(p, { left: -1.85, right: 1.85, near: -2, far, spring: 2.08, crown: 2.32, colour: '#3a4644', rib: '#6a7a78', ribs: [1.4, 0.5, -0.4] });
    for (const [W, length] of [[back, 3.7], [left, 4.2], [right, 4.2]]) {
      flat(p, W, 0, 0, length, 2.1, green, { shine: 0.3 });
      for (const v of [0.98, 2.03]) flat(p, W, 0, v, length, v + 0.05, iron, { out: 0.03 });
      for (let u = 0.12; u < length; u += 0.22) for (const v of [1.005, 2.055]) { const [x, y, s] = p.at(...W(u, v, 0.04)); p.circle(x, y, s * 0.011, '#aab8b4'); }
    }
    boards(p, -1.85, -2, 1.85, far, '#4a3c30', { width: 0.2, shine: 0.1 });

    // The line ahead, over the back of the engine.
    const [w0, w1, v0, v1] = [0.42, 3.28, 1.24, 1.94];
    moulding(p, back, w0 - 0.09, v0 - 0.09, w1 + 0.09, v1 + 0.09, 0.09, '#8a6a34', 0.05);
    inset(p, back, w0, v0, w1 - w0, v1 - v0, () => {
      const [w, h] = [(w1 - w0) * 100, (v1 - v0) * 100];
      mountains(p, w, h, { moon: [0.76, 0.24] });
      p.path(`M-10 ${h}L-10 ${h * 0.84}C${w * 0.2} ${h * 0.74} ${w * 0.4} ${h * 0.72} ${w / 2} ${h * 0.7}C${w * 0.7} ${h * 0.72} ${w * 0.84} ${h * 0.78} ${w + 10} ${h * 0.82}L${w + 10} ${h}Z`, '#8ea8cc');
      // Two ways at the junction, and a lamp for each.
      const rail = (d, wide) => p.line(d, '#3a2c34', wide + 2).line(d, '#dfe8f4', wide * 0.4);
      rail(`M${w * 0.46} ${h}C${w * 0.47} ${h * 0.88} ${w * 0.44} ${h * 0.78} ${w * 0.3} ${h * 0.73}`, 2.4);
      rail(`M${w * 0.54} ${h}C${w * 0.53} ${h * 0.88} ${w * 0.56} ${h * 0.78} ${w * 0.7} ${h * 0.735}`, 2.4);
      for (const [x, tall] of [[0.26, 0.46], [0.36, 0.4], [0.66, 0.4], [0.76, 0.46]]) {
        const lampTone = set && x < 0.5 ? '#6af09a' : '#ff5a44';
        p.line(`M${w * x} ${h * 0.78}L${w * x} ${h * (0.78 - tall * 0.6)}`, '#1c1a24', 1.6).circle(w * x, h * (0.78 - tall * 0.6), 2, lampTone).glow(w * x, h * (0.78 - tall * 0.6), 12, 12, lampTone, 0.9);
      }
      // The engine: boiler, dome, funnel and steam.
      p.path(`M${w * 0.4} ${h * 1.05}C${w * 0.4} ${h * 0.78} ${w * 0.6} ${h * 0.78} ${w * 0.6} ${h * 1.05}Z`, p.linear([['#5a6474', 0], ['#22262e', 0.5], ['#0c0e14', 1]], 0, 0, 1, 0)).path(`M${w * 0.478} ${h * 0.86}L${w * 0.474} ${h * 0.7}L${w * 0.526} ${h * 0.7}L${w * 0.522} ${h * 0.86}Z`, '#14161c').line(`M${w * 0.47} ${h * 0.7}L${w * 0.53} ${h * 0.7}`, BRASS, 1.8);
      for (const [x, y, r, o] of [[0.51, 0.6, 9, 0.7], [0.545, 0.48, 13, 0.55], [0.6, 0.36, 18, 0.45], [0.68, 0.24, 24, 0.32], [0.8, 0.12, 30, 0.22]]) p.ellipse(w * x, h * y, r * 1.3, r, '#c8d8ec', { opacity: o, filter: p.blur(4) });
      p.path(`M${w * 0.06} 0L${w * 0.16} 0L${w * 0.08} ${h}L0 ${h}Z`, '#fff', { opacity: 0.08 });
    }, 0);
    for (const t of [0.33, 0.67]) flat(p, back, w0 + (w1 - w0) * t - 0.025, v0, w0 + (w1 - w0) * t + 0.025, v1, '#8a6a34', { out: 0.05, shine: 0.6 });
    p.alive('steam', 0.35, 1.72, far, 0.6);

    gangway(p, left, 0.62, 0.86, 1.84, { colour: '#4a5a5e', frame: '#5a686c', sign: 'BAGAGES' });
    p.spotAround('to:van', corners(left, 0.62, 0.8, 1.48, 1.84));

    // The wireless: valves, dials and a coil.
    const wx = 1.52;
    p.box({ x: wx, z: 1.35, y: 1.02, w: 0.6, d: 0.9, h: 0.04, colour: '#6a4a30' });
    p.box({ x: wx + 0.03, z: 1.4, y: 1.06, w: 0.5, d: 0.6, h: 0.5, colour: '#7a4a2c', shine: 0.5 });
    const set2 = wall([wx - 0.22, 1.06, 1.1], X, BACK);
    for (const [u, r] of [[0.13, 0.085], [0.36, 0.085]]) {
      const [x, y, s] = p.at(...set2(u, 0.33, 0.01));
      p.circle(x, y, s * r, BRASS).circle(x, y, s * r * 0.8, '#fff0c0').line(`M${x} ${y + s * 0.03}L${x + (u < 0.2 ? -1 : 1) * s * 0.035} ${y - s * 0.045}`, '#3a1410', 2);
    }
    for (let i = 0; i < 3; i += 1) { const [x, y, s] = p.at(...set2(0.09 + i * 0.16, 0.12, 0.01)); p.circle(x, y, s * 0.04, '#1c1818').line(`M${x} ${y}L${x + s * 0.02} ${y - s * 0.03}`, '#e8d8a8', 1.6); }
    for (const [x, z] of [[1.4, 1.3], [1.56, 1.3], [1.7, 1.3]]) p.sprite(x, 1.56, z, () => p.path('M-4 0L-4 -4L4 -4L4 0Z', '#2a2422').path('M-4.4 -4C-6 -12 -5 -18 0 -19C5 -18 6 -12 4.4 -4Z', 'rgba(255,220,160,.35)', { stroke: '#ffe0b0', 'stroke-width': 0.6 }).line('M-1.4 -5L-1.4 -12L1.4 -12L1.4 -5', '#ffa040', 1.2)).glow(...p.at(x, 1.67, z).slice(0, 2), 34, 40, '#ff9a40', 0.7);
    p.alive('glow', 1.56, 1.66, 1.3, 0.3);
    // Pipes and gauges on the engine side.
    for (const [u, r] of [[0.16, 0.12]]) {
      const [x, y, s] = p.at(...left(u + 0.2, 1.62, 0.06));
      p.ellipse(x, y, s * r * 0.6, s * r, BRASS).ellipse(x, y, s * r * 0.48, s * r * 0.82, '#fff6dc').line(`M${x} ${y}L${x + 5} ${y - 14}`, '#a8242a', 2);
    }

    // The lever frame.
    const fz = 0.66;
    p.box({ x: 0, z: fz, w: 2.36, d: 0.5, h: 0.96, colour: '#2c3634', top: '#46524e' });
    LEVERS.forEach((id, i) => {
      const x = -0.99 + i * 0.33;
      const pulled = set && PULLED.includes(id);
      p.face([[x - 0.03, 0.963, fz + 0.2], [x + 0.03, 0.963, fz + 0.2], [x + 0.03, 0.963, fz - 0.22], [x - 0.03, 0.963, fz - 0.22]], '#0c100f', { flat: true });
      const foot = [x, 0.93, fz];
      const tip = pulled ? [x, 1.3, fz - 0.44] : [x, 1.52, fz + 0.18];
      const [a, b] = [p.at(...foot), p.at(...tip)];
      const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const [c, e] = [at(0.62), at(0.7)];
      p.line(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, '#14181a', 15).line(`M${a[0] - 1.5} ${a[1]}L${b[0] - 1.5} ${b[1]}`, '#c4ced2', 9).line(`M${a[0] - 4} ${a[1]}L${b[0] - 4} ${b[1]}`, '#ffffff', 2.4);
      const [g0, g1] = [at(0.66), at(1.02)];
      p.line(`M${g0[0]} ${g0[1]}L${g1[0]} ${g1[1]}`, '#3a1c12', 23).line(`M${g0[0] - 2} ${g0[1]}L${g1[0] - 2} ${g1[1]}`, '#8a4a2a', 17).line(`M${g0[0] - 6} ${g0[1]}L${g1[0] - 6} ${g1[1]}`, '#d89a68', 3.4);
      p.line(`M${c[0] - 12} ${c[1]}L${e[0] + 12} ${c[1]}`, BRASS, 6);
      const plate = wall([-1.18, 0, fz - 0.25], X, BACK);
      flat(p, plate, 0.05 + i * 0.33, 0.75, 0.33 + i * 0.33, 0.86, BRASS, { out: 0.01, shine: 0.7 });
      const [tx, ty, s] = p.at(...plate(0.19 + i * 0.33, 0.785, 0.012));
      p.text(tx, ty, id.toUpperCase(), '#2a1a10', s * 0.056, { 'font-weight': 700 });
      const [lx, ly, ls] = p.at(...plate(0.19 + i * 0.33, 0.91, 0.02));
      p.circle(lx, ly, ls * 0.022, pulled ? '#7af0a0' : '#5a3a34', { stroke: BRASS, 'stroke-width': 1.6 });
      if (pulled) p.glow(lx, ly, 40, 40, '#6af09a', 0.7);
    });
    p.spotAround('levers', [[-1.18, 0.75, fz - 0.25], [1.18, 0.75, fz - 0.25], [0, 1.6, fz + 0.18]]);

    // The desk itself, with the two orders and the two books.
    const [dz, dy] = [-0.18, 0.8];
    p.shadow([[-1.4, 0.56, 0.3], [1.4, 0.56, 0.3], [1.4, 0.56, 0.1], [-1.4, 0.56, 0.1]], 0.5, 10);
    p.box({ x: 0, z: dz, y: dy - 0.07, w: 2.7, d: 0.66, h: 0.07, colour: '#6a4428', top: '#855a36', shine: 0.5 });
    p.box({ x: 0, z: dz + 0.02, y: 0.1, w: 2.6, d: 0.58, h: dy - 0.17, colour: '#4a2f1c' });
    for (const [x, yaw] of [[-1.05, 6], [-0.74, -7]]) {
      paper(p, x, dy + 0.004, dz + 0.04, 0.27, 0.36, { yaw, colour: '#f0dca4', lines: 5 });
      p.sprite(x, dy + 0.006, dz + 0.2, () => p.rect(-9, -2, 18, 3.4, '#7a5a34'));
    }
    p.spotAround('orders', [[-1.2, dy, dz + 0.24], [-0.6, dy, dz + 0.24], [-1.2, dy, dz - 0.16], [-0.6, dy, dz - 0.16]], 4);
    const book = (x, tone, ring) => {
      p.shadow([[x - 0.27, dy, dz + 0.24], [x + 0.3, dy, dz + 0.24], [x + 0.3, dy, dz - 0.2], [x - 0.27, dy, dz - 0.2]], 0.5, 5);
      p.box({ x, z: dz + 0.03, y: dy, w: 0.54, d: 0.38, h: 0.03, colour: tone });
      for (const side of [-1, 1]) {
        p.face([[x, dy + 0.038, dz + 0.2], [x + side * 0.25, dy + 0.034, dz + 0.2], [x + side * 0.25, dy + 0.034, dz - 0.14], [x, dy + 0.038, dz - 0.14]], '#f4ead0', { gain: 1.1 });
        for (let i = 0; i < 6; i += 1) p.face([[x + side * 0.03, dy + 0.04, dz + 0.16 - i * 0.05], [x + side * (0.18 + p.random(0, 0.04)), dy + 0.04, dz + 0.16 - i * 0.05], [x + side * 0.2, dy + 0.04, dz + 0.152 - i * 0.05], [x + side * 0.03, dy + 0.04, dz + 0.152 - i * 0.05]], '#4a3a4a');
      }
      if (ring) { const [sx, sy, s] = p.at(x + 0.13, dy + 0.042, dz + 0.06); p.ellipse(sx, sy, s * 0.07, s * 0.026, 'none', { stroke: '#9a6a34', 'stroke-width': 3.4, opacity: 0.75 }); }
    };
    book(-0.12, '#2c4a6a', false);
    // Its chain runs off the edge of the desk.
    const chain = [[0.16, dy + 0.01, dz + 0.1], [0.24, dy + 0.01, dz - 0.05], [0.2, dy + 0.01, dz - 0.3], [0.22, dy - 0.16, dz - 0.34]].map((point) => p.at(...point).slice(0, 2).map(Math.round).join(' ')).join('L');
    p.line(`M${chain}`, '#4a4e54', 6).line(`M${chain}`, '#d4dce2', 3, { 'stroke-dasharray': '5 6' });
    p.spotAround('points-book', [[-0.39, dy + 0.03, dz + 0.22], [-0.39, dy, dz - 0.16], [0.15, dy, dz - 0.16]], 5);
    book(0.6, '#7a2f2a', true);
    p.spotAround('signals-book', [[0.33, dy + 0.03, dz + 0.22], [0.33, dy, dz - 0.16], [0.87, dy, dz - 0.16]], 5);
    // A green-shaded lamp, a telegraph key, and somebody's coffee.
    lamp(p, 1.14, dy, dz + 0.12, { h: 0.5, shade: '#3f9a62', r: 0.15, halo: 0.7 });
    p.sprite(1.18, dy, dz - 0.18, () => p.rect(-13, -3, 26, 4, '#5a3420').line('M-9 -5L8 -7', BRASS, 2).circle(9, -8, 3, '#1c1416').rect(-3, -8, 3, 5, BRASS));
    p.lathe(-0.5, dy, dz - 0.2, [[0.035, 0], [0.04, 0.07]], '#e8e4dc', { open: true, inside: '#3a2010', smooth: false });
    p.vignette('#05070a', 0.94, 0.5, 0.52);
  },
};

export default { bar, salon, sleeping, van, dining, desk };
