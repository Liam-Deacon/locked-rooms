// The survey ship Perdita. One picture for each place.
//
// `see` says what the player may know, as in manor.js. The lanterns, the stars'
// colours and every correct setting stay out of the pictures until they are won.
import { mix } from './kit.js';
import { fern, pot } from './props.js';
import {
  AMBER, COPPER, GROW, LULLABY, SLEEPERS, STEEL, deck, disc, frost, hatch, ice, lantern, letter, nameOf, pipe, plate, rib, rounded, run, section, shell, sky, sleeper, trace, world,
} from './ship-parts.js';

const SPINE = '#ffd49a';

// A page pinned or taped up, with a suggestion of writing.
function page(p, W, u, v, w, h, { colour = '#ece2c8', ink = '#5a5668', lines = 5, out = 0.05, title = null } = {}) {
  p.face(rounded(W, u + 0.012, v - 0.016, u + w + 0.012, v + h - 0.01, 0.01, out * 0.4), '#0a0810', { flat: true, opacity: 0.5 });
  p.face(rounded(W, u, v, u + w, v + h, 0.012, out), colour, { gain: 1.1 });
  if (title) p.face(rounded(W, u + w * 0.12, v + h * 0.84, u + w * 0.7, v + h * 0.9, 0.004, out + 0.004), title);
  for (let i = 0; i < lines; i += 1) {
    const at = v + h * (0.74 - (i * 0.62) / lines);
    p.face(rounded(W, u + w * 0.12, at, u + w * p.random(0.62, 0.9), at + h * 0.022, 0.002, out + 0.004), ink, { opacity: 0.75 });
  }
}

// ---- Cryo Bay: five sleepers, blue light and frost ----

function pod(p, x, z, { id = null, named = false, open = false, cold = 1 }) {
  p.footprint(x, z, 1.1, 0.7, 0.7, 10);
  p.sprite(x, 0, z, () => {
    const body = p.linear([['#e8eef0', 0], ['#a9b8c2', 0.3], ['#76889a', 0.62], ['#2e3e54', 1]], 0, 0, 1, 0);
    p.path('M-30 -214L-26 -262L-14 -262L-14 -218ZM30 -214L26 -262L14 -262L14 -218Z', '#5a6a7a').path('M-26 -262L-22 -262L-24 -218L-28 -216Z', '#c8d8e0');
    p.path('M-52 0L-52 -186C-52 -240 52 -240 52 -186L52 0Z', body, { stroke: '#1a2638', 'stroke-width': 1.4 });
    p.path('M-50 -186C-50 -236 50 -236 50 -186', 'none', { stroke: '#f6ffff', 'stroke-width': 1.6, opacity: 0.8 });
    p.path('M-43 -40L-43 -184C-43 -228 43 -228 43 -184L43 -40C43 -34 38 -32 34 -32L-34 -32C-38 -32 -43 -34 -43 -40Z', '#1a2434');
    const glass = 'M-38 -42L-38 -182C-38 -220 38 -220 38 -182L38 -42C38 -38 36 -37 32 -37L-32 -37C-36 -37 -38 -38 -38 -42Z';
    if (open) {
      p.path(glass, p.linear([['#6a7c8c', 0], ['#33465a', 0.6], ['#1c2838', 1]]));
      // Buttoned padding, loose straps and a blanket kicked to the bottom.
      p.clip(glass, () => {
        for (let row = 0; row < 7; row += 1) for (let i = 0; i < 3; i += 1) p.path(`M${-36 + i * 24} ${-196 + row * 24}h24v24h-24Z`, p.radial([['#c8d6de', 0], ['#7c92a2', 0.6], ['#3e5264', 1]], 0.4, 0.34, 0.75));
        for (let row = 0; row < 8; row += 1) for (let i = 0; i < 4; i += 1) p.circle(-36 + i * 24, -196 + row * 24, 1.6, '#28384a');
        p.path('M-38 -56C-22 -70 -6 -54 10 -64C22 -72 32 -62 38 -66L38 -30L-38 -30Z', '#c07a4a').path('M-38 -46C-20 -58 -2 -44 14 -52C24 -58 32 -52 38 -54', 'none', { stroke: '#f0c890', 'stroke-width': 3 });
      });
      p.line('M-30 -150C-22 -130 -28 -112 -18 -100M28 -152C24 -128 30 -116 22 -96', '#d8a04a', 4).rect(-22, -102, 7, 9, '#dfe8ec', { rx: 1.5 }).rect(18, -98, 7, 9, '#dfe8ec', { rx: 1.5 });
      // The lid, swung out to one side.
      p.path('M40 -204C74 -214 96 -200 96 -170L96 -48C96 -38 82 -34 40 -36Z', 'rgba(170,215,235,.22)', { stroke: '#a8bcc8', 'stroke-width': 4 }).path('M58 -196L78 -192L62 -44L48 -44Z', '#fff', { opacity: 0.12 });
      return;
    }
    p.clip(glass, () => {
      p.rect(-40, -224, 80, 190, p.radial([['#e8fbff', 0], ['#86cdea', 0.36], ['#2f7cae', 0.75], ['#143a62', 1]], 0.46, 0.36, 0.72));
      p.group({ transform: 'translate(0 -156) scale(.33)', opacity: named ? 1 : 0.72, filter: named ? undefined : p.blur(6) }, () => sleeper(p, named ? id : null));
      p.path('M-38 -96C-20 -84 20 -88 38 -98L38 -36L-38 -36Z', '#d6ecf4', { opacity: 0.9 }).path('M-38 -78C-14 -70 16 -76 38 -84M-38 -58C-14 -52 16 -56 38 -64', 'none', { stroke: '#86b4c8', 'stroke-width': 1.4 });
      p.rect(-40, -224, 80, 190, p.linear([['#f4feff', 0, 0.5 * cold], ['#f4feff', 0.25, 0.08 * cold], ['#f4feff', 0.7, 0.05], ['#f4feff', 1, 0.75 * cold]]));
      if (cold > 0.5) frost(p, [-40, -36], [40, -36], 9, -90, { size: 34, opacity: 0.75, width: 0.6 });
      frost(p, [-38, -196], [38, -196], 7, 90, { size: 24, opacity: 0.7 * cold, width: 0.5 });
      p.path('M-30 -206L-14 -214L-30 -40L-38 -40L-38 -120Z', '#fff', { opacity: 0.2 });
    });
    p.path(glass, 'none', { stroke: '#cfeeff', 'stroke-width': 1.2, opacity: 0.8 });
    // The lamp above, the worn name-plate and the drawer beneath.
    p.rect(-16, -226, 32, 5, named ? '#ffe6a8' : '#8fdcff', { rx: 2.5 });
    p.rect(-24, -31, 48, 9, named ? '#fbf2dc' : '#8a98a4', { rx: 1.5, stroke: '#2a3646', 'stroke-width': 0.6 });
    if (named) p.text(0, -23.8, nameOf(id), '#2a2c3c', 7.2, { 'font-family': 'Futura, Avenir, sans-serif', 'font-weight': 700, 'letter-spacing': 1 });
    else p.line('M-15 -26L-9 -27M-3 -26L4 -26.4M9 -27L13 -26', '#5c6a78', 1, { opacity: 0.6 });
    p.rect(-36, -19, 72, 15, '#5c6c7e', { rx: 2, stroke: '#1a2638', 'stroke-width': 0.8 }).rect(-9, -13, 18, 3, '#d8e4ea', { rx: 1.5 });
  });
  const [gx, gy, s] = p.at(x, 1.45, z);
  if (!open) p.glow(gx, gy, s * 0.95, s * 1.25, named ? '#ffe2b0' : '#7fd0ff', 0.36);
}

