// Things aboard the Midnight Meridian, seen close to. A puzzle is drawn as it
// looks once it has been solved. `item:` pictures are for things you carry.
import { mix } from '../kit.js';
import { bust } from '../people.js';
import { BRASS } from '../props.js';
import { LIQUEURS, MERIDIAN, bottle, carriagePlan, clockFace, crest, mountains, nightingale, operaGlasses, piece, posterArt, signalLamp, sunburst, tallGlass } from '../train-props.js';
import { HIGH, SILVER, WIDE, backdrop, bevel, key, put, shade, surface } from './parts.js';

// The bar's shelf, out of focus, with a warm light behind it.
function behindTheBar(p) {
  backdrop(p, '#8a5a34', '#140c12', 0.5, 0.35);
  p.group({ filter: p.blur(7), opacity: 0.8 }, () => {
    p.rect(120, 40, 960, 400, p.radial([['#ffe9b8', 0], ['#d8904a', 0.6], ['#5a3428', 1]]));
    ['chartreuse', 'cognac', 'cream', 'cacao', 'curacao', 'grenadine'].forEach((id, i) => put(p, 220 + i * 152, 440, 8.4, () => bottle(p, LIQUEURS[id], { shape: i % 3 })));
    p.rect(0, 438, WIDE, 22, BRASS);
  });
}

// ---- Small things, also carried. All are drawn about [0, 0]. ----

// The base of the curaçao bottle: thick, round and smooth. 120 across.
function blueBase(p) {
  p.path('M-60 -6C-60 -36 60 -36 60 -6L60 12C60 44 -60 44 -60 12Z', p.linear([['#7ab0ff', 0], ['#2a6ad8', 0.3], ['#123a9a', 0.7], ['#0a1f5c', 1]], 0, 0, 1, 0), { opacity: 0.94 });
  p.ellipse(0, -6, 60, 24, p.radial([['#c4deff', 0], ['#4a8af0', 0.45], ['#1a4ab8', 1]], 0.4, 0.35, 0.7), { stroke: '#a8ccff', 'stroke-width': 1.6 });
  p.ellipse(0, -5, 42, 16, 'none', { stroke: '#dcebff', 'stroke-width': 1.4, opacity: 0.6 }).ellipse(2, -4, 24, 9, '#0f2f86', { opacity: 0.55 }).path('M-46 -14C-30 -26 0 -28 20 -25C0 -23 -26 -18 -40 -8Z', '#fff', { opacity: 0.75 });
  p.path('M-54 10C-46 26 -20 32 0 33C-24 28 -42 20 -50 6Z', '#cfe4ff', { opacity: 0.6 });
}

// Open, with one match left in it. About 80 by 126.
function matchbook(p) {
  p.path('M-38 -34L-36 -82L36 -82L38 -34Z', p.linear([['#f4e8cc', 0], ['#c8b48a', 1]]), { stroke: '#2a2018', 'stroke-width': 1 }).line('M-24 -70L24 -70M-20 -64L20 -64', '#a88a4a', 1);
  p.path('M-34 -26L-34 -40L34 -40L34 -26Z', '#d8c49a');
  for (let i = 0; i < 9; i += 1) if (i !== 5) p.path(`M${-33 + i * 7.4} -34L${-33 + i * 7.4} ${-42 - (i % 3) * 1.6}l3 1.6l3 -2.4L${-27 + i * 7.4} -34Z`, i % 2 ? '#e8d8b0' : '#c8b080');
  p.path('M4 -34L4 -62L10 -62L10 -34Z', p.linear([['#fbeec8', 0], ['#c8a868', 1]], 0, 0, 1, 0)).path('M3 -60C1 -68 4 -73 7 -73C10 -73 13 -68 11 -60Z', p.radial([['#ff8a6a', 0], ['#c8242a', 1]], 0.4, 0.4));
  p.rect(-40, -36, 80, 80, p.linear([['#2c2630', 0], ['#0e0a10', 0.6]], 0, 0, 1, 1), { rx: 2, stroke: '#4a3a2a', 'stroke-width': 1 }).rect(-35, -31, 70, 62, 'none', { stroke: BRASS, 'stroke-width': 1.2 });
  put(p, 0, 10, 1, () => sunburst(p, 32, { rays: 15 }));
  p.text(0, 24, 'LE ZÉNITH', '#f0cc7a', 10, { 'font-weight': 700, 'letter-spacing': 1 }).rect(-40, 35, 80, 9, '#6a5650').line('M-40 35L40 35', BRASS, 1);
}

