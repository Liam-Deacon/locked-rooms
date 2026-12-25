// The cast, drawn as Art Deco posters: flat planes of light and shade. A head is
// drawn once and used twice, large in a portrait and small in a room.
//
// Heads are 100 units tall with the bridge of the nose at [0, 0]. The light
// comes from the left unless a portrait is flipped.
import { curve, mix } from './kit.js';

const FACES = {
  // Half outlines from the temple to the chin, mirrored to make a face.
  oval: [[33, -30], [34, -8], [32, 10], [25, 28], [13, 41], [0, 46]],
  soft: [[34, -28], [35, -6], [34, 12], [28, 29], [14, 41], [0, 44]],
  square: [[34, -30], [35, -6], [34, 14], [29, 32], [16, 43], [0, 46]],
  long: [[31, -32], [31, -8], [29, 14], [23, 33], [12, 47], [0, 52]],
  round: [[37, -26], [39, -4], [39, 14], [33, 31], [17, 42], [0, 45]],
};

function outlineOf(shape) {
  const right = FACES[shape];
  const left = right.slice(0, -1).map(([x, y]) => [-x, y]).reverse();
  return curve([[0, -52], [22, -47], ...right, ...left, [-22, -47]], true);
}

function eye(p, x, side, look) {
  const { iris = '#3c5a5e', lid = '#5a3324', lash = 1.6, open = 1, liner = false } = look;
  const w = 8.4;
  const top = 4.6 * open;
  p.path(`M${x - w} 0Q${x - 2 * side} ${-top * 1.7} ${x + w} ${-0.8}Q${x + side} ${3.9 * open} ${x - w} 0Z`, '#e9e0d2');
  p.clip(`M${x - w} 0Q${x - 2 * side} ${-top * 1.7} ${x + w} ${-0.8}Q${x + side} ${3.9 * open} ${x - w} 0Z`, () => {
    p.circle(x + 0.8, -0.8, 4.1, iris).circle(x + 0.8, -0.8, 2, '#14100f').circle(x - 0.7, -2.4, 1.1, '#fffdf4');
    p.rect(x - w, -8, w * 2, 5.2, '#2a1512', { opacity: 0.35 });
  });
  p.line(`M${x - w - (side < 0 ? 1.5 : 0)} ${side < 0 ? -0.8 : 0}Q${x - 2 * side} ${-top * 1.8} ${x + w + (side > 0 ? 1.5 : 0)} ${-1}`, liner ? '#120b0c' : lid, lash + (liner ? 0.9 : 0));
  p.line(`M${x - w + 1} -5.4Q${x} ${-top * 1.7 - 4.4} ${x + w - 0.5} -5.6`, lid, 0.7, { opacity: 0.55 });
}

// look: { shape, skin, hair, iris, brow, lips, age, glasses, moustache, beard, … }
export function head(p, look) {
  const { shape = 'oval', skin = '#dba982', lips = '#a8584a', brow = '#3a2418', age = 0, stubble = 0, blush = 0 } = look;
  const shade = mix(skin, '#4a1f2e', 0.52);
  const deep = mix(skin, '#2a0f1e', 0.72);
  const light = mix(skin, '#fff0d2', 0.42);
  const face = outlineOf(shape);

  // Ears, then the lit plane, then the shaded side of the face.
  p.path('M-33 -4C-41 -10 -42 6 -36 14C-33 17 -31 12 -31 8Z', mix(skin, '#8a3a2a', 0.18));
  p.path('M33 -4C41 -10 42 6 36 14C33 17 31 12 31 8Z', shade);
  p.path(face, p.linear([[light, 0], [skin, 0.45], [mix(skin, shade, 0.5), 1]], 0, 0.2, 1, 0.6));
  p.clip(face, () => {
    p.path('M3 -54L40 -54L40 60L-2 60C4 50 3 44 1 40C6 36 5 32 3 29C6 26 5 22 3 19C10 18 10 13 8 9C5 2 4 -4 5 -9C3 -20 4 -36 3 -54Z', shade, { opacity: 0.62 });
    p.path('M24 -60C44 -30 40 20 14 60L50 60L50 -60Z', deep, { opacity: 0.4 });
    p.path('M-32 14C-22 22 -20 32 -14 44L-40 50Z', shade, { opacity: 0.22 });
    if (blush) p.ellipse(-21, 14, 11, 7, '#d8604e', { opacity: blush, filter: p.blur(3) }).ellipse(20, 14, 10, 7, '#b04040', { opacity: blush, filter: p.blur(3) });
    // Sockets.
    p.ellipse(-14, -3, 13, 8, shade, { opacity: 0.42, filter: p.blur(2.4) }).ellipse(15, -3, 13, 8, deep, { opacity: 0.4, filter: p.blur(2.4) });
    if (stubble) p.path('M-36 16C-20 20 -14 20 0 18C14 20 22 20 36 14L30 60L-30 60Z', brow, { opacity: stubble, filter: p.blur(2.5) });
  });

  eye(p, -14.5, -1, look);
  eye(p, 14.5, 1, { ...look, lid: mix(look.lid ?? '#5a3324', '#000', 0.2) });

  // Brows, nose and mouth.
  const lift = look.lift ?? 0;
  const heavy = look.heavy ?? 2.6;
  p.path(`M-25 ${-11 - lift * 0.3}Q-16 ${-17 - lift} -5 ${-12 + lift * 0.2}Q-15 ${-17 - lift + heavy} -25 ${-11 - lift * 0.3}Z`, brow, { stroke: brow, 'stroke-width': heavy * 0.42, 'stroke-linejoin': 'round' });
  p.path(`M25 ${-11 - lift * 0.3}Q16 ${-17 - lift} 6 ${-12 + lift * 0.2}Q15 ${-17 - lift + heavy} 25 ${-11 - lift * 0.3}Z`, mix(brow, '#000', 0.3), { stroke: mix(brow, '#000', 0.3), 'stroke-width': heavy * 0.42, 'stroke-linejoin': 'round' });
  const nose = look.nose ?? 0;
  p.path(`M-1.5 -8L1.5 -8C2 0 ${2.5 + nose} 8 ${3 + nose} 13L${-3 - nose * 0.4} 14C-3 6 -2 0 -1.5 -8Z`, light, { opacity: 0.6 });
  p.path(`M${-6 - nose * 0.6} 16Q-5 18.6 -1 18.4Q3 19.4 7 ${17.6}Q${9 + nose} 14 ${6 + nose} 10Q8 16 2 17.4Q-3 17.6 ${-6 - nose * 0.6} 16Z`, deep, { opacity: 0.75 });
  const smile = look.smile ?? 0;
  const wide = look.mouth ?? 10;
  p.path(`M${-wide} ${28 - smile}Q-4 25 0 26.6Q4 25 ${wide} ${28 - smile}Q4 ${29.6 + smile * 0.3} 0 ${29.4 + smile * 0.4}Q-4 ${29.6 + smile * 0.3} ${-wide} ${28 - smile}Z`, mix(lips, '#2a0a12', 0.24));
  p.path(`M${-wide} ${28 - smile}Q0 ${30.4 + smile} ${wide} ${28 - smile}Q${wide * 0.5} ${35.4 + smile * 0.3} 0 ${35.4 + smile * 0.3}Q${-wide * 0.5} ${35.4 + smile * 0.3} ${-wide} ${28 - smile}Z`, lips);
  p.path(`M-6 ${31.6 + smile * 0.4}Q-2 ${33.4 + smile * 0.4} 1 ${32.2 + smile * 0.4}`, 'none', { stroke: mix(lips, '#fff', 0.45), 'stroke-width': 1.1, 'stroke-linecap': 'round', opacity: 0.7 });
  p.ellipse(1, 38.6, 6, 1.4, deep, { opacity: 0.35 });

  if (age > 0) {
    const ink = { opacity: age * 0.6 };
    p.line('M-11 17Q-18 23 -17 33', deep, 1, ink).line('M12 17Q19 23 18 33', deep, 1, ink);
    p.line('M-22 6Q-14 9.6 -7 6', deep, 0.8, ink).line('M22 6Q14 9.6 7 6', deep, 0.8, ink);
    if (age > 0.6) p.line('M-16 -28Q0 -31 17 -28', deep, 0.8, ink).line('M-13 -34Q0 -37 14 -34', deep, 0.7, ink).line('M-26 -2L-31 -5M-26 1L-31 1', deep, 0.7, ink).line('M26 -2L31 -5', deep, 0.7, ink);
  }

  const whiskers = look.whiskers ?? look.hair ?? brow;
  if (look.moustache === 'pencil') p.line('M-10 24.4Q-5 21.6 0 23.2Q5 21.6 10 24.4', brow, 1.7);
  if (look.moustache === 'walrus') {
    p.path('M0 20C-7 18 -17 23 -21 34C-15 32 -8 34 0 30C8 34 15 32 21 34C17 23 7 18 0 20Z', whiskers);
    p.path('M0 20C7 18 17 23 21 34C15 32 8 34 0 30Z', mix(whiskers, '#3a2a3a', 0.36));
    p.line('M-4 23Q-11 24 -16 31M-2 24Q-7 27 -9 32M4 23Q11 24 16 31', mix(whiskers, '#fff', 0.4), 0.7, { opacity: 0.6 });
  }
  if (look.moustache === 'waxed') {
    p.path('M0 21C-5 19 -11 22 -15 25C-19 27 -23 25 -25 20C-25 29 -14 31 0 27C14 31 25 29 25 20C23 25 19 27 15 25C11 22 5 19 0 21Z', whiskers);
  }
  if (look.beard) {
    p.path('M-32 8C-30 20 -22 23 -14 23C-9 21 -4 22 0 23C4 22 9 21 14 23C22 23 30 20 32 8C36 30 22 60 0 66C-22 60 -36 30 -32 8ZM-9 27Q0 24.6 9 27Q7 36 0 36Q-7 36 -9 27Z', whiskers, { 'fill-rule': 'evenodd' });
    p.path('M2 23C6 22 10 21 14 23C22 23 30 20 32 8C36 30 22 60 0 66Q6 50 4 36Q9 33 9 27Q6 25.4 2 25.4Z', mix(whiskers, '#1a0c18', 0.45), { opacity: 0.8 });
  }
  if (look.glasses) {
    const wire = look.glasses;
    p.circle(-14.5, -1, 11, 'rgba(210,235,240,.12)', { stroke: wire, 'stroke-width': 1.5 }).circle(14.5, -1, 11, 'rgba(210,235,240,.08)', { stroke: wire, 'stroke-width': 1.5 });
    p.line('M-3.6 -2Q0 -5 3.6 -2M-25.5 -2L-33 -5M25.5 -2L33 -5', wire, 1.4);
    p.path('M-21 -6L-14 -9L-19 4Z', '#fff', { opacity: 0.22 });
  }
  if (look.monocle) {
    p.circle(14.5, -1, 11.5, 'rgba(220,240,245,.14)', { stroke: '#e2b75c', 'stroke-width': 1.8 }).line('M25 4Q34 30 24 70', '#c99a44', 0.8);
  }
}