const cryo = {
  focus: 0.42,
  camera: {
    seed: 31,
    eye: [0, 1.6, -3.6],
    focal: 1040,
    horizon: 450,
    ambient: '#33465e',
    lights: [
      { at: [0, 2.2, 2.4], colour: '#8ccdf4', power: 1.25, reach: 2.4 },
      { at: [-1.9, 1.7, -0.1], colour: '#ffb566', power: 1.15, reach: 1.3 },
      { at: [2.2, 1.5, -0.2], colour: '#ffae58', power: 0.85, reach: 1.2 },
      { at: [0, 2.6, -2.4], colour: '#a9c0dc', power: 0.6, reach: 2.8 },
    ],
  },
  paint(p, see) {
    const warm = see.solved('coldstart');
    const named = see.solved('pods');
    const skin = '#8d9cab';
    const profile = section(4.4, 3.1, 0.9);
    const back = run([-4.4, 4.2], [4.4, 4.2]);
    const left = run([-4.4, -1], [-4.4, 4.2]);
    p.face(profile.map(([x, y]) => [x, y, 4.2]), skin);
    shell(p, profile, -3, 4.2, skin, { step: 1.3 });
    for (let i = 0; i < 6; i += 1) plate(p, back, 0.15 + i * 1.43, 0.95, 1.48 + i * 1.43, 2.6, skin, { r: 0.12 });
    deck(p, -4.4, -3, 4.4, 4.2, '#56657a', { size: 1.1, shine: 0.6 });

    // Service pipes. The last one comes through from the garden pump.
    pipe(p, [[-4.2, 2.78, 4], [3.55, 2.78, 4]], 0.05, '#7f909e');
    pipe(p, [[-4.2, 2.62, 4], [3.55, 2.62, 4]], 0.035, COPPER);
    pipe(p, [[3.62, 3, 4], [3.62, 0, 4]], 0.07, '#5a8a6a');
    for (const z of [3.6, 2, 0.4]) rib(p, profile, z, '#a9b6c0', { thick: 0.15 });
    for (const z of [2.45, 0.85]) {
      p.face([[-2.4, 3.05, z + 0.62], [2.4, 3.05, z + 0.62], [2.4, 3.05, z], [-2.4, 3.05, z]], '#5a6a7a').face([[-2.3, 3.04, z + 0.52], [2.3, 3.04, z + 0.52], [2.3, 3.04, z + 0.1], [-2.3, 3.04, z + 0.1]], warm ? '#ffe9c4' : '#a9dcf6', { flat: true });
      p.glow(...p.at(0, 3, z + 0.3).slice(0, 2), 760, 90, warm ? '#ffe0b0' : '#a9dcf6', 0.4);
    }

    // The door, its motor, and what Dov wrote on the tag.
    hatch(p, left, 3.3, 1.2, 2.12, { colour: '#a8563a', open: warm, beyond: SPINE });
    p.spotAround('to:spine', [left(3.25, 1.05), left(4.55, 2.2)]);
    pipe(p, [[-4.3, 2.3, 3.7], [-4.1, 2.3, 4.05], [-3.9, 2.2, 4.05], [-3.9, 1.95, 4.05]], 0.03, '#3a4250');
    plate(p, back, 0.22, 1.45, 0.86, 2.02, '#6f7f8e', { out: 0.16, r: 0.05 });
    for (let i = 0; i < 4; i += 1) p.face(rounded(back, 0.28, 1.86 - i * 0.055, 0.56, 1.885 - i * 0.055, 0.01, 0.165), '#28323f');
    p.face(disc(back, 0.71, 1.76, 0.07, 0.17), warm ? '#8fe0a0' : '#e8683c', { flat: true });
    p.line(trace(p, [back(0.52, 1.47, 0.17), back(0.48, 1.3, 0.18), back(0.53, 1.24, 0.18)]), '#d8c8a0', 1.6);
    p.face([back(0.36, 1.25, 0.18), back(0.54, 1.29, 0.18), back(0.74, 1.22, 0.18), back(0.72, 0.84, 0.18), back(0.34, 0.86, 0.18)], '#ecdcb0', { gain: 1.35 });
    for (let i = 0; i < 4; i += 1) p.line(trace(p, [back(0.4, 1.15 - i * 0.075, 0.185), back(0.52, 1.17 - i * 0.075, 0.185), back(0.56 + p.random(0, 0.1), 1.15 - i * 0.075, 0.185)]), '#e0702a', 2.6);
    p.spotAround('door-tag', [back(0.18, 0.8, 0.16), back(0.9, 2.05, 0.16)]);

    // Across the aisle, where the relief watch slept.
    pod(p, 4.0, 3.7, { open: true });
    SLEEPERS.forEach((id, i) => pod(p, -2.7 + i * 1.35, 3.45, { id, named, cold: warm ? 0.45 : 1 }));
    pod(p, 3.95, 2.1, { open: true });

    // Juno's drawer springs open beneath the middle pod.
    if (see.shown('juno-drawer')) {
      p.box({ x: 0, z: 3.0, y: 0.03, w: 0.74, d: 0.56, h: 0.17, colour: '#7e90a0', top: '#1c2432' });
      p.sprite(0, 0.2, 3.02, () => {
        p.line('M-24 2C-30 -12 -14 -16 -12 -4C-10 6 -2 4 -4 -6', '#2a2c38', 2.4).circle(-4, -7, 3, '#cfd8e0').path('M-1 2L4 -11L16 -8L12 4Z', '#c8483a').line('M4 -6L12 -4', '#ffe9c0', 1.2);
        if (!see.taken('juno-drawer')) p.path('M14 3L18 -13L33 -11L30 4Z', p.linear([['#fff3b0', 0], ['#e8b13c', 0.5], ['#9a6a1c', 1]], 0, 0, 1, 1)).line('M22 -12L20 3M27 -11.6L25 3.6M17 -5L31 -4', '#fff8d0', 0.8, { opacity: 0.8 });
      });
      const [jx, jy] = p.at(0.24, 0.3, 3);
      if (!see.taken('juno-drawer')) p.glow(jx, jy, 60, 44, '#ffd668', 0.6);
      p.spot('juno-drawer', 0, 0, 2.95, 0.92, 0.5);
    }

    // The power desk: five dials, a reserve cell and a bolted placard.
    p.footprint(-1.75, 0.55, 2.5, 1, 0.75, 14);
    const front = run([-2.95, 0.2], [-0.6, 0.2]);
    p.face([[-0.6, 0, 0.2], [-0.6, 0, 1], [-0.6, 1.12, 1], [-0.6, 0.78, 0.2]], '#6e7c8a', { normal: [1, 0, 0] });
    p.face([[-2.95, 0, 0.2], [-0.6, 0, 0.2], [-0.6, 0.78, 0.2], [-2.95, 0.78, 0.2]], '#8494a2');
    p.face([[-2.95, 0.78, 0.2], [-0.6, 0.78, 0.2], [-0.6, 1.12, 1], [-2.95, 1.12, 1]], '#a3b0ba', { shine: 0.4 });
    const slope = (u, t, up = 0) => [-2.95 + u, 0.78 + t * 0.34 + up, 0.2 + t * 0.8 - up * 0.4];
    const dial = (u, t, r) => Array.from({ length: 24 }, (_, i) => slope(u + Math.cos((i * Math.PI) / 12) * r, t + Math.sin((i * Math.PI) / 12) * r * 1.12, 0.01));
    [6, 3, 2, 3, 0].forEach((units, i) => {
      const u = 0.32 + i * 0.36;
      p.face(dial(u, 0.52, 0.155), '#28303e').face(dial(u, 0.52, 0.135), '#f0e4c4', { gain: 1.2 });
      const angle = (turned) => [slope(u + Math.sin(turned) * 0.11, 0.52 + Math.cos(turned) * 0.12, 0.014), slope(u, 0.52, 0.014)];
      for (let tick = 0; tick < 9; tick += 1) { const a = -2 + tick * 0.5; p.line(trace(p, [slope(u + Math.sin(a) * 0.1, 0.52 + Math.cos(a) * 0.112, 0.012), slope(u + Math.sin(a) * 0.12, 0.52 + Math.cos(a) * 0.134, 0.012)]), '#5a4a3a', 1.2); }
      // Every needle rests at nothing until the ship has really started.
      p.line(trace(p, angle(-2 + (warm ? units : 0) * 0.5)), '#c2402a', 3).circle(...p.at(...slope(u, 0.52, 0.016)).slice(0, 2), 4, '#3a2a24');
      p.face(rounded((a, b) => slope(a, b, 0.012), u - 0.1, 0.09, u + 0.1, 0.19, 0.02), warm && units ? '#ffd890' : '#3a4454', { flat: warm });
    });
    p.face(rounded((a, b) => slope(a, b, 0.006), 1.99, 0.12, 2.24, 0.92, 0.05), '#28303e');
    pipe(p, [slope(2.115, warm ? 0.7 : 0.3, 0.02), slope(2.115, warm ? 0.86 : 0.34, 0.24)], 0.022, STEEL);
    p.ball(...slope(2.115, warm ? 0.88 : 0.35, 0.26), 0.05, '#d8452c', { shine: 0.9 });
    p.spotAround('coldstart', [slope(0.05, 0), slope(2.3, 0), slope(2.3, 1, 0.14), slope(0.05, 1)]);

    plate(p, front, 0.14, 0.16, 0.92, 0.66, '#ffbe3a', { r: 0.03, out: 0.03, gain: 1.6 });
    p.face(rounded(front, 0.2, 0.54, 0.86, 0.61, 0.01, 0.034), '#1e1c24');
    for (let i = 0; i < 4; i += 1) p.face(rounded(front, 0.22, 0.45 - i * 0.075, 0.8 - (i % 2) * 0.16, 0.475 - i * 0.075, 0.005, 0.034), '#3a3018');
    for (const [u, v] of [[0.17, 0.19], [0.89, 0.19], [0.17, 0.63], [0.89, 0.63]]) p.circle(...p.at(...front(u, v, 0.036)).slice(0, 2), 3.4, '#7a6a30');
    p.spotAround('placard', [front(0.1, 0.12), front(0.96, 0.7)]);
    plate(p, front, 1.1, 0.14, 2.2, 0.62, '#2a3442', { r: 0.12, out: 0.02 });
    for (let i = 0; i < 14; i += 1) p.face(rounded(front, 1.19 + i * 0.067, 0.23, 1.235 + i * 0.067, 0.53, 0.012, 0.03), p.linear([['#ffe9b0', 0], [AMBER, 0.5], ['#a8541c', 1]]));
    p.glow(...p.at(...front(1.65, 0.38, 0.04)).slice(0, 2), 170, 90, '#ffb050', 0.55);

    // The beacon breaker, with its lever tied down.
    const box = run([0.72, 0.78], [1.32, 0.78]);
    p.footprint(1.02, 1, 0.7, 0.5, 0.7, 9);
    p.box({ x: 1.02, z: 1, w: 0.6, d: 0.44, h: 1.12, colour: '#8a4632' });
    for (let i = 0; i < 6; i += 1) p.face([box(0.03 + i * 0.09, 1.08, 0.01), box(0.075 + i * 0.09, 1.08, 0.01), box(0.045 + i * 0.09, 1, 0.01), box(i * 0.09, 1, 0.01)], '#efc648');
    p.face(rounded(box, 0.08, 0.38, 0.52, 0.94, 0.04, 0.012), '#2a2028');
    p.face(rounded(box, 0.27, 0.5, 0.33, 0.86, 0.02, 0.016), '#0e0a10');
    pipe(p, [box(0.3, 0.68, 0.02), box(0.3, 0.55, 0.14)], 0.022, STEEL);
    p.ball(...box(0.3, 0.54, 0.16), 0.046, '#e8dcc0');
    p.line(trace(p, [box(0.14, 0.44, 0.02), box(0.3, 0.57, 0.17), box(0.46, 0.44, 0.02)]), '#f2e6c4', 2.6).line(trace(p, [box(0.26, 0.6, 0.16), box(0.34, 0.6, 0.16)]), '#f2e6c4', 3.4).line(trace(p, [box(0.3, 0.6, 0.17), box(0.38, 0.66, 0.17), box(0.4, 0.59, 0.17), box(0.3, 0.6, 0.17), box(0.22, 0.66, 0.17), box(0.2, 0.59, 0.17), box(0.3, 0.6, 0.17)]), '#f2e6c4', 1.8);
    page(p, box, 0.18, 0.12, 0.26, 0.24, { lines: 4, out: 0.05 });
    p.line(trace(p, [box(0.3, 0.55, 0.17), box(0.31, 0.36, 0.06)]), '#f2e6c4', 1.6);
    p.spotAround('beacon-note', [box(0, 0.08), box(0.6, 1.12)]);

    // WREN's core, amber and very small in all this cold.
    const [cx, cz] = [2.3, 0.6];
    p.footprint(cx, cz, 1, 0.9, 0.75, 13);
    p.lathe(cx, 0, cz, [[0.42, 0], [0.42, 0.1], [0.36, 0.14], [0.36, 0.62], [0.3, 0.68]], '#74838f', { smooth: false, shine: 0.6 });
    const [tx, ty, ts] = p.at(cx, 1.5, cz);
    const foot = p.at(cx, 0.68, cz)[1];
    p.rect(tx - ts * 0.24, ty, ts * 0.48, foot - ty, p.linear([['#3a2418', 0], ['#c8742c', 0.24], ['#ffdf9c', 0.46], ['#c86a28', 0.72], ['#2c1a18', 1]], 0, 0, 1, 0));
    for (let i = 0; i < 9; i += 1) { const y = ty + 14 + i * ((foot - ty - 20) / 9); p.line(`M${tx - ts * 0.15} ${y}Q${tx} ${y + 12} ${tx + ts * 0.15} ${y}`, '#fff4d0', 2, { opacity: 0.75 }); }
    p.path(`M${tx - ts * 0.19} ${ty}L${tx - ts * 0.12} ${ty}L${tx - ts * 0.12} ${foot}L${tx - ts * 0.19} ${foot}Z`, '#fff', { opacity: 0.35 });
    p.lathe(cx, 1.5, cz, [[0.27, 0], [0.3, 0.05], [0.26, 0.16], [0.1, 0.22]], '#8d9aa6', { shine: 0.6 });
    for (const [x, r, colour] of [[-0.13, 0.025, COPPER], [0.13, 0.025, '#5a8a9a'], [0, 0.055, '#5a6674']]) pipe(p, [[cx + x, 1.68, cz], [cx + x, 3.2, cz]], r, colour);
    p.glow(tx, (ty + foot) / 2, 190, 210, AMBER, warm ? 0.75 : 0.5);
    p.alive('glow', cx, 1.1, cz, 0.7);
    p.sprite(cx, 0.24, cz - 0.38, () => p.rect(-24, -28, 48, 27, p.linear([['#f2f6f8', 0], ['#9aa6b2', 1]], 0, 0, 1, 1), { rx: 2, stroke: '#3a4452', 'stroke-width': 0.8 }).line('M-17 -21L4 -21M-17 -15L17 -15M-17 -10L14 -10M-17 -5L9 -5', '#3a4452', 1.4));
    p.spotAround('core-label', [[cx - 0.4, 0.02, cz - 0.1], [cx + 0.4, 1.68, cz - 0.1]]);

    // A handrail along the desk, with icicles, feathers of frost and low mist.
    for (const u of [0.1, 1.17, 2.25]) pipe(p, [front(u, 0.72, 0), front(u, 0.72, 0.09)], 0.02, STEEL);
    pipe(p, [front(0.02, 0.72, 0.09), front(2.33, 0.72, 0.09)], 0.026, warm ? '#c8d2d8' : '#e6f4fa');
    if (!warm) {
      let ices = '';
      for (let i = 0; i < 60; i += 1) { const [x, y] = p.at(...front(p.random(0.04, 2.31), 0.7, 0.09)); ices += `M${(x - 2.8).toFixed(1)} ${y.toFixed(1)}L${(x + 2.8).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y + p.random(6, 30)).toFixed(1)}Z`; }
      p.path(ices, '#eefaff', { opacity: 0.85 });
      const lip = (u) => p.at(...slope(u, 0)).slice(0, 2);
      frost(p, lip(0.02), lip(2.33), 30, -90, { size: 34, opacity: 0.7 });
      frost(p, p.at(0.72, 0, 0.78).slice(0, 2), p.at(1.32, 0, 0.78).slice(0, 2), 8, -90, { size: 60, opacity: 0.55 });
      frost(p, [1268, 868], [1470, 868], 10, -90, { size: 74, opacity: 0.55 });
      // Ice creeping in from the corners of the view.
      for (const [x, way] of [[0, 1], [1600, -1]]) {
        frost(p, [x, -4], [x + way * 430, -4], 15, 90 - way * 24, { size: 170, opacity: 0.5 });
        frost(p, [x, 0], [x, 290], 11, 90 - way * 72, { size: 170, opacity: 0.5 });
        p.ellipse(x, 0, 330, 210, p.radial([['#e8f8ff', 0, 0.5], ['#e8f8ff', 1, 0]]));
      }
      for (const [x, y, rx, ry, o] of [[430, 690, 420, 40, 0.3], [980, 712, 420, 40, 0.42], [900, 830, 640, 60, 0.26]]) p.ellipse(x, y, rx, ry, '#dcf2ff', { opacity: o, filter: p.blur(22) });
    } else {
      p.glow(800, 330, 900, 460, '#ffcf96', 0.42);
      p.glow(100, 480, 320, 360, SPINE, 0.6);
      p.glow(700, 760, 700, 160, '#ffcf96', 0.22);
    }
    p.vignette('#040914', 0.92, 0.5, 0.48);
  },
};

// ---- The Spine: a long corridor that holds the doors for you ----