// A silver key whose bow is a small feather. About 40 by 150.
function featherKey(p) {
  p.path('M-3.4 6L-3.4 66L3.4 66L3.4 6Z', p.linear(SILVER, 0, 0, 1, 0)).rect(-6, 58, 12, 14, p.linear(SILVER, 0, 0, 1, 0), { stroke: '#46546a', 'stroke-width': 0.8 }).rect(-2.6, 66, 5.2, 6, '#1c2434').ellipse(0, 10, 7, 3.4, '#e8eef6', { stroke: '#5a6880', 'stroke-width': 0.8 });
  p.path('M0 10C-24 -4 -26 -44 -4 -80C-2 -76 0 -76 2 -80C24 -48 26 -6 0 10Z', p.linear(SILVER, 0, 0, 1, 1), { stroke: '#46546a', 'stroke-width': 1.2 });
  for (let i = 0; i < 9; i += 1) p.line(`M0 ${-i * 8}L-${17 - Math.abs(i - 3) * 1.8} ${-12 - i * 7.4}M0 ${-i * 8}L${17 - Math.abs(i - 3) * 1.8} ${-12 - i * 7.4}`, '#5a6880', 0.9);
  p.line('M0 10L-1 -76', '#ffffff', 2).path('M-20 -30l9 5l-8 3Z', '#46546a');
}

// ---- Things to look at ----