// The hair sits over the face. Each style knows its own shape.
export const HAIR = {
  // Swept up into a soft crown, with a comb.
  upswept(p, c) {
    p.path('M-36 0C-44 -26 -40 -58 -16 -66C-6 -76 14 -76 22 -66C44 -56 44 -24 36 0C36 -14 32 -26 24 -32C10 -36 -12 -36 -24 -31C-32 -26 -35 -14 -36 0Z', c);
    p.path('M6 -74C22 -74 44 -56 36 0C36 -14 32 -26 24 -32C18 -34 12 -35 6 -35Z', mix(c, '#1c1026', 0.45));
    p.line('M-32 -20C-30 -40 -16 -54 2 -56M-28 -26C-22 -42 -8 -48 8 -46M-34 -12C-36 -36 -26 -56 -6 -66M10 -68C26 -62 34 -46 35 -24', mix(c, '#fff', 0.5), 1.3, { opacity: 0.55 });
  },
  // A sleek 1920s bob with a fringe or a side parting.
  bob(p, c, { fringe = false, wave = false } = {}) {
    p.path('M-31 34C-42 26 -45 -10 -40 -30C-34 -58 -12 -64 4 -62C28 -62 42 -44 42 -22C44 0 42 26 32 34C36 14 36 -4 30 -20C14 -24 2 -32 -8 -42C-14 -30 -24 -22 -31 -16C-34 0 -34 18 -31 34Z', c);
    p.path('M4 -62C28 -62 42 -44 42 -22C44 0 42 26 32 34C36 14 36 -4 30 -20C20 -23 10 -28 2 -34Z', mix(c, '#0c0614', 0.42));
    if (fringe) p.path('M-34 -14C-34 -44 -10 -52 4 -51C24 -50 34 -34 33 -14C20 -19 -18 -20 -34 -14Z', c).path('M6 -51C24 -50 34 -34 33 -14C24 -17 14 -18.4 6 -18.6Z', mix(c, '#0c0614', 0.4));
    p.line('M-37 -22C-32 -44 -18 -54 0 -55M-38 -8C-40 -30 -30 -48 -14 -56', mix(c, '#fff', 0.5), 1.6, { opacity: 0.5 });
    if (wave) p.line('M-38 -10Q-32 -6 -36 2Q-40 10 -34 16Q-30 22 -34 30M-34 -32Q-22 -34 -16 -44M36 -12Q32 -4 37 4Q40 12 35 18', mix(c, '#fff', 0.35), 1.8, { opacity: 0.55 });
  },
  // Brushed flat with a parting.
  slick(p, c, { grey = null } = {}) {
    p.path('M-35 -4C-41 -30 -34 -56 -10 -60C12 -64 36 -56 37 -26C38 -18 37 -10 35 -4C34 -14 32 -22 28 -28C10 -30 -6 -36 -15 -43C-20 -34 -28 -28 -31 -22C-34 -16 -34 -10 -35 -4Z', c);
    p.path('M8 -61C26 -60 37 -46 37 -26C38 -18 37 -10 35 -4C34 -14 32 -22 28 -28C20 -29 12 -31 6 -33Z', mix(c, '#0a0610', 0.45));
    p.line('M-14 -44C-4 -52 14 -54 28 -44M-12 -47C0 -56 16 -57 27 -50M-32 -24C-32 -38 -26 -48 -18 -54', mix(c, '#fff', 0.45), 1.2, { opacity: 0.5 });
    if (grey) p.path('M-35 -4C-38 -16 -37 -24 -34 -30C-31 -26 -31 -22 -32 -18C-34 -12 -34 -8 -35 -4Z', grey).path('M35 -4C38 -16 37 -24 34 -30C31 -26 31 -20 32 -16Z', mix(grey, '#223', 0.35));
  },
  // Artistic, and in need of a comb.
  tousled(p, c) {
    p.path('M-36 2C-44 -22 -42 -46 -28 -56C-24 -66 -8 -68 0 -64C8 -72 28 -66 32 -54C44 -44 42 -18 36 2C37 -10 33 -20 28 -27C24 -20 16 -20 12 -30C6 -20 -4 -22 -6 -32C-12 -22 -20 -20 -26 -26C-32 -18 -36 -8 -36 2Z', c);
    p.path('M4 -66C16 -70 28 -66 32 -54C44 -44 42 -18 36 2C37 -10 33 -20 28 -27C24 -20 16 -20 12 -30Z', mix(c, '#0a0610', 0.45));
    p.line('M-30 -30C-30 -46 -18 -56 -6 -56M-10 -34C-8 -48 4 -56 14 -54M14 -32C18 -44 26 -48 32 -42', mix(c, '#fff', 0.4), 1.4, { opacity: 0.5 });
  },
  // Thinning on top, tidy at the sides.
  bald(p, c) {
    p.path('M-37 6C-44 -8 -42 -28 -33 -36C-34 -26 -34 -16 -33 -8C-34 -2 -35 2 -37 6Z', c).path('M37 6C44 -8 42 -28 33 -36C34 -26 34 -16 33 -8C34 -2 35 2 37 6Z', mix(c, '#1a1024', 0.4));
    p.path('M-20 -50C-8 -56 8 -56 20 -50C8 -53 -8 -53 -20 -50Z', '#fff', { opacity: 0.35 });
  },
  // A plain bun under a cap.
  bun(p, c, { cap = null } = {}) {
    p.ellipse(4, -62, 20, 15, mix(c, '#000', 0.2));
    p.path('M-36 0C-42 -28 -34 -56 0 -58C34 -56 42 -28 36 0C36 -14 30 -26 18 -34C8 -38 -8 -38 -18 -34C-30 -26 -36 -14 -36 0Z', c);
    p.path('M4 -58C34 -56 42 -28 36 0C36 -14 30 -26 18 -34C12 -36 8 -37 4 -37Z', mix(c, '#140a18', 0.42));
    p.line('M-32 -18C-28 -36 -14 -46 0 -48M-34 -8C-34 -34 -20 -50 -2 -53', mix(c, '#fff', 0.45), 1.2, { opacity: 0.5 });
    if (cap) p.path('M-26 -48C-20 -72 24 -74 30 -48C22 -56 12 -52 4 -57C-6 -52 -16 -56 -26 -48Z', cap).path('M4 -57C12 -52 22 -56 30 -48C26 -68 14 -71 4 -70Z', mix(cap, '#4a4660', 0.4));
  },
  curls(p, c) {
    for (const [x, y, r] of [[-34, -8, 12], [-38, -26, 13], [-28, -44, 14], [-10, -56, 15], [10, -58, 15], [28, -46, 14], [38, -28, 13], [36, -8, 12], [-34, 8, 9], [35, 8, 9]]) {
      p.circle(x, y, r, x > 4 ? mix(c, '#0a0610', 0.42) : c).line(`M${x - r * 0.5} ${y - r * 0.1}Q${x - r * 0.3} ${y - r * 0.7} ${x + r * 0.3} ${y - r * 0.6}`, mix(c, '#fff', 0.45), 1.2, { opacity: 0.4 });
    }
    p.path('M-34 -18C-30 -40 -14 -48 2 -47C20 -47 32 -36 34 -18C26 -30 14 -34 0 -33C-14 -34 -26 -30 -34 -18Z', c);
  },
};