const spine = {
  focus: 0.5,
  camera: {
    seed: 12,
    eye: [0, 1.6, -3],
    focal: 1000,
    horizon: 440,
    ambient: '#4a4250',
    lights: [
      { at: [0, 2.3, 2.6], colour: '#ffdcaa', power: 1.1, reach: 1.7 },
      { at: [0, 2.2, 6.4], colour: '#ffd6a0', power: 1, reach: 1.8 },
      { at: [0, 2.1, 11], colour: '#ffd29a', power: 1, reach: 2 },
      { at: [-2.7, 2.5, 0.2], colour: '#ffc88c', power: 1.25, reach: 1.7 },
      { at: [2.7, 2.5, 0.2], colour: '#ffc88c', power: 1.25, reach: 1.7 },
    ],
  },
  paint(p, see) {
    const named = see.solved('pods');
    const mended = see.solved('splice');
    const skin = '#c2b08e';
    const far = 17;
    const last = section(1.35, 2.35, 0.45);
    const first = section(2.75, 2.9, 0.7);

    // Far to near: the bridge door, then each length of the hull.
    p.rect(0, 0, 1600, 900, '#5c4e44');
    p.face(last.map(([x, y]) => [x, y, far]), skin);
    const end = run([-1.35, far], [1.35, far]);
    hatch(p, end, 0.5, 1.7, 1.95, { colour: '#8a4a34', open: mended, beyond: '#9fdcf0' });
    p.spotAround('to:bridge', [end(0.3, 0), end(2.4, 2.2)]);
    shell(p, last, 9.4, far, skin, { step: 1.9 });
    deck(p, -1.35, 9.4, 1.35, far, '#6a5c56', { size: 1.35, tread: 0.42 });
    for (const z of [15.6, 13.6, 11.6, 9.6]) { rib(p, last, z, '#dccdac', { thick: 0.12, deep: 0.3 }); p.face([[-0.5, 2.18, z + 0.6], [0.5, 2.18, z + 0.6], [0.5, 2.18, z + 1.2], [-0.5, 2.18, z + 1.2]], '#fff4d4', { flat: true }); }

    const step = (z, from, to, high0, high1) => { // Where the hull widens.
      for (const side of [-1, 1]) p.face([[side * from, 0, z], [side * to, 0, z], [side * to, high1 - 0.6, z], [side * from, high0 - 0.45, z]], skin);
      p.face([[-to, high1 - 0.6, z], [to, high1 - 0.6, z], [to - 0.6, high1, z], [-to + 0.6, high1, z]], mix(skin, '#000', 0.2));
    };
    step(9.4, 1.35, 2, 2.35, 2.6);
    const middle = section(2, 2.6, 0.6);
    shell(p, middle, 5.2, 9.4, skin, { step: 1.1 });
    deck(p, -2, 5.2, 2, 9.4, '#6f605a', { size: 1, tread: 0.5 });
    const farLeft = run([-2, 7.4], [-1.35, 9.4]);
    const farRight = run([1.35, 9.4], [2, 7.4]);
    for (const W of [farLeft, farRight]) p.face([W(0, 0), W(W.wide, 0), W(W.wide, 2.3), W(0, 2.3)], mix(skin, '#fff', 0.06));
    hatch(p, farLeft, 0.42, 1.26, 1.95, { colour: '#4f7894', open: true, beyond: '#8fd0f0' });
    p.spotAround('to:cryo', [farLeft(0.3, 0.05), farLeft(1.8, 2.1)]);
    hatch(p, farRight, 0.42, 1.26, 1.95, { colour: '#6a4a78', open: mended, beyond: '#c8b0f0' });
    p.spotAround('to:listening', [farRight(0.3, 0.05), farRight(1.8, 2.1)]);
    rib(p, middle, 7.2, '#dccdac', { thick: 0.14 });
    rib(p, middle, 5.3, '#e2d4b4', { thick: 0.14 });
    p.face([[-0.8, 2.44, 6.8], [0.8, 2.44, 6.8], [0.8, 2.44, 6], [-0.8, 2.44, 6]], '#fff4d4', { flat: true });

    step(5.2, 2, 2.75, 2.6, 2.9);
    shell(p, first, 1.5, 5.2, skin, { step: 1.2 });
    deck(p, -2.75, 1.5, 2.75, 5.2, '#74645c', { size: 0.92, tread: 0.55 });
    const nearLeft = run([-2.75, 3.3], [-2, 5.2]);
    const nearRight = run([2, 5.2], [2.75, 3.3]);
    for (const W of [nearLeft, nearRight]) p.face([W(0, 0), W(W.wide, 0), W(W.wide, 2.5), W(0, 2.5)], mix(skin, '#fff', 0.06));
    hatch(p, nearLeft, 0.46, 1.2, 2.05, { colour: '#4f7a52', open: named, beyond: '#b8e08a' });
    p.spotAround('to:garden', [nearLeft(0.3, 0.05), nearLeft(1.85, 2.2)]);
    hatch(p, nearRight, 0.36, 1.2, 2.05, { colour: '#b8622e', open: named, beyond: '#ffb868' });
    p.spotAround('to:workshop', [nearRight(0.2, 0.05), nearRight(1.72, 2.2)]);
    p.face([[-1.1, 2.74, 4.6], [1.1, 2.74, 4.6], [1.1, 2.74, 3.4], [-1.1, 2.74, 3.4]], '#fff6dc', { flat: true });
    for (const [y, r, c] of [[2.42, 0.045, COPPER], [2.3, 0.03, '#6a8a90']]) for (const side of [-1, 1]) pipe(p, [[side * 2.5, y, 1.5], [side * 2.42, y, 3.2], [side * 1.75, y - 0.1, 5.2], [side * 1.7, y - 0.25, 9.3]], r, c);
    deck(p, -4, -2.6, 4, 1.5, '#7a6a60', { size: 1 });
    // A runner that somebody brought from home.
    p.shadow([[-0.56, 0, 8.6], [0.56, 0, 8.6], [0.56, 0, 0], [-0.56, 0, 0]], 0.4, 7);
    p.face([[-0.5, 0.012, 8.6], [0.5, 0.012, 8.6], [0.5, 0.012, 0], [-0.5, 0.012, 0]], '#a8482e');
    for (const x of [-0.42, 0.36]) p.face([[x, 0.014, 8.6], [x + 0.06, 0.014, 8.6], [x + 0.06, 0.014, 0], [x, 0.014, 0]], '#e8b050');
    for (let z = 8.2; z > 0.2; z -= 0.62) p.face([[0, 0.016, z + 0.2], [0.2, 0.016, z], [0, 0.016, z - 0.2], [-0.2, 0.016, z]], '#e0a878');
    for (let x = -0.49; x < 0.5; x += 0.05) p.line(trace(p, [[x, 0.01, 0], [x, 0.01, -0.09]]), '#e8d0a0', 2);

    // The near bulkhead, where the crew leave notes for one another.
    const pane = '#cfc0a0';
    const plaster = p.linear([['#8e7c66', 0], ['#ad997c', 0.24], ['#98866e', 0.6], ['#6e6054', 0.9]], 0, 0, 0, 900, true);
    for (const [from, to, low] of [[-4.2, -1.9, 0], [1.9, 4.2, 0], [-1.9, 1.9, 2.62]]) p.face([[from, low, 1.5], [to, low, 1.5], [to, 3.6, 1.5], [from, 3.6, 1.5]], plaster);
    const L = run([-3.62, 1.5], [-1.9, 1.5]);
    const R = run([1.86, 1.5], [3.6, 1.5]);
    // The ship's name, painted by hand, under a string of small lamps.
    const over = run([-1.9, 1.5], [1.9, 1.5]);
    plate(p, over, 0.2, 2.86, 3.6, 3.36, '#3a6a74', { r: 0.16, gain: 1.2 });
    letter(p, over, 0.6, 2.9, 3.2, 3.32, 'PERDITA', '#f6e6c0', { font: 'Georgia, serif', space: 13, size: 0.8 });
    for (const [u, r] of [[0.42, 0.07], [3.38, 0.07]]) { p.face(disc(over, u, 3.11, r, 0.04), '#f0b45c', { gain: 1.2 }); p.line(trace(p, [over(u - 0.13, 3.06, 0.045), over(u + 0.13, 3.16, 0.045)]), '#f6e6c0', 3); }
    for (const [u, v] of [[-1.7, 3.0], [4.4, 3.0]]) { plate(p, over, u, v, u + 1.1, v + 0.42, mix(pane, '#4a4038', 0.45), { r: 0.05 }); for (let i = 0; i < 5; i += 1) p.face(rounded(over, u + 0.08, v + 0.06 + i * 0.07, u + 1.02, v + 0.09 + i * 0.07, 0.01, 0.04), '#241c1c'); }
    const bulb = p.radial([['#fffbe8', 0], ['#ffd27c', 0.3], ['#ffb04a', 0.5, 0.4], ['#ffb04a', 1, 0]]);
    const sag = (t) => [-3.7 + t * 7.4, 2.84 - Math.abs(Math.sin(t * Math.PI * 3)) * 0.13, 1.44];
    p.line(trace(p, Array.from({ length: 49 }, (_, i) => sag(i / 48))), '#4a3a30', 1.8);
    for (let i = 1; i < 24; i += 1) { const [x, y] = p.at(...sag(i / 24)); p.circle(x, y + 5, 13, bulb); }
    for (const W of [L, R]) plate(p, W, 0.18, 0.08, 1.6, 0.54, mix(pane, '#8a5a3a', 0.35), { r: 0.06 });
    for (const side of [-1, 1]) p.face([[side * 1.9, 1.95, 1.5], [side * 1.9, 2.64, 1.5], [side * 1.3, 2.64, 1.5]], plaster);
    p.line(trace(p, [[-1.9, 0, 1.49], [-1.9, 1.95, 1.49], [-1.3, 2.62, 1.49], [1.3, 2.62, 1.49], [1.9, 1.95, 1.49], [1.9, 0, 1.49]]), '#8a7450', 17).line(trace(p, [[-1.9, 0, 1.49], [-1.9, 1.95, 1.49], [-1.3, 2.62, 1.49], [1.3, 2.62, 1.49], [1.9, 1.95, 1.49], [1.9, 0, 1.49]]), '#f2e6c8', 9);
    p.face([[-3.9, 2.06, 1.49], [-1.98, 2.06, 1.49], [-1.98, 2.12, 1.49], [-3.9, 2.12, 1.49]].map(([x, y, z]) => [x, y + 0.26, z]), COPPER);
    p.face([[1.98, 2.32, 1.49], [3.9, 2.32, 1.49], [3.9, 2.38, 1.49], [1.98, 2.38, 1.49]], COPPER);

    // WREN's panel: an amber light that is trying to remember a word.
    plate(p, L, 0.2, 1.36, 1.62, 2.18, '#3a3236', { r: 0.16, out: 0.05 });
    p.face(rounded(L, 0.28, 1.58, 1.54, 2.1, 0.12, 0.055), p.linear([['#1a2a30', 0], ['#0e161c', 1]]));
    const [wx, wy, ws] = p.at(...L(0.58, 1.84, 0.06));
    p.glow(wx, wy, 120, 110, AMBER, 0.85).circle(wx, wy, ws * 0.13, p.radial([['#fffbe0', 0], ['#ffc860', 0.45], ['#c8641c', 1]])).circle(wx, wy, ws * 0.18, 'none', { stroke: '#8a5a2c', 'stroke-width': 3 });
    p.alive('glow', L(0.58, 1.84)[0], 1.84, 1.45, 0.5);
    let wave = '';
    for (let i = 0; i <= 40; i += 1) { const [x, y, s] = p.at(...L(0.82 + i * 0.0165, 1.84, 0.06)); wave += `${i ? 'L' : 'M'}${x.toFixed(1)} ${(y - Math.sin(i * 0.95) * s * (mended ? 0.13 : 0.1) * (i % 13 > 9 && !mended ? 0 : 1)).toFixed(1)}`; }
    p.line(wave, '#ffcf80', 2.6).line(wave, '#fff4d0', 0.9);
    letter(p, L, 0.98, 1.4, 1.54, 1.54, 'WREN', '#e8c890', { out: 0.056, space: 3 });
    for (let i = 0; i < 9; i += 1) p.circle(...p.at(...L(0.34 + i * 0.07, 1.47, 0.056)).slice(0, 2), 3, '#120e12');
    p.spotAround('wren', [L(0.18, 1.34, 0.05), L(1.64, 2.2, 0.05)]);

    // Five lights for five sleepers.
    plate(p, L, 0.2, 0.66, 1.62, 1.22, '#4a5a66', { r: 0.1, out: 0.04 });
    SLEEPERS.forEach((id, i) => {
      const u = 0.42 + i * 0.245;
      p.face(rounded(L, u - 0.085, 0.86, u + 0.085, 1.15, 0.08, 0.045), p.linear(named ? [['#fff4d0', 0], ['#ffc870', 1]] : [['#bfe8fa', 0], ['#3f86b0', 1]]));
      const [x, y, s] = p.at(...L(u, 1.03, 0.05));
      p.circle(x, y - s * 0.02, s * 0.034, named ? '#8a5a34' : '#1c4866').path(`M${x - s * 0.055} ${y + s * 0.1}C${x - s * 0.05} ${y + s * 0.02} ${x + s * 0.05} ${y + s * 0.02} ${x + s * 0.055} ${y + s * 0.1}Z`, named ? '#8a5a34' : '#1c4866');
      p.face(rounded(L, u - 0.1, 0.73, u + 0.1, 0.81, 0.012, 0.045), named ? '#f8ecd0' : '#2a3640');
      if (named) letter(p, L, u - 0.1, 0.73, u + 0.1, 0.81, nameOf(id), '#3a2c28', { size: 0.58, space: 0 });
    });
    p.spotAround('pods', [L(0.18, 0.64, 0.04), L(1.64, 1.24, 0.04)]);

    // The plan of the Cryo Bay, its names worn away.
    plate(p, R, 0.16, 1.7, 1.64, 2.18, '#e6dec6', { r: 0.03, out: 0.03, gain: 1.1 });
    p.face(rounded(R, 0.24, 1.8, 1.56, 2.02, 0.02, 0.034), '#5c7c92');
    for (let i = 0; i < 5; i += 1) p.face(rounded(R, 0.44 + i * 0.2, 1.84, 0.57 + i * 0.2, 1.98, 0.05, 0.038), '#e6f0f0');
    p.face(rounded(R, 0.27, 1.83, 0.38, 1.99, 0.015, 0.038), COPPER);
    p.face(disc(R, 1.49, 1.91, 0.05, 0.038), '#6aa06a');
    p.face(rounded(R, 0.24, 2.07, 0.92, 2.11, 0.005, 0.034), '#4a4450').face(rounded(R, 0.42, 1.74, 0.58, 1.765, 0.004, 0.034), '#a89c88').face(rounded(R, 0.86, 1.74, 0.98, 1.765, 0.004, 0.034), '#b8ac96');
    p.spotAround('bay-plan', [R(0.14, 1.68, 0.03), R(1.66, 2.2, 0.03)]);

    // Three notes, and a laminated regulation signed with a heart.
    plate(p, R, 0.16, 0.86, 1.06, 1.58, '#a8764a', { r: 0.03, out: 0.03 });
    for (const [u, v, w, h, c] of [[0.23, 1.2, 0.36, 0.31, '#cfe0a8'], [0.64, 1.1, 0.35, 0.38, '#f0c890'], [0.28, 0.91, 0.33, 0.24, '#bcd8e6']]) { page(p, R, u, v, w, h, { colour: c, lines: 4, out: 0.05 }); p.circle(...p.at(...R(u + w / 2, v + h - 0.03, 0.06)).slice(0, 2), 4.4, '#c8402e'); }
    p.spotAround('complaints', [R(0.14, 0.84, 0.03), R(1.08, 1.6, 0.03)]);
    page(p, R, 1.16, 0.92, 0.46, 0.64, { colour: '#f8f4ea', lines: 5, title: '#c8402e', out: 0.04 });
    p.sprite(...R(1.51, 0.99, 0.05), () => p.path('M0 5C-8 -1 -6 -8 0 -4C6 -8 8 -1 0 5Z', '#d8404a'));
    p.face([R(1.16, 1.56, 0.046), R(1.33, 1.56, 0.046), R(1.22, 0.92, 0.046), R(1.16, 0.92, 0.046)], '#ffffff', { opacity: 0.35 });
    p.spotAround('regulation', [R(1.12, 0.88, 0.03), R(1.66, 1.6, 0.03)]);

    // Boots by the door, and a plant that has escaped from the garden.
    p.footprint(-2.72, 1.12, 0.7, 0.3, 0.6, 6);
    p.footprint(2.75, 1.05, 0.6, 0.5, 0.6, 7);
    p.sprite(-2.75, 0, 1.0, () => p.path('M-20 0L-18 -34L-4 -34L-4 -10L6 -6L6 0Z', '#6a4028').path('M-4 -34L-4 -10L6 -6L6 0L-6 0Z', '#3a2018').path('M4 0L8 -36L22 -36L21 -11L31 -6L31 0Z', '#7a4a2e').path('M22 -36L21 -11L31 -6L31 0L18 0Z', '#442619').line('M-18 -30L-4 -30M8 -32L22 -32', '#c89868', 1.6));
    pot(p, 2.75, 0, 0.95, { r: 0.17, h: 0.27, colour: '#a8583a' });
    p.sprite(2.75, 0.27, 0.95, () => fern(p, { fronds: 11, reach: 46, colour: '#5a8a4e' }));

    for (const [x, y, r] of [[800, 170, 420], [800, 330, 180], [800, 405, 80]]) p.glow(x, y, r, r * 0.7, '#ffe0ac', 0.4);
    p.vignette('#0c0810', 0.9, 0.5, 0.48);
  },
};

// ---- The Garden Deck: four beds, dark lamps and thin air ----

// Each plant is shut tight until it is happy. Units are centimetres.
const PLANTS = [
  // Silver leaves pressed together in pairs.
  (p, open) => {
    for (let i = 0; i < 13; i += 1) {
      const x = -60 + i * 10 + p.random(-2, 2);
      const h = p.random(20, 34);
      p.line(`M${x} 0L${x} ${-h * 0.5}`, '#6a8078', 1.6);
      if (open) for (const side of [-1, 1]) p.path(`M${x} ${-h * 0.45}C${x + side * 5} ${-h * 0.9} ${x + side * 15} ${-h} ${x + side * 17} ${-h * 0.72}C${x + side * 11} ${-h * 0.55} ${x + side * 5} ${-h * 0.4} ${x} ${-h * 0.45}Z`, side < 0 ? '#eaf4f4' : '#a4b8c4').line(`M${x} ${-h * 0.45}L${x + side * 15} ${-h * 0.74}`, '#7a92a0', 0.6);
      else p.path(`M${x} ${-h * 0.4}C${x - 6} ${-h * 0.7} ${x - 4} ${-h * 1.05} ${x} ${-h * 1.25}Z`, '#dfeaec').path(`M${x} ${-h * 0.4}C${x + 6} ${-h * 0.7} ${x + 4} ${-h * 1.05} ${x} ${-h * 1.25}Z`, '#8ea4b0').line(`M${x} ${-h * 0.4}L${x} ${-h * 1.25}`, '#5a707c', 0.6);
    }
  },
  // A climber on canes, with corkscrew tendrils.
  (p, open) => {
    for (const x of [-46, -15, 16, 47]) p.line(`M${x} 2L${x * 0.94} -70`, '#a88a5a', 2);
    for (const y of [-28, -54]) p.line(`M-48 ${y}L48 ${y}`, '#a88a5a', 1.4);
    for (const x of [-46, -15, 16, 47]) {
      let d = `M${x} 0`;
      for (let j = 1; j <= 7; j += 1) d += `Q${x + (j % 2 ? 9 : -9)} ${-j * 9 + 4} ${x * 0.97} ${-j * 9}`;
      p.line(d, '#4f7a3e', 2.4);
      for (let j = 1; j < 7; j += 1) {
        const side = j % 2 ? 1 : -1;
        p.path(open ? `M${x} ${-j * 9}q${side * 6} -9 ${side * 13} -4q${side * -4} 8 ${side * -13} 4Z` : `M${x} ${-j * 9}q${side * 5} -6 ${side * 8} -2q${side * -3} 4 ${side * -8} 2Z`, j % 3 ? '#6a9a4e' : '#86b45e');
      }
      p.line(`M${x + 4} -40q7 -3 7 2q0 5 -4 3q-3 -3 3 -5q8 -1 7 5q-1 5 -5 3`, '#8aba62', 1.2).line(`M${x - 5} -60q-7 -3 -7 2q0 5 4 3q3 -3 -3 -5q-7 0 -6 5`, '#8aba62', 1.2);
      if (open) p.circle(x + 7, -50, 2.6, '#f4e8f4').circle(x - 8, -34, 2.4, '#f4e8f4');
    }
  },
  // A low cushion with water on every tip.
  (p, open) => {
    const high = open ? 1.25 : 1;
    p.path(`M-64 2C-66 ${-12 * high} -46 ${-20 * high} -30 ${-15 * high}C-20 ${-26 * high} 0 ${-25 * high} 8 ${-17 * high}C22 ${-26 * high} 44 ${-22 * high} 48 ${-13 * high}C62 ${-14 * high} 66 -4 64 2Z`, p.linear([['#7fae6a', 0], ['#33603e', 1]]));
    for (let i = 0; i < 74; i += 1) { const x = p.random(-60, 60); const y = -2 - (1 - (x / 68) ** 2) * p.random(2, 21) * high; p.line(`M${x.toFixed(1)} ${(y + 4).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`, i % 2 ? '#a8d08a' : '#5a8c52', 1.1).circle(x, y - 0.8, open ? 1.7 : 1.4, '#eaf8ff', { opacity: 0.92 }); }
  },
  // Red stalks. It makes you sneeze.
  (p, open) => {
    for (let i = 0; i < 12; i += 1) {
      const x = -56 + i * 10 + p.random(-3, 3);
      const h = p.random(34, 56);
      const lean = p.random(-6, 6);
      p.line(`M${x} 0Q${x} ${-h * 0.5} ${x + lean} ${-h}`, '#c23a34', 3).line(`M${x - 0.8} 0Q${x - 0.8} ${-h * 0.5} ${x + lean - 0.8} ${-h}`, '#ff8a70', 0.8);
      for (const [t, side] of [[0.5, 1], [0.7, -1], [0.92, 1], [1, -1]]) p.path(open ? `M${x + lean * t} ${-h * t}q${side * 5} -8 ${side * 14} -5q${side * -4} 7 ${side * -14} 5Z` : `M${x + lean * t} ${-h * t}q${side * 5} 2 ${side * 5} 9q${side * -5} -2 ${side * -5} -9Z`, side > 0 ? '#5c7c3a' : '#86a04a');
    }
    if (open) p.circle(10, -30, 4, '#fff0c0', { opacity: 0.9 }).circle(8.8, -31.4, 1.2, '#fff');
  },
];