const things = {
  crest(p) {
    backdrop(p, '#44384a', '#0c080e', 0.5, 0.35);
    for (let x = 0; x < WIDE; x += 60) p.rect(x, 0, 60, HIGH, p.linear([['#ffffff', 0, 0.08], ['#ffffff', 0.3, 0], ['#000000', 1, 0.3]], 0, 0, 1, 0));
    p.group({ transform: 'translate(600 388)' }, () => {
      for (let i = 0; i < 40; i += 1) p.path('M-9 -346L0 -780L9 -346Z', i % 2 ? BRASS : '#6a4818', { transform: `rotate(${i * 9})`, opacity: 0.5 });
    });
    shade(p, 612, 402, 350, 345, 0.75, 20);
    put(p, 600, 338, 5, () => crest(p));
    p.path('M330 250A330 330 0 0 1 720 82L540 690A330 330 0 0 1 290 500Z', '#fff', { opacity: 0.05 }).glow(430, 190, 260, 200, '#ffe0a0', 0.35);
    p.vignette('#05030a', 0.8);
  },

  poster(p) {
    backdrop(p, '#2c4696', '#0a1034', 0.5, 0.2);
    for (let x = 30; x < WIDE; x += 90) p.rect(x, 0, 3, HIGH, '#0a1034', { opacity: 0.6 });
    shade(p, 620, 420, 330, 390, 0.7, 22);
    p.rect(290, 14, 620, 772, p.linear([['#f4f8ff', 0], ['#9aa8c4', 0.5], ['#5a688a', 1]], 0, 0, 1, 1));
    bevel(p, 290, 14, 620, 772, 16, '#aab8d4');
    p.clip('M314 38H886V762H314Z', () => p.group({ transform: 'translate(314 38)' }, () => posterArt(p, 572, 724)));
    p.path('M314 38L560 38L380 762L314 762Z', '#fff', { opacity: 0.06 }).glow(600, 20, 620, 330, '#fff0cc', 0.3);
    p.vignette('#03051a', 0.75);
  },

  'luggage-net'(p, see) {
    const freed = see.solved('luggage');
    backdrop(p, '#8a7452', '#1c1a1c', 0.45, 0.3);
    for (let x = 0; x < WIDE; x += 118) p.rect(x, 0, 114, 640, '#5a4a36', { opacity: 0.35 }).rect(x + 114, 0, 4, 640, '#1c1612', { opacity: 0.7 });
    surface(p, 640, '#5e4c38', 'plank');
    const place = (id, x, y, size, turn = 0) => put(p, x, y, size, () => piece(p, id, { tagged: freed }), turn);
    shade(p, 340, 704, 260, 22);
    shade(p, 850, 704, 330, 22);
    place('trunk', 300, 700, 5.6);
    place('violin', 300, 446, 5.6, -2);
    place('hatbox', 664, 700, 5.6);
    place('crocodile', 962, 700, 5.5);
    place('carpet', 900, 488, 5.6, 2);
    if (freed) p.line('M0 760C200 720 300 790 520 748S900 790 1200 742M0 786L160 736L330 790L520 740L700 792L900 744L1080 790L1200 756', '#c8ae7a', 6);
    else {
      let mesh = '';
      for (let i = -6; i < 17; i += 1) mesh += `M${i * 100} 470L${i * 100 + 330} 800M${i * 100 + 330} 470L${i * 100} 800`;
      p.line(mesh, '#3a2c18', 9, { opacity: 0.45 }).line(mesh, '#d8bf8a', 4.4, { opacity: 0.9 });
      p.line('M0 468Q600 486 1200 468', '#3a2c18', 15).line('M0 466Q600 484 1200 466', '#d8bf8a', 9);
    }
    p.glow(300, 60, 560, 420, '#ffc070', 0.35);
    p.vignette('#06070a', 0.85);
  },

  'cupboard-plate'(p, see) {
    const word = see.solved('menu') ? 'LINEN' : 'AAAAA';
    p.group({ filter: p.texture('plank') }, () => p.rect(-10, -10, 1220, 820, p.linear([['#b8784a', 0], ['#9a5e38', 0.5], ['#6a3c22', 1]], 0, 0, 1, 1)));
    bevel(p, 90, -60, 1020, 500, 22, '#a86a40', true);
    bevel(p, 90, 700, 1020, 300, 22, '#a86a40', true);
    put(p, 600, 210, 1, () => sunburst(p, 250, { rays: 19, light: '#f4dca4', dark: '#7a4a24' }));
    // The steward's label.
    shade(p, 606, 322, 330, 84, 0.5, 10);
    p.rect(270, 232, 660, 168, '#fbf4e0').rect(280, 242, 640, 148, 'none', { stroke: '#a8823a', 'stroke-width': 2 });
    p.text(600, 292, 'The word is changed every night', '#3a2a34', 32, { 'font-style': 'italic' }).text(600, 332, 'and hidden “in the usual place, at dinner”.', '#3a2a34', 32, { 'font-style': 'italic' }).text(600, 372, 'The Steward', '#7a5a4a', 22);
    for (const x of [286, 914]) p.circle(x, 316, 6, BRASS);
    // Five letter-wheels in a brass plate.
    shade(p, 606, 574, 400, 124, 0.6, 14);
    p.rect(200, 458, 800, 218, p.linear([['#f4d68a', 0], [BRASS, 0.4], ['#7a5218', 1]]), { rx: 14 });
    bevel(p, 214, 472, 772, 190, 8, BRASS);
    for (const [x, y] of [[230, 488], [970, 488], [230, 646], [970, 646]]) p.circle(x, y, 7, '#8a5e1c').line(`M${x - 4} ${y - 4}L${x + 4} ${y + 4}`, '#3a2408', 2);
    [...word].forEach((letter, i) => {
      const x = 262 + i * 138;
      const step = (by) => String.fromCharCode(65 + ((letter.charCodeAt(0) - 65 + by + 26) % 26));
      p.rect(x - 6, 484, 136, 166, '#2a1a0a', { rx: 6 }).rect(x, 488, 124, 158, p.linear([['#6a5a44', 0], ['#f4e8cc', 0.3], ['#fffaea', 0.5], ['#e8d8b4', 0.7], ['#5a4a38', 1]]));
      p.clip(`M${x} 488h124v158h-124Z`, () => {
        p.text(x + 62, 604, letter, '#2a1a24', 100, { 'font-weight': 700 });
        p.text(x + 62, 512, step(-1), '#2a1a24', 60, { 'font-weight': 700, opacity: 0.35 }).text(x + 62, 670, step(1), '#2a1a24', 60, { 'font-weight': 700, opacity: 0.35 });
        for (const y of [528, 618]) p.line(`M${x} ${y}h124`, '#8a7450', 2);
      });
    });
    // Somebody is knocking.
    if (!see.solved('menu')) for (const [side, x] of [[-1, 176], [1, 1024]]) for (let i = 0; i < 3; i += 1) p.line(`M${x + side * i * 22} ${526 - i * 16}Q${x + side * (20 + i * 26)} 566 ${x + side * i * 22} ${606 + i * 16}`, '#ffe9c0', 5 - i, { opacity: 0.7 - i * 0.18 });
    p.glow(600, 80, 640, 360, '#ffdca8', 0.28);
    p.vignette('#0e0604', 0.75);
  },

  'glass-item'(p) {
    behindTheBar(p);
    surface(p, 430, '#3a2228');
    shade(p, 610, 690, 470, 70);
    p.path('M250 440L950 440L1090 730L110 730Z', '#5a3218').path('M282 456L918 456L1040 706L160 706Z', p.linear([['#8a5630', 0], ['#b07a44', 1]])).path('M110 730L1090 730L1086 752L114 752Z', '#3a1e0e').line('M110 730L1090 730', '#d8a468', 3);
    // The upper part, in pieces.
    const glass = p.linear([['#8ab8ff', 0], [LIQUEURS.curacao, 0.4], ['#12307a', 1]], 0, 0, 1, 0);
    put(p, 330, 560, 1, () => p.path('M-110 -34L-20 -46L36 -58L22 -28L60 -14L30 6L48 30L-20 40L-108 24Z', glass, { opacity: 0.92, stroke: '#a8ccff', 'stroke-width': 2 }).rect(-168, -26, 66, 44, '#171018', { rx: 4 }).line('M-96 -20L16 -36', '#e4f0ff', 6, { opacity: 0.7 }).path('M-62 -26L-6 -34L4 -10L-10 20L-58 14Z', '#f4e8cc').text(-32, 0, 'CURA', '#3a2a4a', 18, { 'font-weight': 700, transform: 'rotate(-6 -32 0)' }), -12);
    for (const [x, y, d] of [[470, 640, 'M0 0L46 -26L62 12Z'], [830, 520, 'M0 0L30 -44L74 -20L50 14Z'], [900, 640, 'M0 0L54 -14L40 22Z'], [250, 660, 'M0 0L36 -20L44 10Z'], [760, 668, 'M0 0L22 -18L34 6Z']]) p.path(d, glass, { transform: `translate(${x} ${y})`, opacity: 0.9, stroke: '#a8ccff', 'stroke-width': 1.6 });
    // The base, clean and smooth.
    p.ellipse(670, 640, 190, 46, '#2a6ad8', { opacity: 0.35, filter: p.blur(12) });
    put(p, 660, 590, 2.5, () => blueBase(p));
    p.glow(660, 560, 260, 170, '#6aa4ff', 0.35);
    p.vignette('#07040a', 0.8);
  },

  'match-item'(p) {
    behindTheBar(p);
    surface(p, 470, '#3a2228');
    // Your glass.
    shade(p, 960, 700, 130, 20);
    p.path('M860 330C868 440 920 474 952 480L952 676C910 680 890 690 888 700L1032 700C1030 690 1010 680 968 676L968 480C1000 474 1052 440 1060 330Z', 'rgba(220,235,250,.22)', { stroke: '#e8f2fa', 'stroke-width': 4 }).ellipse(960, 330, 100, 18, 'rgba(255,240,210,.25)', { stroke: '#fff', 'stroke-width': 3 }).line('M884 350C892 420 920 450 940 460', '#fff', 6, { opacity: 0.6 });
    shade(p, 520, 706, 260, 30, 0.7);
    put(p, 500, 480, 4.9, () => matchbook(p), -5);
    p.glow(500, 470, 420, 330, '#ffd890', 0.2);
    p.vignette('#07040a', 0.8);
  },

  'opera-item'(p) {
    backdrop(p, '#3a5ab8', '#080e30', 0.45, 0.3);
    // The back of the seat and its cushion.
    p.path('M60 520C40 160 180 20 600 20C1020 20 1160 160 1140 520Z', p.linear([['#5a78cc', 0], ['#2c4696', 0.4], ['#141f56', 1]], 0, 0, 0.6, 1));
    for (let i = -4; i <= 4; i += 1) p.line(`M${600 + i * 104} 500Q${600 + i * 128} 240 ${600 + i * 96} 40`, '#101a4a', 6, { opacity: 0.6 }).line(`M${608 + i * 104} 500Q${608 + i * 128} 240 ${608 + i * 96} 40`, '#7a94dc', 2, { opacity: 0.5 });
    p.group({ filter: p.texture('cloth') }, () => p.path('M20 540C220 450 980 450 1180 540L1230 830L-30 830Z', p.radial([['#6a88dc', 0], ['#34509e', 0.5], ['#141f56', 1]], 0.48, 0.3, 0.75)));
    p.line('M20 540C220 450 980 450 1180 540', '#c4d0e4', 6);
    shade(p, 612, 706, 300, 42, 0.65, 18);
    put(p, 600, 690, 10.6, () => operaGlasses(p), -3);
    p.glow(420, 260, 420, 320, '#dce8ff', 0.3);
    p.vignette('#03051a', 0.8);
  },
};