const neck = (p, skin, width = 13, foot = 74) => {
  p.path(`M${-width} 28C${-width} 48 ${-width - 2} 58 ${-width - 12} ${foot}L${width + 12} ${foot}C${width + 2} 58 ${width} 48 ${width} 28Z`, mix(skin, '#6a2f34', 0.22));
  p.path(`M${-width} 34C-4 50 8 52 ${width} 40L${width} 30C${width} 48 ${width + 2} 58 ${width + 12} ${foot}L-2 ${foot}C6 62 4 54 ${-width} 42Z`, mix(skin, '#2a0f22', 0.62), { opacity: 0.8 });
};

// Clothes from the collar to the edge of a portrait, about 190 units below the
// bridge of the nose.
const CLOTHES = {
  // Evening dress: tailcoat, white waistcoat and bow tie.
  tails(p, { coat = '#15131c', shirt = '#f1eadb', tie = '#f7f3e8', waistcoat = '#e6dcc8', pocket = null, lapel = null }) {
    p.path('M-24 66L24 66L30 200L-30 200Z', shirt).path('M4 66L24 66L30 200L6 200Z', mix(shirt, '#5a4e78', 0.32));
    p.path('M-30 150L0 128L32 150L34 200L-32 200Z', waistcoat).path('M4 132L32 150L34 200L6 200Z', mix(waistcoat, '#4a4068', 0.35));
    p.circle(0, 100, 2, '#c99a44').circle(0, 118, 2, '#c99a44').circle(1, 156, 2.4, '#c99a44').circle(1, 174, 2.4, '#c99a44');
    p.path('M-24 62L-62 82C-88 92 -98 118 -102 200L-26 200L-14 130Z', coat).path('M24 62L62 82C88 92 98 118 102 200L28 200L15 130Z', mix(coat, '#000', 0.4));
    p.path('M-24 62L-40 86L-30 92L-36 104L-14 132L-20 84Z', lapel ?? mix(coat, '#8a86a8', 0.3)).path('M24 62L40 86L30 92L36 104L15 132L20 84Z', lapel ? mix(lapel, '#000', 0.3) : mix(coat, '#5a5878', 0.2));
    p.path('M-24 60L-14 50L-2 66L-18 74Z', shirt).path('M24 60L14 50L2 66L18 74Z', mix(shirt, '#6a5e88', 0.3));
    p.path('M0 68C-8 58 -20 58 -21 62L-20 76C-14 78 -6 76 0 70C6 76 14 78 20 76L21 62C20 58 8 58 0 68Z', tie).path('M0 68C8 58 20 58 21 62L20 76C14 78 6 76 0 70Z', mix(tie, '#5a5478', 0.34)).rect(-3.4, 65, 7, 7, mix(tie, '#8a80a0', 0.2), { rx: 2 });
    p.line('M-62 82C-88 92 -98 118 -102 200', mix(coat, '#ffd9a0', 0.55), 1.8, { opacity: 0.7 });
    if (pocket) p.path('M-66 126L-46 122L-48 130L-64 134Z', pocket).path('M-64 126L-60 114L-55 122L-50 113L-47 123Z', pocket);
  },
  // A lounge suit with a long tie.
  suit(p, { coat = '#5a4a3a', shirt = '#efe6d2', tie = '#7a2a2a', stripe = null }) {
    p.path('M-24 60L24 60L22 160L-22 160Z', shirt).path('M4 60L24 60L22 160L6 160Z', mix(shirt, '#5a4e78', 0.32));
    p.path('M-6 68L6 68L4 78L11 150L0 166L-10 150L-4 78Z', tie).path('M1 68L6 68L4 78L11 150L0 166Z', mix(tie, '#000', 0.4)).path('M-7 66L7 66L4 79L-4 79Z', mix(tie, '#fff', 0.12));
    p.path('M-24 60L-64 82C-90 92 -98 120 -102 200L0 200L0 172L-16 120Z', coat).path('M24 60L64 82C90 92 98 120 102 200L0 200L0 172L16 120Z', mix(coat, '#0a0614', 0.42));
    if (stripe) for (let i = 0; i < 9; i += 1) p.line(`M${-94 + i * 21} 200L${-70 + i * 17} 92`, stripe, 0.8, { opacity: 0.4 });
    p.path('M-24 60L-42 88L-32 95L-38 106L0 172L-14 100Z', mix(coat, '#fff', 0.14)).path('M24 60L42 88L32 95L38 106L0 172L14 100Z', mix(coat, '#0a0614', 0.22));
    p.path('M-24 58L-13 49L-3 66L-18 76Z', shirt).path('M24 58L13 49L3 66L18 76Z', mix(shirt, '#6a5e88', 0.3));
    p.line('M-64 82C-90 92 -98 120 -102 200', mix(coat, '#ffe0b0', 0.55), 1.8, { opacity: 0.6 });
  },
  // A low-necked evening gown, with beads or sequins.
  gown(p, { skin, dress = '#7a2a3e', trim = '#e8c98a', sparkle = null, straps = true, wrap = null }) {
    p.path('M-28 66C-60 74 -84 84 -90 112L-94 200L94 200L90 112C84 84 60 74 28 66Z', skin).path('M10 62L28 66C60 74 84 84 90 112L94 200L20 200Z', mix(skin, '#3a1428', 0.5));
    p.line('M-24 78Q-10 88 -3 86M24 78Q12 88 5 86', mix(skin, '#4a1c28', 0.5), 1.2, { opacity: 0.6 });
    p.path('M-62 120C-40 128 -18 150 0 154C18 150 40 128 62 120L72 200L-72 200Z', dress).path('M0 154C18 150 40 128 62 120L72 200L4 200Z', mix(dress, '#0a0414', 0.45));
    if (straps) p.path('M-62 121L-50 72L-44 71L-50 126Z', dress).path('M62 121L50 72L44 71L50 126Z', mix(dress, '#0a0414', 0.45));
    p.line('M-62 120C-40 128 -18 150 0 154C18 150 40 128 62 120', trim, 2.2);
    if (sparkle) for (let i = 0; i < 90; i += 1) { const x = p.random(-64, 64); p.circle(x, p.random(150 - Math.abs(x) * 0.34, 200), p.random(0.6, 1.7), sparkle, { opacity: p.random(0.35, 1) }); }
    if (wrap) p.path('M-40 72C-80 80 -100 110 -106 200L-58 200C-66 150 -56 110 -40 72Z', wrap).path('M40 72C80 80 100 110 106 200L58 200C66 150 56 110 40 72Z', mix(wrap, '#0a0414', 0.4));
  },
  // A high-necked dress in heavy cloth.
  highneck(p, { dress = '#1c1822', collar = null, sheen = '#8a84a8' }) {
    p.path('M-17 48C-20 60 -30 68 -52 78C-82 88 -92 112 -98 200L98 200C92 112 82 88 52 78C30 68 20 60 17 48C8 54 -8 54 -17 48Z', dress);
    p.path('M4 52C10 52 14 50 17 48C20 60 30 68 52 78C82 88 92 112 98 200L10 200C16 150 12 90 4 52Z', mix(dress, '#000', 0.42));
    p.line('M-52 78C-82 88 -92 112 -98 200M-40 90C-52 120 -54 160 -52 200M-18 74C-22 110 -20 160 -22 200', sheen, 1.5, { opacity: 0.45 });
    if (collar) p.path('M-19 46C-22 56 -26 62 -32 66C-14 72 -4 72 0 82C4 72 14 72 32 66C26 62 22 56 19 46C8 54 -8 54 -19 46Z', collar).path('M0 82C4 72 14 72 32 66C26 62 22 56 19 46C14 50 8 52 2 52Z', mix(collar, '#4a4468', 0.36));
  },
  // Uniform: a high collar, two rows of buttons and braid.
  uniform(p, { coat = '#1c2a4a', braid = '#e2b75c', buttons = 2, shirt = null }) {
    p.path('M-18 52C-24 64 -40 72 -64 82C-90 92 -98 120 -102 200L102 200C98 120 90 92 64 82C40 72 24 64 18 52C8 58 -8 58 -18 52Z', coat);
    p.path('M2 56C8 56 14 54 18 52C24 64 40 72 64 82C90 92 98 120 102 200L4 200Z', mix(coat, '#02040c', 0.42));
    if (shirt) p.path('M-15 54L0 78L15 54L12 50L-12 50Z', shirt);
    p.path('M-19 50C-8 58 8 58 19 50L21 62C8 70 -8 70 -21 62Z', mix(coat, '#fff', 0.1)).line('M-21 62C-8 70 8 70 21 62M-19 50C-8 58 8 58 19 50', braid, 1.8);
    p.line('M0 68L0 200', mix(coat, '#000', 0.4), 1.4);
    for (let i = 0; i < 5; i += 1) for (const x of buttons === 2 ? [-18, 18] : [0]) p.circle(x, 88 + i * 24, 3.6, x > 0 ? mix(braid, '#4a2a10', 0.4) : braid).circle(x - 1, 87 + i * 24, 1.2, '#fff', { opacity: 0.6 });
    p.path('M-60 82L-84 94L-80 102L-54 88Z', braid).path('M60 82L84 94L80 102L54 88Z', mix(braid, '#4a2a10', 0.45));
  },
  // A soft jumpsuit with a collar and a mission patch.
  crew(p, { suit = '#3a5a6a', trim = '#e0a040', patch = '#86d8d2' }) {
    p.path('M-20 54C-30 68 -46 74 -66 82C-90 92 -98 120 -102 200L102 200C98 120 90 92 66 82C46 74 30 68 20 54L0 84Z', suit).path('M0 84L20 54C30 68 46 74 66 82C90 92 98 120 102 200L4 200Z', mix(suit, '#02060c', 0.42));
    p.path('M-20 52L-34 66L-10 96L0 84Z', mix(suit, '#fff', 0.16)).path('M20 52L34 66L10 96L0 84Z', mix(suit, '#02060c', 0.2)).line('M0 86L0 200', trim, 2.4);
    p.circle(-56, 126, 13, patch).circle(-56, 126, 9, mix(suit, '#000', 0.4)).path('M-56 118L-53 126L-56 134L-59 126Z', patch);
  },
};