// The slatted front of a potting bench.
function planks(p, W, wide) {
  for (let i = 0; i < 4; i += 1) p.face(rounded(W, 0.03, 0.04 + i * 0.185, wide - 0.03, 0.205 + i * 0.185, 0.012, 0.01), mix('#9a8258', p.random() < 0.5 ? '#000' : '#fff', p.random(0, 0.12)));
  for (let u = 0.12; u < wide; u += 0.82) for (let i = 0; i < 4; i += 1) p.circle(...p.at(...W(u, 0.12 + i * 0.185, 0.02)).slice(0, 2), 2.6, '#3a3020');
}

const garden = {
  focus: 0.48,
  camera: {
    seed: 44,
    eye: [0, 1.95, -4.2],
    focal: 1040,
    horizon: 400,
    ambient: '#2d443f',
    lights: [
      { at: [0.6, 3, 4.6], colour: '#9ccfe0', power: 1.05, reach: 2.8 },
      { at: [-3, 2, -0.6], colour: '#ffc47c', power: 1.05, reach: 1.7 },
      { at: [3, 2, -0.6], colour: '#ffc888', power: 0.9, reach: 1.6 },
      { at: [0, 2.4, -2.8], colour: '#e4e0c0', power: 1.05, reach: 3 },
    ],
  },
  paint(p, see) {
    const happy = see.solved('garden');
    const skin = '#8fa08c';
    const profile = section(5, 3.8, 1.4);
    const back = run([-5, 5.6], [5, 5.6]);
    const left = run([-5, 0], [-5, 5.6]);
    p.face(profile.map(([x, y]) => [x, y, 5.6]), skin);
    shell(p, profile, -3, 5.6, skin, { step: 1.4 });
    deck(p, -5, -3, 5, 5.6, '#5c6a5e', { size: 1, shine: 0.5 });

    // A wide window on the ring, with ferns along its sill.
    const arch = [back(1.9, 1.05), ...Array.from({ length: 19 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 18; return back(5 + Math.cos(a) * 3.1, 1.9 + Math.sin(a) * 1.5); }), back(8.1, 1.05)];
    p.face(arch.map(([x, y, z]) => [x * 1.05, y + (y > 1.5 ? 0.1 : -0.1), z - 0.02]), '#c8c2a4');
    p.clip(trace(p, arch.map(([x, y, z]) => [x, y, z - 0.03]), true), () => {
      sky(p, 440, 160, 740, 340, { count: 110 });
      world(p, 1090, 470, 170);
      ice(p, 430, 420, 740, { bow: 46, spread: 60, count: 60, size: 20 });
    });
    for (const u of [3.45, 5, 6.55]) p.face([back(u - 0.035, 1.05, 0.05), back(u + 0.035, 1.05, 0.05), back(u + 0.035, 3.32, 0.05), back(u - 0.035, 3.32, 0.05)], '#b4b094');
    p.face([back(1.85, 1.95, 0.05), back(8.15, 1.95, 0.05), back(8.15, 2.02, 0.05), back(1.85, 2.02, 0.05)], '#b4b094');
    p.face([back(1.6, 1.06, 0.02), back(8.4, 1.06, 0.02), back(8.4, 1.06, 0.4), back(1.6, 1.06, 0.4)], '#c8c2a4');
    for (const [u, c] of [[2.1, '#4a7a50'], [3.3, '#5c8a56'], [6.9, '#4a7a50'], [7.9, '#639258']]) { const [x, , z] = back(u, 0, 0.25); pot(p, x, 1.06, z, { r: 0.12, h: 0.17, colour: '#a8583a' }); p.sprite(x, 1.23, z, () => fern(p, { fronds: 9, reach: 34, colour: c, droop: 0.9 })); }
    for (const z of [5, 3.2, 1.4]) rib(p, profile, z, '#b8bca0', { thick: 0.17 });
    hatch(p, left, 3.35, 1.2, 2.15, { colour: COPPER, open: true, beyond: SPINE });
    p.spotAround('to:spine', [left(3.2, 0.05), left(4.7, 2.3)]);

    // Baskets, and the pump that hums through the wall.
    for (const [x, z, y] of [[-2.2, 3.6, 2.75], [1.9, 3.9, 2.85], [3.6, 3.2, 2.6]]) { const [bx, by, s] = p.at(x, y, z); p.line(`M${bx} ${by - s * 1.1}L${bx - s * 0.2} ${by}M${bx} ${by - s * 1.1}L${bx + s * 0.2} ${by}`, '#6a6a58', 1.4); p.lathe(x, y - 0.2, z, [[0.06, 0], [0.2, 0.1], [0.24, 0.2]], '#8a6a48', { open: true }); p.sprite(x, y, z, () => fern(p, { fronds: 11, reach: 48, colour: '#4c7c4c', droop: 1.5, spread: 200 })); }
    p.lathe(4.2, 0, 2.7, [[0.36, 0], [0.36, 0.9], [0.24, 1.1], [0.1, 1.16]], '#6f9a86', { shine: 0.5 });
    pipe(p, [[4.2, 1.1, 2.7], [4.2, 1.7, 2.7], [4.9, 1.7, 2.7]], 0.05, '#4f8468');

    // Two water lines under four beds: 1 and 4 share one, 2 and 3 the other.
    const beds = [-2.72, -1.0, 0.72, 2.44];
    const z = 1.7;
    pipe(p, [[beds[0], 0.5, 0.95], [beds[0], 0.13, 0.95], [beds[3], 0.13, 0.95], [beds[3], 0.5, 0.95]], 0.034, '#d8a044');
    pipe(p, [[beds[1], 0.5, 0.95], [beds[1], 0.33, 0.95], [beds[2], 0.33, 0.95], [beds[2], 0.5, 0.95]], 0.034, '#7fb0bc');
    beds.forEach((x, i) => {
      p.footprint(x, z, 1.6, 1.1, 0.6, 12);
      for (const [a, b] of [[-0.62, 0.36], [0.62, 0.36], [-0.62, -0.36], [0.62, -0.36]]) p.box({ x: x + a, z: z + b, w: 0.08, d: 0.08, h: 0.36, colour: '#5a6258' });
      p.box({ x, z, y: 0.34, w: 1.46, d: 0.9, h: 0.46, colour: '#c2b894', top: '#3a2a20' });
      const face = run([x - 0.73, z - 0.45], [x + 0.73, z - 0.45]);
      p.face(rounded(face, 0.06, 0.4, 1.4, 0.72, 0.05, 0.01), '#a89c7a');
      // The label has washed off.
      p.face(rounded(face, 0.52, 0.48, 0.94, 0.64, 0.02, 0.02), '#ece4cc').line(trace(p, [face(0.6, 0.57, 0.025), face(0.68, 0.55, 0.025), face(0.74, 0.58, 0.025)]), '#b4b4b0', 1.6, { opacity: 0.6 });
      p.sprite(x, 0.8, z, () => PLANTS[i](p, happy));
      p.sprite(x, 0.8, z - 0.3, () => PLANTS[i](p, happy), { size: 0.86 });

      // The lamp over the bed.
      const [lx, ly, s] = p.at(x, 2.02, z);
      p.line(`M${lx - s * 0.3} ${ly - s * 0.16}L${lx - s * 0.3} 0M${lx + s * 0.3} ${ly - s * 0.16}L${lx + s * 0.3} 0`, '#2a302c', 2.4);
      if (happy) {
        p.beam([[lx - s * 0.5, ly + 8], [lx + s * 0.5, ly + 8], [lx + s * 0.78, ly + s * 1.3], [lx - s * 0.78, ly + s * 1.3]], GROW[i], 0.42, 14);
        p.glow(lx, ly + s * 1.05, s * 1.0, s * 0.6, GROW[i], 0.5).glow(lx, ly, s * 0.95, s * 0.5, GROW[i], 0.8);
        p.alive('glow', x, 2, z, 0.9);
      }
      p.path(`M${lx - s * 0.6} ${ly + 6}C${lx - s * 0.5} ${ly - s * 0.2} ${lx - s * 0.24} ${ly - s * 0.24} ${lx} ${ly - s * 0.24}C${lx + s * 0.24} ${ly - s * 0.24} ${lx + s * 0.5} ${ly - s * 0.2} ${lx + s * 0.6} ${ly + 6}Z`, p.linear([['#e0d8bc', 0], ['#a8a488', 0.5], ['#4a5048', 1]], 0, 0, 1, 0.4));
      p.ellipse(lx, ly + 6, s * 0.6, s * 0.07, happy ? mix(GROW[i], '#fff', 0.55) : '#1c2224', { stroke: '#6a7064', 'stroke-width': 2 });
      if (!happy) p.ellipse(lx - s * 0.16, ly + 5, s * 0.22, s * 0.024, '#5a6a70', { opacity: 0.7 });
    });
    const top = p.at(beds[0] - 0.7, 1.35, z - 0.4);
    const foot = p.at(beds[3] + 0.7, 0.36, z - 0.4);
    p.spotBox('beds', top[0], top[1], 1306 - top[0], foot[1] - top[1]); // Up to the water-line board.
    const lampTop = p.at(beds[0] - 0.62, 2.3, z);
    const lampFoot = p.at(beds[3] + 0.62, 1.92, z);
    p.spotBox('garden', lampTop[0], lampTop[1], lampFoot[0] - lampTop[0], lampFoot[1] - lampTop[1]);

    // Left bench: seed trays and Suri's field guide.
    p.footprint(-2.75, -0.7, 2.6, 1, 0.7, 14);
    p.box({ x: -2.75, z: -0.7, w: 2.7, d: 0.8, h: 0.8, colour: '#8a7450' });
    planks(p, run([-4.1, -1.1], [-1.4, -1.1]), 2.7);
    p.box({ x: -2.75, z: -0.7, y: 0.8, w: 2.8, d: 0.9, h: 0.06, colour: '#a08258', top: '#b8966a', shine: 0.3 });
    if (see.shown('sketchbook-item')) {
      if (!see.taken('sketchbook-item')) p.sprite(-1.98, 0.84, -0.34, () => {
        p.path('M-17 0L-20 -42L13 -47L17 -4Z', '#2a4a6a').path('M-17 0L-20 -42L-15 -43L-12 -1Z', '#16283c').path('M13 -47L17 -4L20 -5L16 -47Z', '#efe4c8').circle(-1, -25, 7.5, '#ffe9c0').circle(-1, -25, 4, '#fffaf0').line('M-13 -10L10 -12M-13 -36L6 -39', '#c8a860', 1.4);
      });
      p.spot('sketchbook-item', -1.96, 0.96, -0.34, 0.48, 0.42);
    }
    for (const x of [-2.72, -2.24]) {
      p.box({ x, z: -0.62, y: 0.86, w: 0.46, d: 0.4, h: 0.09, colour: '#3f5a4c', top: '#2a1e18' });
      p.sprite(x, 0.95, -0.66, () => { for (let i = 0; i < 9; i += 1) { const at = -18 + i * 4.5; p.line(`M${at} 0L${at} -6`, '#8ab860', 1.1).path(`M${at} -6q-5 -4 -5 -1q2 3 5 1q5 -4 5 -1q-2 3 -5 1Z`, i % 2 ? '#a8d070' : '#7aa850'); } });
    }
    const book = (x, y, zz) => [x, y, zz];
    p.shadow([book(-1.95, 0.862, -0.62), book(-1.38, 0.862, -0.6), book(-1.36, 0.862, -1.08), book(-1.95, 0.862, -1.1)], 0.5, 6);
    p.face([book(-1.94, 0.87, -0.64), book(-1.4, 0.87, -0.64), book(-1.38, 0.87, -1.06), book(-1.96, 0.87, -1.06)], '#7a3a2a');
    for (const side of [0, 1]) p.face([book(-1.92 + side * 0.26, 0.89, -0.66), book(-1.67 + side * 0.26, 0.89, -0.66), book(-1.67 + side * 0.27, 0.89, -1.04), book(-1.94 + side * 0.27, 0.89, -1.04)], side ? '#f4ead0' : '#e8dcbc', { gain: 1.15 });
    p.sprite(-1.8, 0.9, -0.84, () => p.line('M0 6C-1 -2 1 -6 0 -9M0 -2q-6 -5 -9 -2q4 4 9 2q6 -5 9 -2q-4 4 -9 2', '#4a7a4a', 1.5));
    p.sprite(-1.53, 0.9, -0.84, () => p.line('M-8 -6L8 -6M-8 -2L8 -2M-8 2L6 2M-8 6L7 6', '#6a5a50', 1.1));
    p.spotAround('field-guide', [book(-1.98, 0.86, -1.1), book(-1.34, 1.0, -0.6)], 6);

    // Right bench: the water diagram, with four filters hung beneath it.
    p.footprint(2.75, -0.6, 2.4, 1, 0.7, 14);
    p.box({ x: 2.9, z: -0.55, w: 2.4, d: 0.7, h: 0.78, colour: '#8a7450' });
    planks(p, run([1.7, -0.9], [4.1, -0.9]), 2.4);
    p.box({ x: 2.9, z: -0.55, y: 0.78, w: 2.5, d: 0.8, h: 0.06, colour: '#a08258', top: '#b8966a', shine: 0.3 });
    const board = run([1.88, -0.5], [2.76, -0.5]);
    p.box({ x: 2.32, z: -0.42, y: 0.84, w: 0.94, d: 0.06, h: 0.86, colour: '#4a5a54' });
    p.face(rounded(board, 0.05, 1.14, 0.83, 1.64, 0.02, 0.01), '#eee6cc', { gain: 1.15 });
    for (let i = 0; i < 4; i += 1) p.face(rounded(board, 0.12 + i * 0.17, 1.45, 0.24 + i * 0.17, 1.55, 0.015, 0.015), '#6a8a5a');
    p.line(trace(p, [board(0.18, 1.45, 0.02), board(0.18, 1.22, 0.02), board(0.69, 1.22, 0.02), board(0.69, 1.45, 0.02)]), '#b48a3c', 4).line(trace(p, [board(0.35, 1.45, 0.02), board(0.35, 1.33, 0.02), board(0.52, 1.33, 0.02), board(0.52, 1.45, 0.02)]), '#3f86a0', 4);
    p.line(trace(p, [board(0.05, 1.08, 0.02), board(0.83, 1.08, 0.02)]), '#d8d0b4', 3.4);
    if (!happy) ['#ffb43c', '#5fa8ff', '#ff86a4', '#a87cff'].forEach((c, i) => {
      const [x, y, s] = p.at(...board(0.15 + i * 0.194, 0.985, 0.03));
      p.line(`M${x} ${y - s * 0.075}L${x} ${y - s * 0.1}`, '#d8d0b4', 2).circle(x, y, s * 0.082, p.radial([[mix(c, '#fff', 0.6), 0], [c, 0.6], [mix(c, '#000', 0.4), 1]], 0.4, 0.36, 0.7), { opacity: 0.92, stroke: '#2a302c', 'stroke-width': 3 }).ellipse(x - s * 0.03, y - s * 0.035, s * 0.025, s * 0.015, '#fff', { opacity: 0.7 });
    });
    p.spotAround('water-lines', [board(0, 0.86), board(0.88, 1.72)]);
    p.sprite(3.05, 0.84, -0.62, () => p.path('M-14 0L-12 -24L12 -24L14 0Z', '#8a9a9a').path('M4 -24L12 -24L14 0L5 0Z', '#4a5a5e').line('M12 -20C22 -20 22 -6 13 -4', '#8a9a9a', 3).line('M-12 -18L-30 -28', '#8a9a9a', 4));

    if (happy) { p.glow(800, 330, 900, 420, '#ffe8c0', 0.2); for (let i = 0; i < 60; i += 1) p.circle(p.random(150, 1450), p.random(120, 740), p.random(0.8, 2.2), '#fff4d0', { opacity: p.random(0.2, 0.7) }); }
    p.vignette('#030b0c', 0.92, 0.5, 0.5);
  },
};