// ---- Solved ----

const solved = {
  cocktail(p) {
    behindTheBar(p);
    surface(p, 560, '#3a2228');
    shade(p, 610, 720, 400, 40);
    p.ellipse(600, 706, 380, 62, '#5a6474').ellipse(600, 698, 380, 60, p.linear([['#8a96a8', 0], ['#f4f8fc', 0.45], ['#aab6c4', 0.6], ['#5a6678', 1]], 0, 0, 1, 0.3)).ellipse(600, 698, 330, 48, 'none', { stroke: '#ffffff', 'stroke-width': 2, opacity: 0.7 });
    p.ellipse(600, 712, 120, 20, '#c4202e', { opacity: 0.3, filter: p.blur(8) });
    p.glow(600, 400, 380, 420, '#ffe2a0', 0.5);
    put(p, 600, 700, 18, () => tallGlass(p, MERIDIAN));
    p.line('M760 716L960 676', '#e8eef4', 9).ellipse(986, 670, 36, 13, '#e8eef4', { transform: 'rotate(-11 986 670)' }).line('M790 706q12 -14 26 4q12 -16 26 2q12 -16 26 0', '#7a8696', 4);
    p.vignette('#07040a', 0.8);
  },

  luggage(p) {
    // Down into the courier's trunk.
    p.rect(0, 0, WIDE, HIGH, '#1c2840');
    bevel(p, 0, 0, WIDE, HIGH, 54, '#3e5072');
    for (const [x, y, turn] of [[0, 0, 0], [WIDE, 0, 90], [WIDE, HIGH, 180], [0, HIGH, 270]]) p.path('M0 0L190 0L160 50L50 50L50 160L0 190Z', p.linear(SILVER, 0, 0, 1, 1), { transform: `translate(${x} ${y}) rotate(${turn})` }).circle(x + (x ? -26 : 26), y + (y ? -26 : 26), 9, '#5a6880');
    p.group({ filter: p.texture('cloth') }, () => p.rect(54, 54, 1092, 692, p.radial([['#b03458', 0], ['#7a1f38', 0.55], ['#3a0a1c', 1]], 0.42, 0.35, 0.75)));
    for (let row = 0; row < 6; row += 1) for (let i = 0; i < 9; i += 1) {
      const [x, y] = [110 + i * 130 + (row % 2) * 65, 110 + row * 118];
      if (x < 1130) p.circle(x, y, 7, '#4a0f24').circle(x - 2, y - 2, 3, '#e88aa4').line(`M${x} ${y}l65 59M${x} ${y}l-65 59`, '#4a0f24', 2, { opacity: 0.45 });
    }
    const hollow = 'M-90 10C-60 -50 -10 -62 40 -50C50 -84 92 -88 106 -58L138 -48L107 -36C100 4 60 40 10 40C-20 40 -48 34 -70 26L-158 56L-146 18Z';
    put(p, 500, 380, 2.3, () => {
      p.path(hollow, '#d8587a', { transform: 'translate(3 4)', opacity: 0.7 }).path(hollow, p.radial([['#1c0410', 0], ['#3a0a1c', 1]], 0.5, 0.6));
      p.path('M-60 6C-40 -36 0 -46 40 -38', 'none', { stroke: '#0c0208', 'stroke-width': 7, opacity: 0.6 }).line('M-60 22C-30 34 20 36 50 24', '#7a2440', 2);
    });
    // One corner of the lining has come away.
    p.path('M1146 470L1146 746L770 746C860 720 1010 610 1146 470Z', '#14060c').path('M1146 470C1060 520 960 540 900 520C880 600 830 690 770 746C880 700 1050 600 1146 470Z', p.linear([['#e07a98', 0], ['#93284a', 1]], 0, 0, 1, 1));
    put(p, 1000, 664, 1, () => {
      p.rect(-130, -64, 230, 150, '#fbf4e0', { stroke: '#b8a478', 'stroke-width': 2 }).path('M-130 -64L-15 20L100 -64', 'none', { stroke: '#b8a478', 'stroke-width': 3 }).circle(-15, 22, 17, '#8a2444');
    }, -14);
    shade(p, 852, 640, 60, 20, 0.5, 8);
    put(p, 846, 590, 1.9, () => featherKey(p), 58);
    p.glow(846, 590, 170, 150, '#dce8ff', 0.4);
    p.vignette('#0a0408', 0.65);
  },

  clock(p) {
    backdrop(p, '#2c4696', '#0a1034', 0.5, 0.3);
    for (let x = 30; x < WIDE; x += 90) p.rect(x, 0, 3, HIGH, '#0a1034', { opacity: 0.6 });
    shade(p, 760, 420, 340, 340, 0.7, 24);
    p.circle(740, 400, 336, p.linear([['#f6e2a8', 0], [BRASS, 0.4], ['#5a3812', 1]], 0, 0, 1, 1)).circle(740, 400, 292, p.radial([['#2c1c2c', 0], ['#0a060c', 1]], 0.5, 0.4, 0.6));
    p.path('M448 400A292 292 0 0 1 740 108A320 320 0 0 0 494 400A320 320 0 0 0 740 692A292 292 0 0 1 448 400Z', '#000', { opacity: 0.6 });
    // The key to the Dining Car, on its hook.
    p.line('M740 150L740 196C740 214 722 214 722 200', BRASS, 9).glow(740, 390, 230, 270, '#ffd890', 0.45);
    put(p, 740, 366, 2.7, () => key(p, '#e0a83c'));
    p.line('M700 262C660 330 650 380 654 420', '#d8c49a', 3).path('M610 420L698 410L706 520L618 530Z', '#fbf2dc', { stroke: '#a8823a', 'stroke-width': 2 });
    p.text(658, 466, 'DINING', '#5a2a3a', 18, { 'font-weight': 700, transform: 'rotate(-6 658 466)' }).text(660, 490, 'CAR', '#5a2a3a', 18, { 'font-weight': 700, transform: 'rotate(-6 660 490)' });
    // Its face, swung open like a porthole.
    p.group({ transform: 'translate(262 400) skewY(-7) scale(3.1 7)' }, () => clockFace(p, { hour: 11, minute: 24 }));
    for (const y of [270, 530]) p.rect(392, y - 22, 40, 44, BRASS, { rx: 6 }).line(`M412 ${y - 20}L412 ${y + 20}`, '#5a3812', 3);
    p.glow(260, 200, 330, 300, '#fff0cc', 0.3);
    p.vignette('#03051a', 0.75);
  },

  menu(p) {
    backdrop(p, '#d8c09a', '#6a4a34', 0.4, 0.3);
    // Shelves of linen, and the open door.
    p.rect(230, 0, 640, HIGH, '#8a5434').rect(262, 0, 576, HIGH, p.linear([['#3a2418', 0], ['#1c100c', 1]], 0, 0, 1, 0));
    for (let row = 0; row < 4; row += 1) {
      const y = 170 + row * 200;
      p.rect(262, y, 576, 16, '#b88656');
      for (let i = 0; i < 5; i += 1) { const inset = p.random(0, 14); p.rect(280 + inset, y - 26 - i * 25, 540 - inset * 2, 23, p.linear([['#fffaf0', 0], ['#c8bcc8', 1]], 0, 0, 1, 0), { rx: 8 }).line(`M${290 + inset} ${y - 8 - i * 25}h500`, '#a89cac', 1.4); }
    }
    p.path('M838 0L1130 -60L1130 860L838 800Z', p.linear([['#7a4628', 0], ['#b0703f', 1]], 0, 0, 1, 0)).path('M880 372L1090 372L1090 486L880 474Z', BRASS);
    [...'LINEN'].forEach((letter, i) => p.path(`M${890 + i * 39} ${383}h35v${84 + i * 1.6}l-35 -1.6Z`, '#fbf2dc').text(907 + i * 39, 442, letter, '#2a1a24', 40, { 'font-weight': 700 }));
    shade(p, 560, 520, 330, 330, 0.55, 30);
    // Moreau, with half the linen.
    put(p, 540, 300, 2.5, () => {
      bust(p, 'moreau');
      p.path('M-104 74C-84 52 -52 52 -44 70C-34 110 -42 170 -36 214L-116 214C-112 160 -120 110 -104 74Z', p.linear([['#ffffff', 0], ['#cfc4d4', 1]], 0, 0, 1, 0), { stroke: '#b0a4b8', 'stroke-width': 1 }).line('M-92 84C-84 120 -90 160 -88 210M-66 74C-58 120 -66 160 -62 210', '#b8acc0', 1.6);
    });
    p.glow(520, 120, 520, 360, '#ffe6b8', 0.3);
    p.vignette('#120806', 0.7);
  },

  lantern(p) {
    p.group({ filter: p.texture('wood') }, () => p.rect(-10, -10, 1220, 820, '#241a2c'));
    shade(p, 640, 420, 520, 290, 0.6, 20);
    const [w, h] = [1010, 560];
    const sheet = { transform: 'translate(130 92) rotate(-2)' };
    // The dining car is the last one. The champagne cabinet is on its far side.
    const step = (w * 0.88) / 7;
    const x = w * 0.06 + step * 6;
    p.group(sheet, () => {
      carriagePlan(p, w, h, { read: true });
      p.rect(x + step * 0.52, h * 0.37, step * 0.26, h * 0.07, '#7a9ac8', { stroke: '#4a6aa0', 'stroke-width': 3 });
      for (const t of [0.25, 0.5, 0.75]) p.line(`M${w * t} 0L${w * t} ${h}`, '#7aa0d8', 2, { opacity: 0.6 });
    });
    p.rect(0, 0, WIDE, HIGH, p.radial([['#5a9aff', 0, 0.15], ['#1c3a9a', 0.6, 0.35], ['#050a2c', 1, 0.8]], 0.62, 0.45, 0.75));
    p.beam([[230, 560], [520, 60], [1160, 160], [1080, 640]], '#7ab0ff', 0.4, 30);
    p.group(sheet, () => {
      const [cx, cy] = [x + step * 0.65, h * 0.355];
      p.line(`M${cx - 34} ${cy - 34}L${cx + 34} ${cy + 34}M${cx + 34} ${cy - 34}L${cx - 34} ${cy + 34}`, '#14020a', 15);
    });
    shade(p, 200, 780, 170, 24);
    put(p, 190, 776, 7, () => signalLamp(p, { glass: '#4a8cff' }));
    p.glow(190, 664, 210, 200, '#8ab8ff', 0.8);
    p.vignette('#03051a', 0.6);
  },

  nightingale(p) {
    backdrop(p, '#a8705a', '#24121a', 0.5, 0.42);
    p.group({ filter: p.blur(16), opacity: 0.6 }, () => { for (const [x, y, r] of [[130, 250, 80], [1080, 230, 90], [240, 520, 50], [990, 500, 56]]) p.circle(x, y, r, '#ffd09a'); });
    surface(p, 690, '#d8ccc0', 'cloth');
    p.glow(600, 400, 540, 460, '#e8f2ff', 0.55);
    for (let i = 0; i < 6; i += 1) p.path(`M${740 + i * 66} ${170 - i * 16}Q${800 + i * 84} 264 ${740 + i * 66} ${356 + i * 16}`, 'none', { stroke: '#fff2cc', 'stroke-width': 7 - i, 'stroke-linecap': 'round', opacity: 0.75 - i * 0.11 });
    shade(p, 610, 782, 160, 16, 0.5, 8);
    put(p, 600, 502, 4.4, () => nightingale(p, { head: 1, wing: 'left', tail: 'low', stone: 'jade' }));
    p.glow(696, 526, 120, 110, '#4af0a0', 0.5);
    p.vignette('#10060a', 0.75);
  },

  impostor(p) {
    p.group({ filter: p.texture('cloth') }, () => p.rect(-10, -10, 1220, 820, p.radial([['#3f8a5e', 0], ['#1f5238', 0.55], ['#0a2016', 1]], 0.5, 0.4, 0.75)));
    // The Contessa has dealt somebody in.
    const suits = { heart: ['M0 14C-20 0 -14 -16 0 -6C14 -16 20 0 0 14Z', '#c4202e'], spade: ['M0 -14C-20 2 -10 12 -2 6L-5 15L5 15L2 6C10 12 20 2 0 -14Z', '#1c1624'], diamond: ['M0 -16L12 0L0 16L-12 0Z', '#c4202e'] };
    [['heart', 'Q'], ['spade', '7'], ['diamond', '9'], ['spade', 'K'], ['heart', '3']].forEach(([suit, rank], i) => {
      put(p, 870, 560, 1, () => {
        const [d, colour] = suits[suit];
        p.rect(-84, -392, 168, 240, '#000', { rx: 14, opacity: 0.35, filter: p.blur(8) }).rect(-86, -400, 168, 240, '#fffaf0', { rx: 14, stroke: '#b8a890', 'stroke-width': 2 });
        p.text(-60, -354, rank, colour, 40, { 'font-weight': 700 }).path(d, colour, { transform: 'translate(-60 -328) scale(1.1)' }).path(d, colour, { transform: 'translate(-2 -272) scale(3)' });
      }, -38 + i * 17);
    });
    // The rented beard.
    shade(p, 350, 390, 210, 130, 0.55, 20);
    put(p, 340, 330, 11, () => {
      p.line('M-14 -9C-20 -15 -18 -21 -13 -21M14 -9C20 -15 18 -21 13 -21', '#e8d8b8', 0.8);
      p.path('M-14 -9C-12 -14 -6 -13 0 -10C6 -13 12 -14 14 -9C16 -1 10 9 5 10L3 13L0 10L-4 13L-6 9C-11 8 -16 -1 -14 -9Z', p.linear([['#b8aea4', 0], ['#7a7068', 0.6], ['#4a423c', 1]]), { stroke: '#3a322c', 'stroke-width': 0.4 }).path('M-6 -6C-3 -8 3 -8 6 -6C4 -3 -4 -3 -6 -6Z', '#1f5238');
      for (let i = -6; i <= 6; i += 1) p.line(`M${i * 1.7} ${-3 + Math.abs(i) * -0.7}Q${i * 2} 3 ${i * 1.2} ${9 - Math.abs(i)}`, i % 2 ? '#d8d0c8' : '#5a524a', 0.5);
    }, -8);
    // The key to the Signal Desk.
    shade(p, 506, 664, 130, 26, 0.6, 12);
    put(p, 500, 650, 1.9, () => key(p, '#c8923c'), 74);
    p.glow(490, 640, 220, 140, '#ffe0a0', 0.35).glow(560, 60, 660, 360, '#ffe6b0', 0.25);
    p.vignette('#04100a', 0.8);
  },

  levers(p) {
    mountains(p, WIDE, HIGH * 0.86, { moon: [0.78, 0.18] });
    p.path('M-10 810L-10 560C200 500 400 520 620 500C860 480 1040 520 1210 500L1210 810Z', p.linear([['#7c98c0', 0], ['#dce8f8', 1]]));
    // A dark valley on the left, with the viaduct across it.
    p.path('M-10 640C120 560 330 548 470 566C360 620 200 700 -10 760Z', '#0e1a34');
    for (let i = 0; i < 5; i += 1) p.path(`M${-6 + i * 92} ${574 - i * 10}h92v${120 - i * 24}h-18v${-60 + i * 12}a28 28 0 0 0 -56 0v${60 - i * 12}h-18Z`, i % 2 ? '#5a6a8a' : '#6a7a9a');
    const track = (d) => p.line(d, '#1c1a2a', 26).line(d, '#6a5a5a', 18, { 'stroke-dasharray': '5 12', 'stroke-linecap': 'butt' });
    track('M600 830C596 700 560 610 440 566C300 536 140 566 -20 580');
    track('M600 830C606 700 660 600 800 548C900 520 1010 520 1220 540');
    p.line('M588 830C584 700 548 604 434 560C300 530 140 560 -20 574M612 830C608 700 572 616 446 572C300 542 140 572 -20 586', '#f0f6ff', 3.4);
    p.line('M588 830C594 694 650 594 796 542C900 514 1010 514 1220 534M612 830C618 706 670 606 804 554C900 526 1010 526 1220 546', '#7a88a8', 2.6);
    const lamp = (x, y, size, colour) => p.line(`M${x} ${y}L${x} ${y - 150 * size}`, '#14121c', 9 * size).circle(x, y - 150 * size, 13 * size, colour).circle(x - 3 * size, y - 153 * size, 5 * size, '#fff', { opacity: 0.7 }).glow(x, y - 150 * size, 110 * size, 110 * size, colour, 0.9);
    lamp(900, 520, 0.6, '#ff4a3a');
    for (const [x, y, size] of [[90, 560, 0.5], [210, 548, 0.65], [350, 552, 0.85], [470, 640, 1.25]]) lamp(x, y, size, '#5af09a');
    p.beam([[560, 800], [640, 800], [520, 590], [330, 540]], '#fff0c0', 0.4, 26);
    p.vignette('#03050f', 0.75, 0.42, 0.55);
  },

  // For the last page: the first pink light, a hundred metres up.
  ending(p) {
    mountains(p, WIDE, HIGH, { dawn: true });
    p.group({ filter: p.blur(18) }, () => p.path('M-20 640C260 560 420 650 640 610S1040 560 1220 640L1220 820L-20 820Z', '#ffd8cc', { opacity: 0.75 }));
    p.path('M420 820C520 760 640 750 700 700C660 690 640 684 690 672L742 676C770 700 720 760 700 820Z', '#ffe8dc', { opacity: 0.85 });
    const deck = 420;
    for (let i = 0; i < 9; i += 1) {
      const x = -30 + i * 142;
      const stone = p.linear([['#d8a89c', 0], ['#8a6a80', 0.5], ['#5a4a70', 1]], 0, 0, 1, 0);
      p.path(`M${x} ${deck}h142v96h-8a54 54 0 0 0 -108 0h-26Z`, stone).path(`M${x} ${deck + 90}h26l6 330h-40Z`, stone);
    }
    p.group({ filter: p.blur(20) }, () => p.path('M-20 720C200 640 420 740 700 690S1060 660 1220 720L1220 830L-20 830Z', '#ffe4d8', { opacity: 0.9 }));
    p.rect(-10, deck - 12, 1220, 16, '#b88a8a').line(`M0 ${deck - 13}H1200`, '#ffe8d8', 3);
    // The train, running left.
    for (let i = 0; i < 5; i += 1) {
      const x = 372 + i * 172;
      p.rect(x, deck - 82, 164, 60, p.linear([['#3a4a8a', 0], ['#1c2654', 1]]), { rx: 5 }).path(`M${x} ${deck - 80}q82 -18 164 0Z`, '#e8c8c4').rect(x, deck - 44, 164, 3, '#e8c46a');
      for (let k = 0; k < 6; k += 1) p.rect(x + 12 + k * 25, deck - 71, 16, 20, '#ffe6a0', { rx: 2 });
      for (const k of [28, 48, 116, 136]) p.circle(x + k, deck - 18, 8, '#1c1a2c');
    }
    p.path(`M200 ${deck - 22}L200 ${deck - 66}C200 ${deck - 78} 210 ${deck - 80} 220 ${deck - 80}L306 ${deck - 80}L306 ${deck - 98}L362 ${deck - 98}L362 ${deck - 22}Z`, p.linear([['#5a5a7a', 0], ['#1c1a2c', 0.6]])).path(`M218 ${deck - 78}l-5 -26h24l-5 26Z`, '#1c1a2c').rect(320, deck - 88, 24, 24, '#ffe6a0');
    for (const [x, r] of [[226, 9], [258, 16], [296, 16], [334, 16]]) p.circle(x, deck - 8 - r, r, '#2a2438', { stroke: '#c88a7a', 'stroke-width': 2.4 });
    p.group({ filter: p.blur(9) }, () => { for (const [x, y, r, o] of [[232, 292, 20, 0.95], [274, 262, 32, 0.9], [340, 232, 44, 0.8], [430, 204, 56, 0.65], [548, 180, 66, 0.5], [690, 164, 72, 0.34]]) p.ellipse(x, y, r * 1.4, r, '#fff0ea', { opacity: o }); });
    p.glow(860, 300, 560, 330, '#ffc8a0', 0.45);
    p.vignette('#24143a', 0.5);
  },
};