// Everyone in the three stories.
export const CAST = {
  // Thornleigh Hall
  honoria: {
    look: { shape: 'long', skin: '#e4bfa2', hair: '#d9d6de', brow: '#9a94a0', iris: '#5a7488', lips: '#9c5a58', age: 1, lift: 2.4, heavy: 1.8, open: 0.86, mouth: 8.6, smile: -0.8, nose: 0.6 },
    hair: ['upswept', '#d6d3dc'],
    clothes: ['highneck', { dress: '#1b1722', sheen: '#9a94c0', collar: null }],
    extra(p) {
      // Jet and lace. The bracelet has a bead missing.
      p.path('M-18 47C-8 54 8 54 18 47L20 62C8 69 -8 69 -20 62Z', '#c9c0c8', { opacity: 0.5 });
      for (let i = 0; i < 9; i += 1) p.circle(-26 + i * 6.5, 80 + Math.sin((i / 8) * Math.PI) * 26, 3.1, '#0c0a12').circle(-27 + i * 6.5, 79 + Math.sin((i / 8) * Math.PI) * 26, 0.9, '#cfcbe8');
      p.path('M-14 -69C-12 -82 -4 -86 6 -85C18 -84 24 -76 24 -65C16 -73 -4 -76 -14 -69Z', '#15121c').line('M-9 -72C-5 -80 4 -82 10 -80M14 -74C17 -72 20 -70 21 -67', '#cfcbe8', 1.2, { opacity: 0.8, 'stroke-dasharray': '.4 3.4' });
      p.path('M-36 12L-38 24L-34 24Z', '#0c0a12').path('M36 12L38 24L34 24Z', '#0c0a12');
    },
  },
  cecily: {
    look: { shape: 'soft', skin: '#ecc2a0', hair: '#8a4424', brow: '#6a3420', iris: '#4a7a5a', lips: '#c0564c', lift: 1.4, heavy: 2, open: 1.12, smile: 1.6, blush: 0.3, mouth: 9 },
    hair: ['bob', '#93482a', { wave: true }],
    clothes: ['gown', { skin: '#ecc2a0', dress: '#2f6a6a', trim: '#e8dcae', sparkle: '#cfeee0' }],
    extra(p) {
      p.path('M-39 -22C-20 -32 20 -34 40 -24L40 -18C20 -28 -20 -26 -39 -15Z', '#e8dcae').path('M-30 -34L-26 -24L-15 -26L-24 -19L-22 -9L-30 -16L-38 -9L-36 -19L-44 -25L-33 -25Z', '#fff3c8');
    },
  },
  julian: {
    look: { shape: 'long', skin: '#e2b594', hair: '#3a2618', brow: '#2e1c14', iris: '#5a4a34', lips: '#b0665a', lift: -1.6, heavy: 2.8, open: 1.02, smile: -1, blush: 0.34, stubble: 0.08, mouth: 9 },
    hair: ['tousled', '#4a3020'],
    clothes: ['tails', { coat: '#1a1722' }],
    extra(p) {
      p.path('M-60 176L-34 170L-32 186L-58 192Z', '#efe8d8').path('M-60 176L-34 170L-33 178L-59 184Z', '#4a464c', { opacity: 0.75, filter: p.blur(1.6) });
    },
  },
  odette: {
    look: { shape: 'oval', skin: '#c98f6a', hair: '#1c1418', brow: '#1c1418', iris: '#3a2418', lips: '#9c3a42', lift: 1, heavy: 1.9, open: 0.94, smile: 0.8, liner: true, mouth: 8.6 },
    hair: ['bob', '#1f171d', { fringe: true }],
    clothes: ['highneck', { dress: '#5a4a72', sheen: '#c4b2e0', collar: '#e9e0ee' }],
    extra(p) {
      p.circle(0, 72, 6, '#e2b75c').circle(0, 72, 4, '#7a4aa0').circle(-1.4, 70.6, 1.2, '#fff');
    },
  },
  edmund: {
    look: { shape: 'square', skin: '#e0a888', hair: '#7a5634', brow: '#5a3c24', iris: '#4a6a80', lips: '#a8604e', age: 0.6, lift: 1.8, heavy: 2.6, moustache: 'pencil', blush: 0.22, smile: -1.2 },
    hair: ['slick', '#7a5634', { grey: '#a89a8c' }],
    clothes: ['tails', { coat: '#17151f', pocket: '#f2ecdc' }],
    extra(p) {
      p.path('M58 172L38 168L36 186L56 190Z', '#d8cebe').path('M56 176L42 173L44 182Z', '#1c140c', { opacity: 0.75 });
    },
  },
  colonel: {
    look: { shape: 'round', skin: '#d98c6c', hair: '#e2ded6', brow: '#d8d2c8', iris: '#4a6070', lips: '#a45a48', age: 1, heavy: 4.2, lift: 0.8, open: 0.78, moustache: 'walrus', whiskers: '#e8e2d6', blush: 0.5, nose: 2.6, monocle: true },
    hair: ['bald', '#e2ded6'],
    clothes: ['tails', { coat: '#7a1f26', lapel: '#1c1a2a', waistcoat: '#1c1a2a' }],
    extra(p) {
      for (const [x, c] of [[-76, '#2f5a8a'], [-64, '#c9a24a'], [-52, '#3a6a4a']]) p.path(`M${x} 116L${x + 9} 116L${x + 9} 130L${x} 130Z`, c).circle(x + 4.5, 136, 5, '#e2b75c').circle(x + 3, 134.6, 1.4, '#fff8d8');
    },
  },
  crane: {
    look: { shape: 'long', skin: '#d9ad92', hair: '#4a464e', brow: '#3a363e', iris: '#5a6068', lips: '#93605a', age: 0.8, lift: 2.6, heavy: 2, open: 0.72, smile: -0.6, nose: 1.4, mouth: 8 },
    hair: ['slick', '#5a565e', { grey: '#b8b4ba' }],
    clothes: ['tails', { coat: '#121019', waistcoat: '#1c1a24', tie: '#17151f' }],
  },
  pruett: {
    look: { shape: 'round', skin: '#dba184', hair: '#6a5a50', brow: '#5a483c', iris: '#5a6a4a', lips: '#a85a50', age: 0.8, lift: 1.2, heavy: 2.4, smile: 1.4, blush: 0.42, nose: 1.2 },
    hair: ['bun', '#776860', { cap: '#f0eadc' }],
    clothes: ['highneck', { dress: '#2a2a38', sheen: '#7a7a9a', collar: '#f0eadc' }],
    extra(p) {
      p.path('M-44 200L-40 120C-20 126 20 126 40 120L44 200Z', '#ece5d6').path('M4 124C20 124 32 122 40 120L44 200L6 200Z', '#a59fb4').path('M-40 120L-52 82L-44 78L-32 121Z', '#ece5d6').path('M40 120L52 82L44 78L32 121Z', '#a59fb4');
      p.line('M10 128L10 168M10 168l-4 14M10 168l4 14', '#c99a44', 1.6).circle(10, 168, 5, 'none', { stroke: '#c99a44', 'stroke-width': 1.6 });
    },
  },

  // The Midnight Meridian
  lucien: {
    look: { shape: 'long', skin: '#b87a54', hair: '#17131a', brow: '#17131a', iris: '#3a2416', lips: '#8c4a40', lift: 2, heavy: 2.4, open: 0.86, smile: 1.6, moustache: 'pencil', mouth: 9 },
    hair: ['slick', '#1c1820'],
    clothes: ['tails', { coat: '#f0ead8', lapel: '#e2dac4', waistcoat: '#17151f', tie: '#17151f' }],
  },
  coralie: {
    look: { shape: 'oval', skin: '#8a5236', hair: '#140e12', brow: '#140e12', iris: '#2a180e', lips: '#a8283a', lift: 3, heavy: 1.6, open: 1.04, smile: 2.4, liner: true, mouth: 11, blush: 0.2 },
    hair: ['bob', '#171016', { wave: true }],
    clothes: ['gown', { skin: '#8a5236', dress: '#9aa4b4', trim: '#f2f6fa', sparkle: '#ffffff' }],
    extra(p) {
      p.path('M-40 -28C-20 -38 20 -40 41 -30L41 -24C20 -33 -20 -31 -40 -21Z', '#dfe6ee');
      p.path('M30 -32C44 -60 62 -78 58 -104C74 -78 66 -46 40 -28Z', '#e8eef4').path('M36 -34C48 -56 60 -74 58 -104C74 -78 66 -46 40 -28Z', '#8a94a8', { opacity: 0.6 }).circle(33, -30, 4.6, '#e2b75c');
      p.path('M-37 14L-40 40L-34 40Z', '#dfe6ee').path('M37 14L40 40L34 40Z', '#8a94a8');
    },
  },
  ines: {
    look: { shape: 'oval', skin: '#d6a07a', hair: '#3a2218', brow: '#2c1812', iris: '#4a3420', lips: '#a84a48', lift: 0.6, heavy: 2.2, open: 0.94, smile: 0.4, mouth: 8.6 },
    hair: ['bun', '#46291d'],
    clothes: ['uniform', { coat: '#7a2432', braid: '#e8c46a', buttons: 2 }],
    extra(p) {
      p.path('M-30 -44L-24 -66C-8 -72 14 -72 28 -64L32 -44C14 -52 -14 -52 -30 -44Z', '#7a2432').path('M4 -70C14 -71 22 -68 28 -64L32 -44C24 -48 14 -50 4 -50Z', '#4a1220').line('M-30 -44C-14 -52 14 -52 32 -44', '#e8c46a', 2.6).path('M-2 -66L1 -60L7 -60L2 -56L4 -50L-2 -54L-8 -50L-6 -56L-11 -60L-5 -60Z', '#e8c46a');
    },
  },
  livia: {
    look: { shape: 'long', skin: '#d8a582', hair: '#4a1f2a', brow: '#3a1620', iris: '#4a5a3a', lips: '#8c1f30', age: 0.6, lift: 3.6, heavy: 1.7, open: 0.8, smile: 1.4, liner: true, nose: 1, mouth: 9.4 },
    hair: ['upswept', '#5a2432'],
    clothes: ['gown', { skin: '#d8a582', dress: '#2a5a48', trim: '#e2b75c', wrap: '#3a2230' }],
    extra(p) {
      p.path('M-20 70C-10 92 10 92 20 70L24 74C12 104 -12 104 -24 74Z', '#e2b75c').path('M0 92L7 102L0 116L-7 102Z', '#2f9a6a').path('M0 92L7 102L0 116Z', '#155a3c').path('M-3 -80L6 -84L10 -70L2 -66Z', '#2f9a6a');
      p.path('M-37 12L-42 26L-35 32L-31 24Z', '#e2b75c').path('M37 12L42 26L35 32L31 24Z', '#8a6424');
    },
  },
  roth: {
    look: { shape: 'square', skin: '#ddb092', hair: '#7a6a5a', brow: '#6a5644', iris: '#506470', lips: '#9a5a50', age: 0.5, lift: 0.4, heavy: 3.4, beard: true, whiskers: '#8a7460', glasses: '#d8b25a', open: 0.9 },
    hair: ['slick', '#8a7762'],
    clothes: ['suit', { coat: '#3c4a3a', tie: '#7a5a2a', shirt: '#efe8d6' }],
    extra(p) {
      p.path('M0 172Q34 184 66 166', 'none', { stroke: '#e2b75c', 'stroke-width': 2.2, 'stroke-dasharray': '3 1.6' });
    },
  },
  theo: {
    look: { shape: 'round', skin: '#eab492', hair: '#c98a3c', brow: '#a86c2a', iris: '#4a80a0', lips: '#b8604e', lift: 2.2, heavy: 2.4, open: 1.1, smile: 3, blush: 0.46, mouth: 11.4 },
    hair: ['curls', '#cf9040'],
    clothes: ['suit', { coat: '#8a6a3e', stripe: '#e8d2a0', tie: '#2f6a7a', shirt: '#f4ecd8' }],
  },
  moreau: {
    look: { shape: 'square', skin: '#d99a78', hair: '#2c2224', brow: '#241a1c', iris: '#4a3a2a', lips: '#9c544a', age: 0.7, lift: -0.8, heavy: 4, moustache: 'waxed', whiskers: '#2c2224', open: 0.92, blush: 0.3, smile: -0.6 },
    hair: ['slick', '#2c2224', { grey: '#8a8488' }],
    clothes: ['uniform', { coat: '#1a2748', braid: '#e8c46a', buttons: 2 }],
    extra(p) {
      p.path('M-40 -34C-44 -60 -32 -74 0 -75C32 -74 44 -60 40 -34C20 -42 -20 -42 -40 -34Z', '#1a2748').path('M4 -75C32 -74 44 -60 40 -34C28 -39 16 -40 4 -40Z', '#0a1026');
      p.path('M-41 -44C-20 -52 20 -52 41 -44L40 -34C20 -42 -20 -42 -40 -34Z', '#e8c46a').path('M4 -50C20 -50 32 -47 41 -44L40 -34C28 -39 16 -40 4 -40Z', '#8a6424');
      p.path('M-40 -34C-20 -42 20 -42 40 -34C30 -24 -30 -24 -40 -34Z', '#0e0c14').path('M-34 -33C-20 -38 -4 -38 6 -38C-8 -34 -20 -32 -30 -30Z', '#8a86a0', { opacity: 0.6 }).path('M0 -66L3 -58L11 -58L5 -53L7 -45L0 -50L-7 -45L-5 -53L-11 -58L-3 -58Z', '#f6dd94');
    },
  },
};