// ---- Dov's Workshop: every outline empty, every tool somewhere else ----

const TOOLS = {
  spanner: 'M-5 40L-5 -18C-14 -22 -16 -34 -8 -42L-6 -30L6 -30L8 -42C16 -34 14 -22 5 -18L5 40Z',
  hammer: 'M-4 40L-4 -22L-22 -22L-22 -38L18 -38L24 -28L18 -22L5 -22L5 40Z',
  saw: 'M-12 40L-12 18L-6 18L-6 -42L16 -42L6 18L12 18L12 40Z',
  driver: 'M-3 -42L3 -42L3 2L9 6L9 38L-9 38L-9 6L-3 2Z',
  pliers: 'M-4 -40L4 -40L6 -14L14 40L6 40L0 -4L-6 40L-14 40L-6 -14Z',
  drill: 'M-26 -26L8 -26L8 -20L30 -20L30 -16L8 -16L8 -8L-6 -8L-2 34L-20 34L-18 -8L-26 -8Z',
  square: 'M-22 -40L-12 -40L-12 28L24 28L24 38L-22 38Z',
};

function tool(p, name, x, y, z, { turned = 0, size = 0.6, colour = '#b4bcc6', grip = null } = {}) {
  p.sprite(x, y, z, () => {
    p.path(TOOLS[name], '#06040a', { opacity: 0.45, transform: 'translate(2 3)' }).path(TOOLS[name], p.linear([[mix(colour, '#fff', 0.4), 0], [colour, 0.5], [mix(colour, '#000', 0.45), 1]], 0, 0, 1, 0));
    if (grip) p.path('M-6 6L6 6L6 40L-6 40Z', grip).path('M1 6L6 6L6 40L1 40Z', mix(grip, '#000', 0.4));
  }, { turned, size });
}

const workshop = {
  focus: 0.62,
  camera: {
    seed: 23,
    eye: [0, 1.62, -3.4],
    focal: 1040,
    horizon: 430,
    ambient: '#423a42',
    lights: [
      { at: [-0.5, 2.3, 1], colour: '#ffbf78', power: 1.5, reach: 1.8 },
      { at: [3.4, 1.9, 1.6], colour: '#ffcf94', power: 0.7, reach: 1.4 },
      { at: [0.6, 2, -2], colour: '#ffae6c', power: 0.8, reach: 2.2 },
    ],
  },
  paint(p, see) {
    const mended = see.solved('splice');
    const skin = '#a8906e';
    const profile = section(4.4, 3, 0.5);
    const back = run([-4.4, 3], [4.4, 3]);
    p.face(profile.map(([x, y]) => [x, y, 3]), skin);
    shell(p, profile, -3, 3, skin, { step: 1.2 });
    deck(p, -4.4, -3, 4.4, 3, '#5e5450', { size: 0.8, shine: 0.3 });
    for (const [y, r, c] of [[2.72, 0.06, COPPER], [2.58, 0.035, '#6a8a90'], [2.48, 0.03, '#b89a48']]) pipe(p, [[-4.3, y, 2.8], [4.3, y, 2.8]], r, c);

    hatch(p, back, 0.36, 1.12, 2.08, { colour: '#8a4a34', open: true, beyond: SPINE });
    p.spotAround('to:spine', [back(0.25, 0.05), back(1.6, 2.25)]);

    // The pegboard. Everything has a painted place and nothing is in it.
    plate(p, back, 1.86, 1.16, 5.18, 2.4, '#7a5636', { r: 0.03, out: 0.04 });
    let holes = '';
    for (let i = 0; i < 22; i += 1) for (let j = 0; j < 8; j += 1) { const [x, y] = p.at(...back(1.95 + i * 0.15, 1.26 + j * 0.15, 0.042)); holes += `M${x.toFixed(1)} ${y.toFixed(1)}h.1`; }
    p.line(holes, '#3a2418', 3.4);
    [['hammer', 2.22, 0], ['spanner', 2.68, 0], ['saw', 3.14, 0], ['driver', 3.56, 0], ['pliers', 3.96, 0], ['drill', 4.46, 0], ['square', 4.92, 0]].forEach(([name, u]) => {
      const [x, y, zz] = back(u, 1.86, 0.045);
      p.sprite(x, y, zz, () => p.path(TOOLS[name], 'rgba(60,34,20,.55)', { stroke: '#f4dc9a', 'stroke-width': 2.6, 'stroke-linejoin': 'round' }), { size: 0.86 });
      p.circle(...p.at(...back(u, 2.28, 0.05)).slice(0, 2), 3.4, '#e8dcc0');
    });
    for (const [u, v] of [[2.3, 1.3], [3.2, 1.28], [4.1, 1.32]]) p.face(rounded(back, u, v, u + 0.42, v + 0.05, 0.01, 0.045), '#e8dcb8', { opacity: 0.8 });

    // The repair bulletin, pinned with the screwdriver it recommends.
    page(p, back, 5.34, 1.5, 0.62, 0.82, { colour: '#e6eef0', lines: 7, title: '#c8502e', out: 0.05 });
    tool(p, 'driver', ...back(5.68, 2.34, 0.1), { turned: 28, size: 0.36, colour: '#c0c8d0', grip: '#e0a030' });
    p.spotAround('bulletin', [back(5.3, 1.46), back(6.0, 2.48)]);

    // WREN's memory line: glowing threads, and a dark gap in the middle.
    const [m0, m1, gap] = [6.12, 8.72, 7.4];
    plate(p, back, m0, 1.28, m1, 2.3, '#2c2a34', { r: 0.12, out: 0.03 });
    const strands = ['#ffd890', '#a8e8f0', '#ffe8c0', '#8fd0e8', '#ffc870', '#c8f0f0', '#ffdca0'];
    strands.forEach((c, i) => {
      const y = (u) => 1.8 + (i - 3) * 0.055 * (0.35 + Math.abs(u - gap) / 1.3 * 1.6) + Math.sin(u * 6 + i) * 0.012;
      for (const [from, to, lit] of [[m0 + 0.05, gap - 0.27, true], [gap + 0.27, m1 - 0.05, mended]]) {
        const points = Array.from({ length: 13 }, (_, j) => { const u = from + ((to - from) * j) / 12; return back(u, y(u), 0.05); });
        p.line(trace(p, points), lit ? mix(c, '#5a3a20', 0.3) : '#3a3c48', 4.4).line(trace(p, points), lit ? c : '#5c606e', 1.8);
      }
    });
    for (const side of [-1, 1]) plate(p, back, gap + side * 0.29 - 0.07, 1.6, gap + side * 0.29 + 0.07, 2, '#9a7a4a', { r: 0.03, out: 0.07 });
    const [gx, gy, gs] = p.at(...back(gap, 1.8, 0.08));
    p.glow(...p.at(...back(6.7, 1.8, 0.06)).slice(0, 2), 120, 90, '#ffe0a0', 0.55);
    if (mended) p.glow(...p.at(...back(8.1, 1.8, 0.06)).slice(0, 2), 120, 90, '#ffe0a0', 0.55).glow(gx, gy, 90, 90, '#ffe9b0', 0.9);
    if (mended || !see.taken('coupler-item')) {
      p.group({ transform: `translate(${gx} ${gy}) scale(${gs / 100})` }, () => {
        p.path('M-24 -13C-12 -20 12 -20 24 -13L24 13C12 20 -12 20 -24 13Z', p.linear([['#f4fcff', 0], [mended ? '#ffe2a0' : '#9ab4c0', 0.5], [mended ? '#c8883c' : '#3c5060', 1]]), { opacity: 0.94, stroke: '#dcecf2', 'stroke-width': 1.2 }).ellipse(-8, -9, 11, 2.6, '#fff', { opacity: 0.7 });
        if (mended) p.path('M-20 -4L20 -7L20 5L-20 8Z', '#ffd45c', { opacity: 0.7 });
        else p.line('M-7 -17L-1 -7L-6 1L3 8L0 17', '#0e1620', 2).line('M-6 -17L0 -7L-5 1L4 8L1 17', '#fff', 0.6);
      });
    }
    p.spotAround('coupler-item', [back(gap - 0.42, 1.44), back(gap + 0.42, 2.14)]);

    // The bench, and the red magnet that keeps it shut.
    const [bx, bz] = [-0.35, 2.15];
    p.footprint(bx, bz, 4.4, 1, 0.75, 16);
    p.box({ x: bx, z: bz, w: 4.2, d: 0.86, h: 0.84, colour: '#7a5232' });
    p.box({ x: bx, z: bz, y: 0.84, w: 4.4, d: 1, h: 0.07, colour: '#a87a48', top: '#c49458', shine: 0.35 });
    const bench = run([bx - 2.1, bz - 0.43], [bx + 2.1, bz - 0.43]);
    for (const u of [0.08, 1.12, 2.16, 3.2]) plate(p, bench, u, 0.1, u + 0.94, 0.74, '#8a5e3a', { r: 0.03, out: 0.015 });
    for (const u of [0.92, 1.2, 3.02, 3.28]) p.face(rounded(bench, u, 0.38, u + 0.04, 0.54, 0.015, 0.04), STEEL);
    if (!see.taken('magnet-item')) {
      p.sprite(...bench(2.13, 0.45, 0.06), () => {
        const horseshoe = 'M-21 18L-21 -4C-21 -30 21 -30 21 -4L21 18L9 18L9 -4C9 -15 -9 -15 -9 -4L-9 18Z';
        p.path(horseshoe, '#06040a', { opacity: 0.5, transform: 'translate(3 4)' }).path(horseshoe, p.linear([['#ff6a4c', 0], ['#d42e22', 0.5], ['#7a1416', 1]], 0, 0, 1, 0.5)).path('M-21 18L-21 7L-9 7L-9 18ZM21 18L21 7L9 7L9 18Z', '#dfe6ec').line('M-17 -5C-16 -22 -4 -24 4 -23', '#ffc0a8', 2);
        p.line('M-36 32L-15 17', '#d8dee4', 2.2).ellipse(-38, 33.5, 5.4, 3.4, '#c0c8d0', { transform: 'rotate(-34 -38 33.5)' }).line('M12 19L10 27M18 19L20 26', '#c8b070', 2);
      });
    } else p.face([bench(2.08, 0.1, 0.02), bench(2.42, 0.1, 0.3), bench(2.42, 0.74, 0.3), bench(2.08, 0.74, 0.02)], '#94683f', { normal: [-0.6, 0, -0.8] });
    p.spotAround('magnet-item', [bench(1.84, 0.18, 0.05), bench(2.42, 0.74, 0.05)]);

    // On the bench: vices, jars, a drill, and the splicing jig with its lens.
    const y = 0.91;
    p.lathe(-2.2, y, 2.2, [[0.08, 0], [0.09, 0.02], [0.09, 0.2], [0.075, 0.22]], '#b8d0d4', { smooth: false, shine: 0.8 });
    p.lathe(-1.98, y, 2.25, [[0.07, 0], [0.075, 0.02], [0.075, 0.16], [0.06, 0.18]], '#d0a868', { smooth: false, shine: 0.8 });
    for (let i = 0; i < 4; i += 1) p.line(trace(p, [[-2.22 + i * 0.03, y + 0.18, 2.2], [-2.27 + i * 0.05, y + 0.42, 2.2]]), ['#e0a030', '#c8402e', '#5a8aa0', '#e8dcc0'][i], 4);
    p.box({ x: -1.3, z: 2.2, y, w: 0.3, d: 0.26, h: 0.12, colour: '#4a6a78' });
    p.box({ x: -1.36, z: 2.2, y: y + 0.12, w: 0.08, d: 0.24, h: 0.13, colour: '#5c8090' });
    p.box({ x: -1.2, z: 2.2, y: y + 0.12, w: 0.08, d: 0.24, h: 0.13, colour: '#5c8090' });
    tool(p, 'drill', -0.62, y + 0.16, 2.05, { size: 0.52, colour: '#d88a34' });
    tool(p, 'pliers', -0.12, y + 0.06, 1.9, { turned: 82, size: 0.42, colour: '#aab4c0', grip: '#b83a2c' });
    for (let i = 0; i < 9; i += 1) p.circle(...p.at(-0.4 + p.random(0, 0.9), y + 0.005, 1.85 + p.random(0, 0.3)).slice(0, 2), p.random(1.6, 3.2), i % 2 ? '#d8c078' : '#c8d0d8');
    // The jig.
    p.box({ x: 1.05, z: 2.05, y, w: 0.72, d: 0.4, h: 0.05, colour: '#3a4450', top: '#54626e' });
    for (const x of [0.78, 1.32]) { p.box({ x, z: 2.05, y: y + 0.05, w: 0.08, d: 0.14, h: 0.17, colour: '#b89048', shine: 0.7 }); p.ball(x, y + 0.26, 2.05, 0.035, '#d8b060'); }
    pipe(p, [[0.6, y, 2.3], [0.58, y + 0.4, 2.3], [0.92, y + 0.53, 2.1]], 0.02, '#c8b48a');
    const [jx, jy, js] = p.at(1.06, y + 0.44, 2);
    p.beam([[jx - js * 0.13, jy + 8], [jx + js * 0.13, jy + 8], [jx + js * 0.34, jy + js * 0.38], [jx - js * 0.34, jy + js * 0.38]], '#ffe6b0', 0.4, 7);
    p.ellipse(jx, jy, js * 0.2, js * 0.085, '#3a4450', { stroke: '#d8c08a', 'stroke-width': 4 }).ellipse(jx, jy, js * 0.16, js * 0.06, '#d8f0f6', { opacity: 0.75 }).glow(jx, jy + js * 0.3, js * 0.6, js * 0.34, '#ffd890', 0.7);
    if (see.ready('splice') || mended) p.spotAround('splice', [[0.56, y - 0.02, 1.9], [1.48, y + 0.58, 2.1]]);

    if (see.shown('rating-plate')) {
      p.sprite(1.72, y, 1.85, () => p.path('M-14 0L-11 -24L16 -22L18 1Z', '#f6ecd0').path('M-14 0L-11 -24L-9 -24L-12 0Z', '#b4a484').line('M-6 -19L11 -18', '#c8502e', 2.4).line('M-7 -13L12 -12M-8 -9L12 -8M-8 -5L7 -4', '#5a5464', 1.1).circle(12, -3, 2.6, '#e0a030'), { size: 1.35 });
      p.spot('rating-plate', 1.74, y - 0.02, 1.85, 0.5, 0.4);
    }

    // The tape hangs from the ceiling. Nobody remembers why.
    const [rx, ry, rs] = p.at(-1.75, 2.3, 0.5);
    if (!see.taken('tape-item')) {
      p.line(`M${rx} ${p.at(-1.75, 3, 0.5)[1]}L${rx} ${ry - rs * 0.1}`, '#d8c8a0', 2.6);
      p.circle(rx + rs * 0.03, ry, rs * 0.16, '#5a626e').circle(rx, ry, rs * 0.16, p.linear([['#ffffff', 0], ['#b8c2cc', 0.4], ['#6a7480', 0.7], ['#dfe6ec', 1]], 0, 0, 1, 1)).circle(rx, ry, rs * 0.095, '#c8a06a').circle(rx, ry, rs * 0.078, '#2a2026');
      p.path(`M${rx + rs * 0.13} ${ry + rs * 0.09}L${rx + rs * 0.14} ${ry + rs * 0.3}L${rx + rs * 0.18} ${ry + rs * 0.29}L${rx + rs * 0.165} ${ry + rs * 0.02}Z`, '#cfd8e0');
    } else p.line(`M${rx} ${p.at(-1.75, 3, 0.5)[1]}Q${rx + 6} ${ry - rs * 0.4} ${rx - 8} ${ry - rs * 0.12}`, '#d8c8a0', 2.6);
    p.spot('tape-item', -1.75, 1.99, 0.5, 0.5, 0.54);
    // One spanner has made it to the ceiling.
    tool(p, 'spanner', 0.5, 2.93, 1.1, { turned: 104, size: 0.72, colour: '#a4aeb8' });

    // A hanging lamp, and the shell of an engine on its stand.
    const [lx, ly] = p.at(-0.5, 2.5, 1.2);
    p.line(`M${lx} 0L${lx} ${ly}`, '#241c1c', 4).path(`M${lx - 66} ${ly + 28}C${lx - 50} ${ly - 14} ${lx - 14} ${ly - 20} ${lx} ${ly - 20}C${lx + 14} ${ly - 20} ${lx + 50} ${ly - 14} ${lx + 66} ${ly + 28}Z`, p.linear([['#f0a050', 0], ['#b8602c', 0.5], ['#5a2818', 1]], 0, 0, 1, 0)).ellipse(lx, ly + 28, 66, 9, '#fff2cc').glow(lx, ly + 34, 540, 360, '#ffc47a', 0.42);
    p.alive('glow', -0.5, 2.42, 1.2, 0.9);
    const [ex, ez] = [2.42, 0.55];
    p.footprint(ex, ez, 1.5, 1.1, 0.75, 16);
    for (const dx of [-0.45, 0.45]) pipe(p, [[ex + dx, 0, ez - 0.2], [ex + dx * 0.6, 0.5, ez]], 0.04, '#6a6670');
    p.sprite(ex, 0.86, ez, () => {
      p.circle(0, 0, 52, p.radial([['#8a94a0', 0.4], ['#c8d0d6', 0.78], ['#5a6472', 1]], 0.4, 0.36, 0.7)).circle(0, 0, 40, '#20202a');
      for (let i = 0; i < 16; i += 1) p.path('M-3 -39L5 -37L9 -12L2 -11Z', i % 2 ? '#a8763c' : '#d8a45a', { transform: `rotate(${i * 22.5})` });
      p.circle(0, 0, 13, p.radial([['#fff0c8', 0], ['#c88a40', 0.5], ['#4a2a18', 1]], 0.4, 0.36, 0.7));
      for (let i = 0; i < 12; i += 1) p.circle(Math.cos(i * 0.5236) * 46, Math.sin(i * 0.5236) * 46, 2.2, '#3a424e');
      p.line('M48 -20C66 -30 66 26 84 22M50 10C66 22 58 60 84 74', '#b8402c', 4).line('M42 32C52 50 46 70 70 86', '#3f7488', 4);
    });
    if (see.shown('engine-notes')) {
      const clip = run([1.62, 0], [2.22, 0]);
      p.sprite(1.9, 0.24, 0, () => {
        p.path('M-26 0L-22 -62L26 -58L24 4Z', '#8a5a34').path('M-22 -4L-18 -56L22 -53L20 0Z', '#f4ead0');
        p.line('M-14 -46L16 -44M-15 -40L12 -38M-15 -34L15 -32', '#c2402c', 1.7).line('M-14 -24L15 -22M-15 -18L10 -16M-15 -12L13 -10', '#2f5a92', 1.7).rect(-6, -65, 14, 7, '#c8d0d8', { rx: 2 });
      });
      p.spotAround('engine-notes', [clip(0, 0.18), clip(0.58, 0.94)]);
    }

    // The floor is where the tools live now.
    p.footprint(-2.0, 0.25, 1, 0.6, 0.7, 9);
    tool(p, 'saw', -1.86, 0.46, 0.34, { turned: 62, size: 0.62, colour: '#c0c8d0', grip: '#c89048' });
    p.box({ x: -2.0, z: 0.25, w: 0.84, d: 0.42, h: 0.34, colour: '#c8402e', top: '#2a1a1c' });
    p.face(rounded(run([-2.42, 0.04], [-1.58, 0.04]), 0.3, 0.2, 0.54, 0.26, 0.01, 0.01), '#e8dcc0');
    for (const [name, x, z, turned, grip] of [['hammer', -0.98, 0.42, 74, '#a86a38'], ['spanner', -0.36, 0.8, -68, null], ['driver', 0.16, 0.42, 100, '#e0a030'], ['square', 0.86, 0.9, 60, null], ['pliers', 0.98, 0.42, -80, '#b83a2c']]) tool(p, name, x, 0.03, z, { turned, size: 0.72, colour: '#aeb8c4', grip });
    for (let i = 0; i < 16; i += 1) p.circle(...p.at(p.random(-2.6, 2), 0.01, p.random(-0.9, 1.1)).slice(0, 2), p.random(2, 4.4), i % 2 ? '#d0b468' : '#a8b2be');
    p.lathe(-0.9, 0, 1.1, [[0.2, 0], [0.04, 0.05], [0.04, 0.5], [0.22, 0.52], [0.22, 0.58]], '#9a5030', { smooth: false, shine: 0.4 });
    if (mended) p.glow(1300, 380, 420, 300, '#ffe6b8', 0.35);
    p.vignette('#0a0608', 0.92, 0.5, 0.5);
  },
};