// ---- Carried. Each is centred on a clear 400 by 400. ----

const items = {
  'blue-glass': (p) => put(p, 200, 194, 2.8, () => blueBase(p)),
  'opera-glasses': (p) => put(p, 200, 316, 6.4, () => operaGlasses(p)),
  matchbook: (p) => put(p, 200, 246, 2.7, () => matchbook(p), -6),
  'winding-key': (p) => put(p, 196, 206, 2.3, () => featherKey(p), 24),
  lantern: (p) => put(p, 200, 362, 6.3, () => signalLamp(p)),
  plan: (p) =>
    put(p, 200, 200, 1, () => {
      p.group({ transform: 'translate(-170 -118)' }, () => {
        carriagePlan(p, 340, 236);
        p.path('M113 0H227V236H113Z', '#0a1a4a', { opacity: 0.16 }).line('M113 0V236M227 0V236', '#f4f8ff', 2.4, { opacity: 0.7 });
      });
    }, -7),
  nightingale: (p) => put(p, 200, 214, 2.6, () => nightingale(p)),
  'desk-key': (p) =>
    put(p, 200, 206, 2.5, () => {
      p.line('M0 -54C-30 -76 -46 -40 -40 -10S-46 40 -36 58', '#8a5a1c', 5).line('M0 -54C-30 -76 -46 -40 -40 -10S-46 40 -36 58', '#ffe6a4', 2.6, { 'stroke-dasharray': '3.4 4' });
      key(p, '#c8923c');
    }, 14),
};

export default { ...things, ...solved, ...Object.fromEntries(Object.entries(items).map(([id, paint]) => [`item:${id}`, paint])) };