// Head and shoulders, with the bridge of the nose at [0, 0].
export function bust(p, id) {
  const person = CAST[id];
  const [style, options = {}] = person.clothes;
  neck(p, person.look.skin, ['colonel', 'edmund', 'moreau', 'roth'].includes(id) ? 16 : 12.5);
  CLOTHES[style](p, { skin: person.look.skin, ...options });
  head(p, person.look);
  const [hair, colour, extra] = person.hair;
  HAIR[hair](p, colour, extra);
  person.extra?.(p);
}

// ---- Whole figures, for the rooms. One unit is a centimetre and [0, 0] is the
// floor between the feet. ----

const hand = (p, x, y, skin, turn = 0) => p.path('M-3 -4C-4 2 -3 8 0 10C3 9 4 3 3 -4Z', skin, { transform: `translate(${x} ${y}) rotate(${turn})` });

const BODIES = {
  // A standing man in a coat. `arms`: 'behind', 'folded', 'holding' or 'glass'.
  gentleman(p, id, { coat = '#17151f', trousers = coat, front = '#eee7d8', waistcoat = '#e0d6c2', arms = 'behind', tall = 178, tails = true, buttons = null } = {}) {
    const dark = mix(coat, '#000', 0.42);
    const rim = mix(coat, '#ffcf90', 0.5);
    const top = -tall + 30;
    p.ellipse(0, 0, 30, 4.5, '#000', { opacity: 0.5, filter: p.blur(2.5) });
    if (tails) p.path(`M-20 ${top + 60}L-17 -48L17 -48L20 ${top + 60}Z`, dark);
    p.path(`M-17 ${top + 62}L-16 -4L-4 -4L0 ${top + 86}L5 -4L17 -4L18 ${top + 62}Z`, trousers).path(`M0 ${top + 86}L5 -4L17 -4L18 ${top + 62}L4 ${top + 62}Z`, mix(trousers, '#000', 0.45));
    p.path('M-18 -5C-22 -1 -20 1 -14 1L-4 1L-4 -5Z', '#0c0a0e').path('M5 -5L5 1L16 1C22 1 22 -1 17 -5Z', '#060508');
    p.path(`M-9 ${top - 2}L9 ${top - 2}L8 ${top + 52}L-8 ${top + 52}Z`, front).path(`M-9 ${top + 30}L0 ${top + 22}L9 ${top + 30}L9 ${top + 56}L0 ${top + 62}L-9 ${top + 56}Z`, waistcoat).path(`M2 ${top - 2}L9 ${top - 2}L9 ${top + 56}L2 ${top + 60}Z`, '#5a4e78', { opacity: 0.34 });
    p.path(`M-8 ${top - 2}C-20 ${top + 2} -26 ${top + 8} -27 ${top + 22}L-22 ${top + 72}L-9 ${top + 66}L-6 ${top + 30}Z`, coat).path(`M8 ${top - 2}C20 ${top + 2} 26 ${top + 8} 27 ${top + 22}L22 ${top + 72}L9 ${top + 66}L6 ${top + 30}Z`, dark);
    p.path(`M-4 ${top + 1}L-7 ${top - 2}L-7 ${top + 5}L0 ${top + 2}L7 ${top + 5}L7 ${top - 2}L4 ${top + 1}Z`, buttons ? coat : '#f4efe2');
    if (buttons) for (let i = 0; i < 4; i += 1) p.circle(-5, top + 14 + i * 11, 1.5, buttons).circle(5, top + 14 + i * 11, 1.5, mix(buttons, '#432', 0.4));
    if (arms === 'folded') {
      p.path(`M-27 ${top + 16}C-34 ${top + 34} -26 ${top + 48} -6 ${top + 42}L14 ${top + 38}L12 ${top + 30}L-14 ${top + 32}Z`, mix(coat, '#fff', 0.07)).path(`M27 ${top + 16}C34 ${top + 34} 28 ${top + 48} 8 ${top + 46}L-8 ${top + 40}L-4 ${top + 34}L14 ${top + 32}Z`, dark);
    } else if (arms === 'holding' || arms === 'glass') {
      p.path(`M-27 ${top + 16}C-34 ${top + 34} -34 ${top + 46} -26 ${top + 52}L-8 ${top + 44}L-10 ${top + 36}L-20 ${top + 38}L-18 ${top + 20}Z`, mix(coat, '#fff', 0.07));
      hand(p, -5, top + 41, CAST[id].look.skin, -80);
      p.path(`M27 ${top + 16}C33 ${top + 40} 30 ${top + 60} 26 ${top + 76}L18 ${top + 74}L20 ${top + 24}Z`, dark);
      hand(p, 22, top + 78, mix(CAST[id].look.skin, '#2a0f22', 0.4));
      if (arms === 'glass') p.path(`M-9 ${top + 24}L3 ${top + 24}C3 ${top + 34} 0 ${top + 38} -3 ${top + 38}C-6 ${top + 38} -9 ${top + 34} -9 ${top + 24}Z`, '#5a1220', { opacity: 0.9, stroke: '#ffe9c8', 'stroke-width': 0.7 }).line(`M-3 ${top + 38}L-3 ${top + 48}`, '#ffe9c8', 0.9);
    } else {
      p.path(`M-27 ${top + 16}C-34 ${top + 40} -31 ${top + 60} -22 ${top + 72}L-15 ${top + 68}L-19 ${top + 26}Z`, mix(coat, '#fff', 0.07)).path(`M27 ${top + 16}C34 ${top + 40} 31 ${top + 60} 22 ${top + 72}L16 ${top + 68}L19 ${top + 26}Z`, dark);
    }
    p.line(`M-9 ${top - 1}C-20 ${top + 2} -26 ${top + 8} -27 ${top + 22}C-34 ${top + 40} -31 ${top + 58} -25 ${top + 68}`, rim, 1, { opacity: 0.75 });
  },

  // A standing woman in a long or a knee-length dress.
  lady(p, id, { dress = '#5a4a72', trim = '#e8dcc0', long = false, sleeves = true, apron = null, arms = 'clasped', tall = 166, sash = null, bare = false } = {}) {
    const dark = mix(dress, '#0a0414', 0.48);
    const { skin } = CAST[id].look;
    const top = -tall + 29;
    const hem = long ? -3 : -44;
    p.ellipse(0, 0, 26, 4, '#000', { opacity: 0.5, filter: p.blur(2.5) });
    if (!long) p.path(`M-9 ${hem - 4}L-8 -6L-3 -6L-1 ${hem - 4}Z`, mix(skin, '#d8c0a8', 0.4)).path(`M2 ${hem - 4}L4 -6L9 -6L9 ${hem - 4}Z`, mix(skin, '#3a1428', 0.45));
    p.path('M-10 -7L-2 -7L-2 0L-12 0Z', '#1a1216').path('M3 -7L10 -7L13 0L3 0Z', '#100a0d');
    p.path(`M-8 ${top - 2}C-18 ${top} -22 ${top + 6} -21 ${top + 16}L-17 ${top + 42}C-19 ${top + 58} ${long ? -26 : -21} ${hem - 30} ${long ? -30 : -22} ${hem}L${long ? 30 : 22} ${hem}C${long ? 26 : 21} ${hem - 30} 19 ${top + 58} 17 ${top + 42}L21 ${top + 16}C22 ${top + 6} 18 ${top} 8 ${top - 2}Z`, dress);
    p.path(`M3 ${top - 2}L8 ${top - 2}C18 ${top} 22 ${top + 6} 21 ${top + 16}L17 ${top + 42}C19 ${top + 58} ${long ? 26 : 21} ${hem - 30} ${long ? 30 : 22} ${hem}L4 ${hem}C10 ${top + 70} 8 ${top + 30} 3 ${top - 2}Z`, dark);
    if (bare) p.path(`M-9 ${top - 2}C-6 ${top + 12} 6 ${top + 12} 9 ${top - 2}Z`, skin);
    p.line(`M-6 ${top + 60}C-9 ${hem - 40} -12 ${hem - 20} -12 ${hem - 2}M3 ${top + 60}C4 ${hem - 40} 5 ${hem - 20} 6 ${hem - 2}`, mix(dress, '#fff', 0.3), 0.8, { opacity: 0.5 });
    p.line(`M${long ? -30 : -22} ${hem}L${long ? 30 : 22} ${hem}`, trim, 1.4);
    if (sash) p.path(`M-18 ${top + 46}L18 ${top + 42}L18 ${top + 50}L-18 ${top + 54}Z`, sash);
    if (apron) p.path(`M-12 ${top + 8}L12 ${top + 8}L14 ${top + 40}L20 ${hem - 6}L-20 ${hem - 6}L-14 ${top + 40}Z`, apron).path(`M3 ${top + 8}L12 ${top + 8}L14 ${top + 40}L20 ${hem - 6}L4 ${hem - 6}Z`, '#4a4468', { opacity: 0.4 });
    const cloth = sleeves ? mix(dress, '#fff', 0.08) : skin;
    const shaded = sleeves ? dark : mix(skin, '#3a1428', 0.45);
    if (arms === 'clasped' || arms === 'holding') {
      p.path(`M-21 ${top + 10}C-27 ${top + 28} -25 ${top + 42} -5 ${top + 45}L-3 ${top + 39}C-15 ${top + 37} -17 ${top + 28} -15 ${top + 14}Z`, cloth).path(`M21 ${top + 10}C27 ${top + 28} 25 ${top + 42} 5 ${top + 45}L3 ${top + 39}C15 ${top + 37} 17 ${top + 28} 15 ${top + 14}Z`, shaded);
      hand(p, -2, top + 43, skin, -70);
      hand(p, 3, top + 42, mix(skin, '#3a1428', 0.3), 70);
    } else {
      p.path(`M-21 ${top + 10}C-28 ${top + 34} -26 ${top + 56} -24 ${top + 66}L-19 ${top + 66}C-19 ${top + 46} -17 ${top + 28} -15 ${top + 14}Z`, cloth).path(`M21 ${top + 10}C28 ${top + 34} 26 ${top + 56} 24 ${top + 66}L19 ${top + 66}C19 ${top + 46} 17 ${top + 28} 15 ${top + 14}Z`, shaded);
      hand(p, -22, top + 69, skin);
      hand(p, 22, top + 69, mix(skin, '#3a1428', 0.4));
    }
    p.line(`M-8 ${top - 2}C-18 ${top} -22 ${top + 6} -21 ${top + 16}`, mix(dress, '#ffcf90', 0.55), 1, { opacity: 0.7 });
  },

  // Seated, facing the viewer. [0, 0] is the floor and the seat is 46 cm up.
  seatedLady(p, id, { dress = '#1c1822', trim = '#8a84a8', long = true, sleeves = true } = {}) {
    const dark = mix(dress, '#0a0414', 0.5);
    const { skin } = CAST[id].look;
    const hem = long ? -2 : -20;
    if (!long) p.path('M-15 -24L-12 -4L-6 -4L-4 -24Z', skin).path('M4 -24L6 -4L12 -4L15 -24Z', mix(skin, '#3a1428', 0.4)).path('M-14 -5L-5 -5L-5 0L-16 0Z', '#1a1216').path('M5 -5L13 -5L16 0L5 0Z', '#100a0d');
    // The skirt falls from the knees; the lap above it catches the light.
    p.path(`M-25 -46C-30 -34 -28 -18 ${long ? -31 : -26} ${hem}L${long ? 31 : 26} ${hem}C28 -18 30 -34 25 -46Z`, mix(dress, '#0a0414', 0.22)).path(`M3 -46L25 -46C30 -34 28 -18 ${long ? 31 : 26} ${hem}L5 ${hem}Z`, dark);
    p.line(`M-17 -44C-19 -32 -17 -20 -20 ${hem - 2}M-6 -43C-7 -32 -6 -20 -7 ${hem - 2}M9 -43C11 -32 10 -20 13 ${hem - 2}`, trim, 0.8, { opacity: 0.45 });
    p.path('M-17 -68C-26 -62 -29 -52 -27 -43C-18 -38 -8 -40 0 -42C8 -40 18 -38 27 -43C29 -52 26 -62 17 -68Z', mix(dress, '#fff', 0.1)).path('M2 -68L17 -68C26 -62 29 -52 27 -43C18 -38 8 -40 2 -42Z', mix(dress, '#0a0414', 0.28));
    p.path('M-7 -108C-17 -106 -21 -100 -20 -90L-15 -60L15 -60L20 -90C21 -100 17 -106 7 -108Z', dress).path('M3 -108L7 -108C17 -106 21 -100 20 -90L15 -60L4 -60Z', dark);
    const cloth = sleeves ? mix(dress, '#fff', 0.08) : skin;
    p.path('M-20 -98C-27 -82 -25 -66 -4 -60L-3 -66C-14 -70 -16 -80 -14 -94Z', cloth).path('M20 -98C27 -82 25 -66 4 -60L3 -66C14 -70 16 -80 14 -94Z', sleeves ? dark : mix(skin, '#3a1428', 0.45));
    hand(p, -2, -62, skin, -70);
    hand(p, 3, -62, mix(skin, '#3a1428', 0.3), 70);
    p.line('M-7 -108C-17 -106 -21 -100 -20 -90', mix(dress, '#ffcf90', 0.55), 1, { opacity: 0.7 });
  },

  seatedGentleman(p, id, { coat = '#17151f', trousers = coat, front = '#eee7d8', waistcoat = '#e0d6c2', arms = 'lap' } = {}) {
    const dark = mix(coat, '#000', 0.45);
    // Shins first, then the thighs coming towards the viewer.
    p.path('M-25 -46L-19 -4L-8 -4L-6 -46Z', mix(trousers, '#000', 0.2)).path('M6 -46L9 -4L20 -4L25 -46Z', mix(trousers, '#000', 0.5));
    p.path('M-20 -64C-28 -60 -30 -48 -26 -41C-18 -36 -8 -38 -4 -43L-2 -62Z', mix(trousers, '#fff', 0.12)).path('M20 -64C28 -60 30 -48 26 -41C18 -36 8 -38 4 -43L2 -62Z', mix(trousers, '#000', 0.12));
    p.path('M-20 -5C-24 0 -20 1 -8 1L-8 -5Z', '#0c0a0e').path('M9 -5L9 1C20 1 24 0 20 -5Z', '#060508');
    p.path('M-8 -108L8 -108L8 -56L-8 -56Z', front).path('M-8 -82L0 -90L8 -82L9 -54L-9 -54Z', waistcoat).path('M2 -108L8 -108L9 -54L2 -54Z', '#5a4e78', { opacity: 0.34 });
    p.path('M-8 -108C-20 -105 -25 -99 -25 -88L-20 -48L-8 -50L-5 -80Z', coat).path('M8 -108C20 -105 25 -99 25 -88L20 -48L8 -50L5 -80Z', dark);
    if (arms === 'under') p.path('M-25 -92C-32 -74 -31 -60 -23 -46L-15 -46L-18 -84Z', mix(coat, '#fff', 0.07)).path('M25 -92C32 -74 31 -60 23 -46L15 -46L18 -84Z', dark);
    else {
      p.path('M-25 -92C-32 -74 -27 -58 -8 -54L-7 -61C-18 -66 -19 -76 -17 -88Z', mix(coat, '#fff', 0.07)).path('M25 -92C32 -74 27 -58 8 -54L7 -61C18 -66 19 -76 17 -88Z', dark);
      hand(p, -5, -57, CAST[id].look.skin, -80);
      hand(p, 6, -57, mix(CAST[id].look.skin, '#2a0f22', 0.35), 80);
    }
    p.line('M-8 -108C-20 -105 -25 -99 -25 -88C-32 -74 -30 -62 -24 -54', mix(coat, '#ffcf90', 0.5), 1, { opacity: 0.75 });
  },
};

const EYES = {
  gentleman: ({ tall = 178 }) => 13 - tall,
  lady: ({ tall = 166 }) => 12.5 - tall,
  seatedLady: () => -124,
  seatedGentleman: () => -125,
};

// A body is drawn between the neck and the head, so that a collar sits over one
// and under the other.
export const FIGURES = Object.fromEntries(
  Object.entries(BODIES).map(([name, body]) => [
    name,
    (p, id, options = {}) => {
      const person = CAST[id];
      const place = `translate(0 ${EYES[name](options)}) rotate(${options.tilt ?? 0}) scale(.232)`;
      p.group({ transform: place }, () => neck(p, person.look.skin, 13, 84));
      p.group({ transform: `scale(${name.toLowerCase().includes('lady') ? 0.8 : 0.86} 1)` }, () => body(p, id, options));
      p.group({ transform: place }, () => {
        head(p, person.look);
        const [hair, colour, extra] = person.hair;
        HAIR[hair](p, colour, extra);
        if (options.hat) person.extra?.(p);
      });
    },
  ]),
);