// ---- The Listening Room: round, padded, and open to the ice ----

const listening = {
  focus: 0.5,
  camera: {
    seed: 9,
    eye: [0, 1.6, -3.2],
    focal: 1000,
    horizon: 430,
    ambient: '#3c3654',
    lights: [
      { at: [0, 1.9, 3.9], colour: '#a4cdf0', power: 1, reach: 2.2 },
      { at: [-2.4, 1.7, 1.6], colour: '#ffc487', power: 1.1, reach: 1.7 },
      { at: [2.6, 1.8, 1.4], colour: '#ffc487', power: 1.1, reach: 1.7 },
      { at: [0, 2.2, -2.2], colour: '#dcb8d8', power: 0.7, reach: 2.6 },
    ],
  },
  paint(p, see) {
    const awake = see.shown('window');
    const [R, mid] = [4.3, 0.5];
    const at = (deg, y, r = R) => [Math.sin((deg * Math.PI) / 180) * r, y, mid + Math.cos((deg * Math.PI) / 180) * r];
    // Measured in degrees from straight ahead, but otherwise like any other wall.
    const round = (deg, v, out = 0) => at(deg, v, R - out);
    const band = (from, to, v0, v1, r = R, step = 4) => {
      const points = [];
      for (let a = from; a < to + 0.01; a += step) points.push(at(Math.min(a, to), v1, r));
      for (let a = to; a > from - 0.01; a -= step) points.push(at(Math.max(a, from), v0, r));
      return points;
    };
    const plum = '#6a4e7c';

    // Dome and floor, in rings.
    for (const [r, y, c] of [[4.3, 2.95, '#5a4672'], [3.4, 3.2, '#64507c'], [2.4, 3.35, '#705c88'], [1.3, 3.42, '#7c6894']]) p.face(Array.from({ length: 36 }, (_, i) => at(i * 10, y, r)), c);
    for (let a = -80; a <= 80; a += 16) p.line(trace(p, [at(a, 2.95, 4.28), at(a, 3.2, 3.4), at(a, 3.35, 2.4), at(a, 3.42, 1.3)]), '#3a2c50', 2, { opacity: 0.6 });
    p.face(Array.from({ length: 36 }, (_, i) => at(i * 10, 3.44, 0.7)), '#ffe8c0', { flat: true });
    for (const [r, c] of [[4.3, '#3a3048'], [3.5, '#7a5060'], [3.3, '#4a3a5c'], [2.2, '#a06a58'], [2.05, '#54426a'], [1, '#a06a58'], [0.86, '#6a5480']]) p.face(Array.from({ length: 40 }, (_, i) => at(i * 9, 0.002, r)), c);

    // Quilted panels, buttoned at every corner.
    for (let a = -96; a < 96; a += 8) for (let j = 0; j < 7; j += 1) {
      if (a >= -48 && a < 48 && j > 1 && j < 6) continue;
      const [v0, v1] = [j * 0.42, (j + 1) * 0.42];
      const heart = at(a + 4, (v0 + v1) / 2, R - 0.12);
      const corners = [at(a, v1), at(a + 8, v1), at(a + 8, v0), at(a, v0)];
      corners.forEach((corner, i) => p.face([corner, corners[(i + 1) % 4], heart], mix(plum, i === 0 ? '#ffffff' : '#000000', [0.13, 0.12, 0.26, 0][i])));
    }
    for (let a = -96; a <= 96; a += 8) for (let j = 1; j < 7; j += 1) { if (a > -48 && a < 48 && j > 1 && j < 6) continue; const [x, y] = p.at(...at(a, j * 0.42, R - 0.02)); if (x > -10 && x < 1610) p.circle(x, y, 3, '#d8a878').circle(x - 0.8, y - 0.8, 1.1, '#fff0d0'); }

    // The wide window. Its shutters are still down over the hull.
    p.face(band(-50, 50, 0.82, 2.64, R - 0.04), '#c8a27a', { normal: [0, 0, -1] });
    const pane = trace(p, band(-45.5, 45.5, 0.94, 2.52, R - 0.05), true);
    p.clip(pane, () => {
      sky(p, 330, 250, 940, 340, { count: 150 });
      world(p, 520, 300, 96);
      ice(p, 340, awake ? 366 : 400, 920, { bow: 24, spread: 60, count: 90, size: 22 });
      if (awake) {
        // The hull runs away beneath the glass, covered in small living lights.
        const edge = (x) => 474 - Math.sin(((x - 340) / 920) * Math.PI) * 62;
        const back = Array.from({ length: 24 }, (_, i) => `${340 + i * 40} ${edge(340 + i * 40).toFixed(1)}`).join('L');
        p.path(`M${back}L1260 620L340 620Z`, p.linear([['#6a7a94', 0], ['#2e3850', 0.4], ['#161c2c', 1]])).line(`M${back}`, '#c8dcf0', 2.4);
        for (let i = 0; i < 9; i += 1) p.line(`M${420 + i * 95} ${edge(420 + i * 95).toFixed(1)}L${360 + i * 110} 620`, '#0e1422', 1.6);
        for (const y of [30, 72]) p.line(`M340 ${474 + y}Q800 ${350 + y * 1.25} 1260 ${474 + y}`, '#0e1422', 1.4);
        const crowd = Array.from({ length: 88 }, () => { const x = p.random(366, 1234); const down = p.random(-3, 96); return { x, y: edge(x) + down, r: p.random(4.5, 8) * (0.7 + down / 90) }; });
        crowd.sort((a, b) => a.y - b.y).forEach((one, i) => { lantern(p, one.x, one.y, one.r, { bright: 0.45, ...(see.solved('lullaby') && { tone: LULLABY[i % 4] }) }); if (i % 9 === 0) p.alive('glow', (one.x - 800) / 142, 1.6 - (one.y - 430) / 142, 3.84, 0.24); });
      } else {
        for (let i = 0; i < 9; i += 1) { const y0 = 452 + i * 16; p.path(`M340 ${y0 + 10}Q800 ${y0 - 12} 1260 ${y0 + 10}L1260 ${y0 + 27}Q800 ${y0 + 5} 340 ${y0 + 27}Z`, i % 2 ? '#8a7a84' : '#a4929a').path(`M340 ${y0 + 10}Q800 ${y0 - 12} 1260 ${y0 + 10}`, 'none', { stroke: '#e0ccc4', 'stroke-width': 1.4, opacity: 0.7 }); }
      }
      p.path('M560 250L700 250L560 600L400 600Z', '#fff', { opacity: 0.05 });
    });
    for (const a of [-15, 15]) p.face([round(a - 0.5, 0.92, 0.08), round(a + 0.5, 0.92, 0.08), round(a + 0.5, 2.54, 0.08), round(a - 0.5, 2.54, 0.08)], '#b48e68');
    if (awake) p.spotBox('window', 586, 330, 650, 156);

    // The door, and the alphabet painted for new crew.
    const flatWall = (from, to) => run([at(from, 0)[0], at(from, 0)[2]], [at(to, 0)[0], at(to, 0)[2]]);
    const doorWall = flatWall(-68, -50);
    hatch(p, doorWall, 0.12, 1.08, 2.02, { colour: COPPER, open: true, beyond: SPINE });
    p.spotAround('to:spine', [doorWall(0.02, 0.8), doorWall(1.3, 2.15)]);
    const chart = flatWall(50, 68);
    p.face(rounded(chart, 0.02, 0.98, 1.32, 2.34, 0.08, 0.03), '#e8dcc0', { gain: 1.1 });
    p.face(rounded(chart, 0.07, 1.03, 1.27, 2.29, 0.06, 0.034), '#3a3454');
    [...'ABCDEFGHIKLMNOPQRSTUVWXYZ'].forEach((sign, i) => {
      const [u, v] = [0.15 + (i % 5) * 0.21, 2.03 - Math.floor(i / 5) * 0.235];
      p.face(rounded(chart, u, v, u + 0.18, v + 0.2, 0.03, 0.038), (i + Math.floor(i / 5)) % 2 ? '#c8a27a' : '#e8d4a8');
      letter(p, chart, u, v + 0.01, u + 0.18, v + 0.19, sign === 'I' ? 'I/J' : sign, '#33284a', { size: sign === 'I' ? 0.5 : 0.78, space: 0 });
    });
    p.spotAround('letter-grid', [chart(0, 0.95), chart(1.34, 2.38)]);

    // Pell's note on the glass, turned to face the ice.
    const [nx, ny, ns] = p.at(...round(-31, 1.98, 0.08));
    p.group({ transform: `translate(${nx} ${ny}) rotate(-5) scale(${ns / 100})` }, () => p.rect(-21, -20, 42, 40, '#f4e6a8').path('M-21 20L21 20L21 14Z', '#b8a468').line('M-14 -11L12 -11M-14 -4L15 -4M-14 3L9 3M-14 10L13 10', '#6a5a6a', 2, { opacity: 0.45 }).rect(-9, -24, 18, 7, '#d8e8ec', { opacity: 0.75 }));
    p.spotBox('mirror-note', nx - 38, ny - 36, 76, 72);

    // The long curved desk beneath the window.
    const desk = 3.05;
    p.shadow(band(-52, 52, 0, 0, desk - 0.1), 0.5, 14);
    for (let a = -52; a < 52; a += 8) {
      p.face([at(a, 0, desk), at(a + 8, 0, desk), at(a + 8, 0.8, desk), at(a, 0.8, desk)], '#6a4a40', { normal: [0, 0, -1] });
      for (const [v0, v1] of [[0.08, 0.5], [0.54, 0.72]]) {
        p.face([at(a + 0.6, v0, desk - 0.02), at(a + 7.4, v0, desk - 0.02), at(a + 7.4, v1, desk - 0.02), at(a + 0.6, v1, desk - 0.02)], '#a0745a', { normal: [0, 0, -1] });
        p.line(trace(p, [at(a + 3, (v0 + v1) / 2 + 0.03, desk - 0.05), at(a + 5, (v0 + v1) / 2 + 0.03, desk - 0.05)]), '#f0cfa0', 3.4);
      }
    }
    const top = [];
    for (let a = -52; a <= 52; a += 4) top.push(at(a, 0.8, desk - 0.08));
    for (let a = 52; a >= -52; a -= 4) top.push(at(a, 0.8, desk + 0.72));
    p.face(top, '#b88a62', { shine: 0.4 });
    p.line(trace(p, top.slice(0, 27)), '#f0cfa0', 2);
    const on = (deg, r = desk + 0.3, y0 = 0.8) => at(deg, y0, r);

    // A printer feeding out paper, with groups of pulses along it.
    const printer = on(-32);
    p.box({ x: printer[0], y: 0.8, z: printer[2], w: 0.66, d: 0.4, h: 0.3, colour: '#d8cbb0', yaw: -18, shine: 0.3 });
    p.sprite(printer[0] + 0.02, 1.02, printer[2] - 0.24, () => {
      p.path('M-24 -8L24 -4L24 0L-24 -4Z', '#2a222c').path('M-20 -4L20 -1C24 14 18 30 26 44L-16 40C-22 26 -16 12 -20 -4Z', '#f6f0dc').path('M18 -1C22 14 16 30 24 44L26 44C18 30 24 14 20 -1Z', '#a89c88');
      // The six frames just as they arrived: a first group, then a second.
      [[1, 5], [3, 1], [1, 4], [1, 1], [4, 2], [1, 3]].forEach((groups, row) => groups.forEach((count, half) => { for (let i = 0; i < count; i += 1) p.circle(-13 + half * 17 + i * 3.7, 4 + row * 6.4, 1.4, '#3a2a4a'); }));
      p.circle(27, -16, 3, '#ffb44e');
    });
    p.spot('pulses', printer[0], 0.5, printer[2] - 0.2, 0.84, 0.74);

    // The receiver: six frames, over and over.
    const centre = on(0);
    p.box({ x: 0, y: 0.8, z: centre[2], w: 1.0, d: 0.42, h: 0.5, colour: '#8a5e48', shine: 0.4 });
    const set = run([-0.5, centre[2] - 0.21], [0.5, centre[2] - 0.21]);
    p.face(rounded(set, 0.04, 0.84, 0.96, 1.26, 0.06, 0.01), '#e0d0ae');
    p.face(rounded(set, 0.09, 0.9, 0.62, 1.21, 0.07, 0.016), p.radial([['#2c5a5a', 0], ['#0e2228', 1]]));
    for (let i = 0; i < 6; i += 1) { const [x, y, s] = p.at(...set(0.15 + i * 0.082, 1.05, 0.02)); p.circle(x, y, s * 0.022, see.solved('signal') ? '#ffe2a0' : '#9fe8d8').glow(x, y, 16, 16, '#9fe8d8', 0.7); }
    p.face(disc(set, 0.79, 1.1, 0.1, 0.016), '#4a3450').face(disc(set, 0.79, 1.1, 0.075, 0.03), '#d8b078', { shine: 0.6 }).line(trace(p, [set(0.79, 1.1, 0.035), set(0.83, 1.16, 0.035)]), '#4a3450', 3);
    for (const u of [0.7, 0.79, 0.88]) p.face(disc(set, u, 0.93, 0.022, 0.02), COPPER);
    p.spotAround('signal', [set(-0.02, 0.8), set(1.02, 1.32)]);
    p.alive('glow', 0, 1.05, centre[2] - 0.2, 0.4);

    // Six keys for the hull lamps. They stay dark until there is someone to talk to.
    const lamps = on(27);
    const ready = awake || see.solved('lullaby');
    p.box({ x: lamps[0], y: 0.8, z: lamps[2], w: 0.94, d: 0.42, h: 0.2, colour: '#4a3a5c', yaw: 14, shine: 0.3 });
    p.sprite(lamps[0] - 0.02, 1.0, lamps[2] - 0.05, () => {
      ['#5fa4f4', '#ffc648', '#6cc47c', '#f48aa8', '#a98af0', '#fbf6ec'].forEach((c, i) => {
        const x = -37 + i * 14.6;
        const tone = ready ? c : '#6c6478';
        p.path(`M${x - 5.6} ${2 + i * 0.5}L${x - 5.6} -7C${x - 5.6} -16 ${x + 5.6} -16 ${x + 5.6} -7L${x + 5.6} ${2 + i * 0.5}Z`, p.linear([[mix(tone, '#fff', 0.5), 0], [tone, 0.5], [mix(tone, '#000', 0.45), 1]], 0, 0, 1, 0));
        if (ready) p.glow(x, -7, 13, 15, c, 0.55);
      });
    });
    p.spot('lullaby', lamps[0], 0.76, lamps[2] - 0.2, 1.06, 0.5);

    if (see.shown('recordings')) {
      const rack = on(45, desk + 0.2);
      p.sprite(rack[0], 0.82, rack[2], () => {
        p.path('M-38 0L-34 -34L36 -30L40 5Z', '#5a4036');
        for (let i = 0; i < 5; i += 1) { const [x, y] = [-24 + (i % 3) * 23 + Math.floor(i / 3) * 11, -22 + Math.floor(i / 3) * 14]; p.circle(x, y, 9, '#d8cbb0').circle(x, y, 6.4, '#4a3038').circle(x, y, 2.4, '#e8d8b0').line(`M${x} ${y - 6}L${x} ${y + 6}`, '#8a6a58', 0.8); }
      });
      p.spot('recordings', rack[0], 0.72, rack[2], 0.86, 0.5);
    }
    for (const a of [-15, 14]) { // Paper cups and a small lamp: people sit here for hours.
      const cup = on(a, desk + 0.12);
      p.lathe(...cup, [[0.03, 0], [0.04, 0.1]], '#e8dcc4', { open: true, inside: '#3a2018' });
    }

    // A deep chair with headphones on the arm, facing the ice.
    const [cx, cz] = [-1.95, -0.3];
    p.footprint(cx, cz, 1.3, 1.1, 0.75, 16);
    p.sprite(cx, 0, cz, () => {
      const cloth = p.linear([['#d08a58', 0], ['#a85c3c', 0.45], ['#52282a', 1]], 0, 0, 1, 0.3);
      p.path('M-12 0L-8 -22L8 -22L12 0Z', '#3a323c').ellipse(0, 0, 34, 6, '#2a242e');
      p.path('M-50 -20C-60 -46 -56 -82 -44 -112C-34 -138 34 -138 44 -112C56 -82 60 -46 50 -20C30 -12 -30 -12 -50 -20Z', cloth);
      p.path('M22 -130C34 -128 40 -122 44 -112C56 -82 60 -46 50 -20C42 -17 34 -15 26 -14C40 -60 38 -104 22 -130Z', '#2a1420', { opacity: 0.45 }).line('M-44 -112C-34 -138 34 -138 44 -112', '#f0c08c', 2);
      for (const y of [-104, -78, -52]) p.line(`M-46 ${y}Q0 ${y + 9} 48 ${y}`, '#7a3c2c', 1.6);
      // A knitted blanket over the back.
      p.path('M-34 -128C-20 -134 6 -134 14 -131L18 -76C2 -70 -24 -70 -40 -78Z', '#c8bea0').path('M-36 -112L15 -114M-38 -96L16 -99M-39 -84L17 -86', 'none', { stroke: '#5a8a8a', 'stroke-width': 4 });
      for (let i = 0; i < 9; i += 1) p.line(`M${-38 + i * 6.6} -74L${-39 + i * 6.8} -66`, '#c8bea0', 1.6);
    });
    p.sprite(cx + 0.5, 0.62, cz - 0.1, () => p.line('M-12 4C-14 -14 12 -16 13 2', '#2a2430', 4).ellipse(-12, 6, 5.5, 7.5, '#3a323e').ellipse(13, 4, 5.5, 7.5, '#3a323e').ellipse(-13, 6, 3, 5, '#d8a070').line('M13 11C16 26 4 30 8 44', '#2a2430', 1.8));
    // Cushions, for the long watches.
    p.footprint(1.7, 0.45, 1.5, 0.8, 0.65, 14);
    for (const [x, z, y, turned, c] of [[1.95, 0.6, 0.02, -14, '#4f868c'], [1.45, 0.45, 0, 7, '#d8984c']]) p.sprite(x, y, z, () => {
      p.path('M-29 0Q-24 -24 -30 -47Q0 -56 30 -47Q24 -24 29 0Q0 6 -29 0Z', p.linear([[mix(c, '#fff', 0.35), 0], [c, 0.45], [mix(c, '#1a0c20', 0.6), 1]], 0, 0, 1, 1), { stroke: mix(c, '#1a0c20', 0.5), 'stroke-width': 1.2 });
      for (const at of [-14, 0, 14]) p.line(`M${at * 1.05} -50Q${at * 0.8} -24 ${at} 2`, mix(c, '#fff', 0.4), 1.8, { opacity: 0.6 });
    }, { turned });
    p.glow(800, 400, 640, 300, awake ? '#ffe6c4' : '#9cc4f0', 0.24);
    p.vignette('#080612', 0.92, 0.5, 0.5);
  },
};

// ---- The Bridge: two empty chairs and a great curve of dark glass ----

const bridge = {
  focus: 0.5,
  camera: {
    seed: 27,
    eye: [0, 1.78, -3.8],
    focal: 1000,
    horizon: 400,
    ambient: '#2b3852',
    lights: [
      { at: [0, 1.4, 1.4], colour: '#a8e4ee', power: 1.1, reach: 1.7 },
      { at: [-2.9, 2.3, 0.6], colour: '#ffbe7c', power: 1.25, reach: 1.6 },
      { at: [2.9, 2.3, 0.6], colour: '#ffbe7c', power: 1.25, reach: 1.6 },
      { at: [0, 2.6, -2.4], colour: '#c0b4c8', power: 0.7, reach: 2.6 },
    ],
  },
  paint(p, see) {
    const course = see.solved('course');
    const away = see.solved('departure');
    const [R, mid] = [4.7, 0];
    const at = (deg, y, r = R) => [Math.sin((deg * Math.PI) / 180) * r, y, mid + Math.cos((deg * Math.PI) / 180) * r];
    const band = (from, to, v0, v1, r = R, step = 4) => {
      const points = [];
      for (let a = from; a < to + 0.01; a += step) points.push(at(Math.min(a, to), v1, r));
      for (let a = to; a > from - 0.01; a -= step) points.push(at(Math.max(a, from), v0, r));
      return points;
    };
    const skin = '#7588a4';
    // A ribbed ceiling with one ring of warm light.
    p.face(Array.from({ length: 40 }, (_, i) => at(i * 9, 3.3, 5.4)), '#3c4a66');
    for (let a = -84; a < 90; a += 12) p.face([at(a - 5.6, 3.29, 4.7), at(a + 5.6, 3.29, 4.7), at(a + 5.4, 3.29, 2.75), at(a - 5.4, 3.29, 2.75)], mix('#5a6c8c', (a / 12) % 2 ? '#000' : '#fff', 0.06));
    p.face(band(-90, 90, 3.28, 3.28, 2.7, 6).slice(0, 31).concat(Array.from({ length: 31 }, (_, i) => at(90 - i * 6, 3.28, 2.45))), '#ffe4b4', { flat: true });
    for (const [x, y, rx, ry] of [[800, 170, 420, 90], [480, 110, 300, 110], [1120, 110, 300, 110]]) p.glow(x, y, rx, ry, '#ffd9a0', 0.4);
    for (const [r, c] of [[4.7, '#3a4252'], [3.9, '#566072'], [3.75, '#3e4759'], [2.5, '#a8703e'], [2.42, '#4a5468']]) p.face(Array.from({ length: 40 }, (_, i) => at(i * 9, 0.002, r)), c, { shine: 0.5 });
    for (let a = -90; a < 90; a += 7.5) p.face([at(a, 0), at(a + 7.4, 0), at(a + 7.4, 3.3), at(a, 3.3)], mix(skin, (a / 7.5) % 2 ? '#000' : '#fff', 0.07));

    // Everything outside.
    p.face(band(-51, 51, 0.78, 3.16, R - 0.03), '#c4b28e', { normal: [0, 0, -1] });
    p.clip(trace(p, band(-49, 49, 0.88, 3.06, R - 0.04), true), () => {
      sky(p, 200, 180, 1200, 420, { count: 260 });
      if (away) {
        // Under way: the sail stands open and one star lies dead ahead.
        p.glow(1010, 300, 210, 160, '#8fbcff', 0.9).circle(1010, 300, 9, '#fff').line('M930 300L1090 300M1010 236L1010 364', '#e8f2ff', 1.4, { opacity: 0.8 });
        ice(p, 180, 500, 620, { bow: 14, spread: 60, count: 60, size: 16 });
        p.path('M800 560L420 210C620 150 980 150 1180 210Z', p.linear([['#fff6dc', 0, 0.5], ['#d8b0a0', 0.5, 0.32], ['#8aa8d8', 1, 0.12]])).line('M800 560L420 210M800 560L560 180M800 560L720 168M800 560L880 168M800 560L1040 180M800 560L1180 210', '#fff4dc', 1.2, { opacity: 0.6 });
        for (let i = 0; i < 40; i += 1) { const t = p.random(); p.circle(240 + t * 420, 470 - t * 60 + p.random(-40, 30), p.random(1.6, 4), '#fff0d0', { opacity: 0.9 }); }
      } else {
        world(p, 1130, 540, 230);
        ice(p, 180, 440, 1240, { bow: 54, spread: 84, count: 130, size: 28 });
      }
      p.path('M330 180L520 180L330 600L180 600Z', '#fff', { opacity: 0.045 }).path('M560 180L600 180L410 600L370 600Z', '#fff', { opacity: 0.04 });
      // The bow of the ship, just visible over the sill.
      p.path('M560 600C640 532 960 532 1040 600Z', p.linear([['#8a94a4', 0], ['#2c3444', 1]])).line('M560 598C640 532 960 532 1040 598', '#d8e4ee', 2);
    });
    for (const a of [-29.4, -9.8, 9.8, 29.4]) p.face([at(a - 0.6, 0.86, R - 0.1), at(a + 0.6, 0.86, R - 0.1), at(a + 0.6, 3.08, R - 0.1), at(a - 0.6, 3.08, R - 0.1)], '#b4a280');

    const doorWall = run([at(52, 0)[0], at(52, 0)[2]], [at(66, 0)[0], at(66, 0)[2]]);
    hatch(p, doorWall, 0.05, 1.02, 2.05, { colour: COPPER, open: true, beyond: SPINE });
    p.spotAround('to:spine', [doorWall(-0.05, 0.7), doorWall(1.15, 2.2)]);
    // On the other side, a locker with a jersey hanging from it.
    const locker = run([at(-66, 0)[0], at(-66, 0)[2]], [at(-52, 0)[0], at(-52, 0)[2]]);
    plate(p, locker, 0.1, 0.2, 1.05, 2.3, '#6a7484', { r: 0.06 });
    p.sprite(...locker(0.62, 1.86, 0.1), () => p.path('M-6 0L-24 10L-30 52L-20 54L-18 26L-19 72L19 72L18 26L20 54L30 52L24 10L6 0C3 5 -3 5 -6 0Z', '#b8543a').path('M3 3L6 0L24 10L30 52L20 54L18 26L19 72L4 72Z', '#6a2a2a').line('M-18 40L18 40M-18 46L18 46', '#f0d8a8', 2.4));

    // The console that runs beneath the glass.
    const r = 3.55;
    for (let a = -56; a < 56; a += 8) p.face([at(a, 0, r), at(a + 8, 0, r), at(a + 8, 0.72, r), at(a, 0.72, r)], a % 16 ? '#5c6676' : '#667082', { normal: [0, 0, -1] });
    const top = [];
    for (let a = -56; a <= 56; a += 4) top.push(at(a, 0.72, r));
    for (let a = 56; a >= -56; a -= 4) top.push(at(a, 0.9, r + 0.7));
    p.face(top, '#a49a86', { shine: 0.4 });
    for (let a = -52; a <= 52; a += 4.4) {
      const [x, y, s] = p.at(...at(a, 0.78, r + 0.2));
      const kind = Math.floor(p.random(0, 4));
      if (kind === 0) p.ellipse(x, y, s * 0.07, s * 0.035, '#1c2838', { stroke: '#d8ccaa', 'stroke-width': 1.6 }).line(`M${x} ${y}L${x + s * 0.03} ${y - s * 0.02}`, '#ffb44e', 1.6);
      else if (kind === 1) for (let i = -1; i < 2; i += 1) p.rect(x + i * s * 0.045 - 3, y - 4, 6, 7, ['#ffc870', '#7fc8d0', '#d8653a'][i + 1], { rx: 1.5 });
      else p.line(`M${x - s * 0.06} ${y}L${x + s * 0.06} ${y}M${x - s * 0.05} ${y - 7}L${x + s * 0.05} ${y - 7}`, kind === 2 ? '#4a5264' : '#7a6a54', 3);
    }

    // The chart table. The stars hang over it, all of them the same pale white.
    const [tx, tz] = [0, 1.35];
    p.footprint(tx, tz, 2, 1.5, 0.7, 16);
    p.lathe(tx, 0, tz, [[0.42, 0], [0.36, 0.1], [0.3, 0.5], [0.82, 0.72], [0.9, 0.78]], '#7c8494', { shine: 0.5, smooth: false });
    const [sx, sy, s] = p.at(tx, 0.79, tz);
    p.ellipse(sx, sy, s * 0.8, s * 0.155, p.radial([['#e8fcff', 0], ['#6cc4d4', 0.5], ['#1c4454', 1]])).glow(sx, sy - 30, s * 1.4, s * 0.8, '#8fe0ec', 0.6);
    // A pane of dark glass stands over the table to hold it.
    const [w, h] = [s * 1.42, s * 1.24];
    p.path(`M${sx - w} ${sy - s * 0.12 - h}Q${sx} ${sy - s * 0.04 - h} ${sx + w} ${sy - s * 0.12 - h}L${sx + w * 0.96} ${sy - s * 0.14}Q${sx} ${sy + s * 0.02} ${sx - w * 0.96} ${sy - s * 0.14}Z`, p.linear([['#061a26', 0, 0.86], ['#0c3444', 0.7, 0.8], ['#2a7486', 1, 0.7]]), { stroke: '#a8ecf4', 'stroke-width': 2.4 });
    for (let i = 1; i < 8; i += 1) p.line(`M${sx - w + (i * w) / 4} ${sy - s * 0.09 - h}L${sx - w * 0.96 + (i * w * 0.96) / 4} ${sy - s * 0.1}`, '#8fdcea', 0.8, { opacity: 0.2 });
    p.beam([[sx - s * 0.7, sy], [sx + s * 0.7, sy], [sx + s * 1.25, sy - s * 1.05], [sx - s * 1.25, sy - s * 1.05]], '#8fdcea', 0.16, 16);
    const nodes = { perdita: [40, 150], lamplighter: [130, 60], ember: [170, 190], nan: [260, 40], thistle: [285, 145], sisters: [380, 230], saltglass: [410, 95], harbour: [540, 150] };
    const spot = (id) => [sx + ((nodes[id][0] - 290) / 250) * s * 1.2, sy - s * 1.32 + (nodes[id][1] / 250) * s * 1.1];
    const line = (a, b) => `M${spot(a).map((part) => part.toFixed(1)).join(' ')}L${spot(b).map((part) => part.toFixed(1)).join(' ')}`;
    for (const [a, b] of [['perdita', 'lamplighter'], ['perdita', 'ember'], ['perdita', 'thistle'], ['lamplighter', 'thistle'], ['lamplighter', 'nan'], ['ember', 'thistle'], ['nan', 'thistle'], ['nan', 'saltglass'], ['thistle', 'saltglass'], ['thistle', 'sisters'], ['saltglass', 'harbour'], ['sisters', 'harbour']]) p.line(line(a, b), '#a8ecf4', 2, { opacity: 0.85, 'stroke-dasharray': '6 5' });
    if (course) for (const [a, b] of [['perdita', 'lamplighter'], ['lamplighter', 'thistle'], ['thistle', 'saltglass'], ['saltglass', 'harbour']]) p.line(line(a, b), '#ffffff', 7, { opacity: 0.35 }).line(line(a, b), '#fff4d8', 3);
    for (const id of Object.keys(nodes)) { const [x, y] = spot(id); p.glow(x, y, 26, 26, '#e8f8ff', 0.9).circle(x, y, id === 'nan' ? 7 : 5, '#ffffff'); }
    for (let i = 0; i < 50; i += 1) p.circle(sx + p.random(-1.3, 1.3) * s, sy - p.random(0.2, 1.25) * s, p.random(0.5, 1.4), '#d8f8ff', { opacity: p.random(0.2, 0.7) });
    p.spotBox('course', sx - w, sy - s * 0.1 - h, w * 2, h + s * 0.16);
    p.alive('glow', 0, 1.2, 1.35, 1.2);

    // Two chairs, turned to the stars. Someone has left a scarf.
    for (const [x, side] of [[-1.72, -1], [1.72, 1]]) {
      p.footprint(x, -0.1, 1, 0.9, 0.75, 13);
      p.sprite(x, 0, -0.1, () => {
        p.path('M-9 0L-6 -34L6 -34L9 0Z', '#2a303c').ellipse(0, 0, 30, 5.6, '#1c222e');
        for (const arm of [-1, 1]) p.path(`M${arm * 30} -62C${arm * 48} -64 ${arm * 48} -50 ${arm * 44} -44L${arm * 30} -44Z`, arm < 0 ? '#c8b896' : '#6a6058');
        p.path('M-36 -34C-42 -60 -38 -96 -30 -124C-24 -142 24 -142 30 -124C38 -96 42 -60 36 -34C20 -28 -20 -28 -36 -34Z', p.linear([['#e8dcc0', 0], ['#b8a684', 0.45], ['#4a4450', 1]], 0, 0, 1, 0.25));
        p.path('M-26 -44C-31 -66 -28 -92 -22 -116C-14 -124 14 -124 22 -116C28 -92 31 -66 26 -44C12 -40 -12 -40 -26 -44Z', '#8a4a34').path('M8 -122C16 -121 20 -119 22 -116C28 -92 31 -66 26 -44C20 -42 14 -41 8 -41C18 -68 18 -98 8 -122Z', '#3a1c20', { opacity: 0.6 });
        for (const y of [-102, -84, -66]) p.line(`M-25 ${y}Q0 ${y + 5} 25 ${y}`, '#5a2a24', 1.6);
        if (side > 0) p.path('M-26 -128C-10 -120 14 -122 28 -132L32 -122C16 -110 -12 -110 -30 -120Z', '#e0a83c').path('M14 -118L26 -122L30 -72L18 -70Z', '#c8902c').line('M19 -84L29 -86M18.6 -78L29.4 -80', '#8a5a1c', 2);
      });
    }

    // Pell's catalogue on the left, and the sail manual open on the right.
    for (const x of [-2.9, 2.9]) { p.footprint(x, 0.7, 0.9, 0.7, 0.6, 10); p.lathe(x, 0, 0.7, [[0.24, 0], [0.06, 0.08], [0.06, 0.8]], '#6a7484', { shine: 0.4 }); p.face([[x - 0.42, 1.06, 0.95], [x + 0.42, 1.06, 0.95], [x + 0.42, 0.84, 0.45], [x - 0.42, 0.84, 0.45]], '#b89a6c'); }
    const lectern = (x) => (u, t) => [x + u, 0.86 + t * 0.215, 0.47 + t * 0.48];
    const left = lectern(-2.9);
    p.face([left(-0.3, 0.05), left(0.28, 0.05), left(0.28, 0.92), left(-0.3, 0.92)], '#1f3a5a', { gain: 1.4 });
    p.face([left(-0.24, 0.05), left(-0.2, 0.05), left(-0.2, 0.92), left(-0.24, 0.92)], '#c8a050');
    p.sprite(...left(0.02, 0.5), () => { p.path('M0 -13L3 -4L12 -3L5 3L7 12L0 7L-7 12L-5 3L-12 -3L-3 -4Z', '#f4e6bc'); for (const [x, y] of [[-14, -10], [15, 8], [13, -12]]) p.circle(x, y, 1.5, '#f4e6bc'); });
    p.spotAround('catalogue', [left(-0.4, 0), left(0.3, 0), left(0.3, 1)], 6);
    const right = lectern(2.9);
    for (const side of [0, 1]) p.face([right(-0.36 + side * 0.37, 0.08), right(-0.01 + side * 0.37, 0.08), right(-0.01 + side * 0.36, 0.9), right(-0.35 + side * 0.36, 0.9)], side ? '#f6ecd2' : '#e8dcbe', { gain: 1.25 });
    p.sprite(...right(-0.18, 0.5), () => p.path('M0 -12L12 8L-12 8Z', '#d8d4c4', { stroke: '#5a6a8a', 'stroke-width': 1.6 }).line('M0 -12L0 12', '#5a6a8a', 1.4));
    p.sprite(...right(0.19, 0.5), () => p.line('M-12 -10L4 -10', '#c8402e', 3).line('M-12 -4L12 -4M-12 1L11 1M-12 6L8 6M-12 11L10 11', '#6a5a60', 1.3));
    p.spotAround('sail-manual', [right(-0.34, 0), right(0.4, 0), right(0.4, 1)], 6);

    // Six levers for leaving. The cover stays shut until it is time.
    const ready = see.ready('departure') || away;
    p.footprint(0, -0.9, 1.5, 0.8, 0.7, 12);
    p.box({ x: 0, z: -0.85, w: 1.2, d: 0.5, h: 0.58, colour: '#7a88a0' });
    plate(p, run([-0.6, -1.1], [0.6, -1.1]), 0.08, 0.3, 1.12, 0.52, '#8a98b0', { r: 0.04, out: 0.01 });
    const slope = (u, t) => [-0.62 + u, 0.58 + t * 0.16, -1.1 + t * 0.55];
    p.face([slope(0, 0), slope(1.24, 0), slope(1.24, 1), slope(0, 1)], ready ? '#c8b892' : '#8a909c', { shine: 0.4 });
    if (ready) {
      for (let i = 0; i < 6; i += 1) {
        const u = 0.14 + i * 0.192;
        p.face([slope(u - 0.025, 0.16), slope(u + 0.025, 0.16), slope(u + 0.025, 0.84), slope(u - 0.025, 0.84)], '#1e2430');
        const [x, y, size] = p.at(...slope(u, away ? 0.74 : 0.3));
        p.line(`M${x} ${y}L${x} ${y - size * 0.1}`, '#d8dee6', 6).circle(x, y - size * 0.12, size * 0.034, p.radial([['#ffe9c0', 0], ['#d8743a', 0.5], ['#6a2a18', 1]], 0.4, 0.34, 0.7));
      }
      p.spotAround('departure', [slope(-0.02, 0), slope(1.26, 0), slope(1.26, 1), slope(0.2, 1.5)]);
    } else {
      p.face([slope(0.06, 0.1), slope(1.18, 0.1), slope(1.18, 0.9), slope(0.06, 0.9)], '#5a6474', { shine: 0.5 });
      // Shut for so long that people have started leaving their tea on it.
      p.line(trace(p, [slope(0.5, 0.2), slope(0.74, 0.2)]), '#c8ced6', 6);
      for (const [u, c, inside] of [[0.28, '#e0a83c', '#3a2018'], [0.98, '#4f8a94', '#1c2430']]) p.lathe(...slope(u, 0.6), [[0.05, 0], [0.055, 0.03], [0.055, 0.12]], c, { open: true, inside, shine: 0.6 });
      p.face([slope(0.42, 0.42), slope(0.74, 0.46), slope(0.72, 0.84), slope(0.44, 0.8)], '#ece2c8', { gain: 1.2 });
      for (let i = 0; i < 3; i += 1) p.line(trace(p, [slope(0.47, 0.54 + i * 0.09), slope(0.66, 0.56 + i * 0.09)]), '#8a8498', 1.4);
    }
    p.vignette('#04060e', 0.92, 0.5, 0.48);
  },
};

export default { cryo, spine, garden, workshop, listening, bridge };
