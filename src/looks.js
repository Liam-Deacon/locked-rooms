// Drawings for the puzzle controls: bells, bottles, enamel flowers and so on.
// All of them are decoration beside a labelled control, so they are hidden from
// assistive technology, and none of them says whether an answer is right.

// Authored markup only. Nothing a player types ever reaches this.
export function draw(width, height, markup, className = '') {
  const box = document.createElement('div');
  box.innerHTML = `<svg class="look-art ${className}" viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">${markup}</svg>`;
  return box.firstChild;
}

// Gradients are shared by every drawing on the page, so they are added once.
const shade = (id, stops, angle = 'x2="1" y2="1"') =>
  `<linearGradient id="look-${id}" ${angle}>${stops.map(([at, colour]) => `<stop offset="${at}" stop-color="${colour}"/>`).join('')}</linearGradient>`;

const DEFS = [
  shade('brass', [[0, '#fbe3a0'], [0.35, '#d9a441'], [0.7, '#8a5a1c'], [1, '#c99a48']]),
  shade('brass-round', [[0, '#7a4d17'], [0.3, '#f7dc94'], [0.55, '#c78f35'], [1, '#5f3a10']], 'x2="1" y2="0"'),
  shade('silver', [[0, '#ffffff'], [0.4, '#bcc8d4'], [0.75, '#6d7a8a'], [1, '#aab6c4']]),
  shade('steel', [[0, '#7e8e9c'], [0.5, '#48555f'], [1, '#242d35']]),
  shade('wood', [[0, '#7a4527'], [0.5, '#5a2f19'], [1, '#381b0d']]),
  shade('enamel', [[0, '#fffdf2'], [1, '#d6d9c0']]),
].join('');

export function installDefs() {
  if (document.querySelector('#look-defs')) return;
  const node = draw(0, 0, `<defs>${DEFS}</defs>`);
  node.id = 'look-defs';
  node.setAttribute('width', '0');
  node.setAttribute('height', '0');
  node.style.position = 'absolute';
  document.body.append(node);
}

const BRASS = 'url(#look-brass)';
const ROUND = 'url(#look-brass-round)';
const SILVER = 'url(#look-silver)';
const STEEL = 'url(#look-steel)';
const WOOD = 'url(#look-wood)';

// ---- The bell-board: a bell on a coiled spring ----------------------------

export const bell = () =>
  draw(
    100,
    110,
    `<path d="M50 6V0M34 14C34 2 66 2 66 14S40 24 42 15S60 10 58 18" fill="none" stroke="#c79a4a" stroke-width="3.5"/>
    <g class="swing"><path d="M50 20V34" stroke="#8a5a1c" stroke-width="5"/>
    <path d="M50 30C28 30 28 62 20 78Q15 86 12 88H88Q85 86 80 78C72 62 72 30 50 30Z" fill="${ROUND}" stroke="#4a2c0a" stroke-width="1.5"/>
    <path d="M12 88Q50 98 88 88L86 82Q50 91 14 82Z" fill="#f4d58a" stroke="#4a2c0a" stroke-width="1"/>
    <path d="M36 42Q32 58 28 74" stroke="#fff3cf" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.75"/>
    <circle cx="50" cy="96" r="7" fill="#7a4d17"/><circle cx="48" cy="94" r="2.4" fill="#f7dc94"/></g>`,
    'bell',
  );

// ---- Enamel flowers -------------------------------------------------------

const petals = (n, path, fill, extra = '') =>
  Array.from({ length: n }, (_, i) => `<path d="${path}" fill="${fill}" ${extra} transform="rotate(${(i * 360) / n})"/>`).join('');

const STEM = 'stroke="#3f7a3c" stroke-width="3.5" fill="none" stroke-linecap="round"';

const FLOWERS = {
  bluebell: `<path d="M44 104C48 70 40 46 66 30Q80 22 88 34" ${STEM}/><path d="M46 104Q30 76 34 52Q46 78 48 104Z" fill="#4f9148"/>
    ${[[88, 36, 1], [72, 44, 0.95], [57, 56, 0.9]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 0Q-10 14 -13 22L-6 19L0 24L6 19L13 22Q10 14 8 0Q0 -7 -8 0Z" fill="#4468c8" stroke="#22387c" stroke-width="1.2"/><path d="M-4 3Q-5 12 -6 17" stroke="#a9bdf2" stroke-width="2" fill="none"/></g>`).join('')}`,
  foxglove: `<path d="M60 106V20" ${STEM}/><path d="M60 104Q34 98 28 80Q52 82 60 104Q84 98 92 82Q68 82 60 104Z" fill="#4f9148"/>
    ${[[46, 74, 1], [74, 68, 1], [47, 54, 0.88], [72, 48, 0.84], [51, 36, 0.7], [68, 31, 0.62]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${x < 60 ? -s : s} ${s}) rotate(-24)"><path d="M-10 -6Q2 -12 14 -8Q19 2 14 10Q2 13 -10 6Z" fill="#c0508e" stroke="#75224f" stroke-width="1.2"/><ellipse cx="13" cy="1" rx="4" ry="8" fill="#f7d3e6"/><circle cx="12" cy="3" r="1.4" fill="#75224f"/></g>`).join('')}<circle cx="60" cy="19" r="4" fill="#7fae62"/>`,
  hyacinth: `<path d="M60 106V34" ${STEM}/><path d="M58 106Q34 84 30 54Q52 74 60 106Q68 74 90 54Q86 84 62 106Z" fill="#4f9148"/>
    ${[[60, 26], [50, 34], [70, 34], [44, 46], [60, 43], [76, 46], [46, 60], [61, 58], [75, 60], [53, 72], [68, 72]].map(([x, y]) => `<g transform="translate(${x} ${y})">${petals(6, 'M0 0Q-4 -6 0 -11Q4 -6 0 0Z', '#8a62c4', 'stroke="#4c2f7e" stroke-width="0.7"')}<circle r="2" fill="#e6d8fb"/></g>`).join('')}`,
  rosemary: `<path d="M60 106Q56 60 62 16" ${STEM}/>
    ${Array.from({ length: 10 }, (_, i) => { const y = 98 - i * 8.4; const r = 25 - i * 1.4; return `<path d="M60 ${y}Q${60 - r * 0.7} ${y - 4} ${60 - r} ${y - 14}M60 ${y}Q${60 + r * 0.7} ${y - 4} ${60 + r} ${y - 14}" stroke="#5d8a6a" stroke-width="4.5" stroke-linecap="round" fill="none"/>`; }).join('')}
    ${[[52, 66], [70, 58], [53, 45], [68, 38], [60, 28]].map(([x, y]) => `<g transform="translate(${x} ${y})">${petals(4, 'M0 0Q-4 -5 0 -9Q4 -5 0 0Z', '#8fb2ec', 'stroke="#46639c" stroke-width="0.7"')}</g>`).join('')}`,
  snowdrop: `<path d="M40 106Q40 50 58 28Q70 18 76 34" ${STEM}/><path d="M42 106Q22 70 32 40Q42 72 46 106ZM46 106Q54 76 48 54Q60 80 50 106Z" fill="#4f9148"/>
    <g transform="translate(77 38)"><path d="M-4 -4Q0 -9 4 -4L5 3H-5Z" fill="#3f7a3c"/><path d="M-3 2Q-20 14 -14 38Q-3 28 0 4Q3 28 14 38Q20 14 3 2Z" fill="#ffffff" stroke="#8b9a8d" stroke-width="1.2"/><path d="M-6 6Q-9 28 0 40Q9 28 6 6Z" fill="#f7fbf5" stroke="#8b9a8d" stroke-width="1"/><path d="M-3 33L0 28L3 33" stroke="#4f9148" stroke-width="2.4" fill="none"/></g>`,
  rose: `<path d="M60 108V62" ${STEM}/><path d="M60 96Q36 96 30 80Q52 74 60 96Q84 92 90 76Q68 72 60 96Z" fill="#4f9148"/>
    <g transform="translate(60 44)">${petals(5, 'M0 0Q-26 -12 -15 -29Q0 -38 15 -29Q26 -12 0 0Z', '#f0bf3a', 'stroke="#a37312" stroke-width="1.3"')}${petals(5, 'M0 0Q-15 -7 -9 -18Q0 -23 9 -18Q15 -7 0 0Z', '#f8d566', 'stroke="#a37312" stroke-width="1"')}<path d="M-6 0Q0 -9 6 -1Q2 7 -4 4Q-3 -1 1 0" fill="none" stroke="#a37312" stroke-width="1.6"/></g>`,
};

export const flower = (id) =>
  draw(
    120,
    124,
    `<ellipse cx="60" cy="64" rx="57" ry="57" fill="${BRASS}" stroke="#4a2c0a"/><circle cx="60" cy="62" r="50" fill="url(#look-enamel)" stroke="#6a4210" stroke-width="2"/>
    <g transform="translate(13 11) scale(0.79)">${FLOWERS[id] ?? ''}</g><path d="M22 40A44 44 0 0 1 62 16" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.7"/>`,
    'flower',
  );

// ---- The bar --------------------------------------------------------------

const BOTTLES = {
  chartreuse: 'M34 4H46V30Q64 40 64 60V116H16V60Q16 40 34 30Z',
  cognac: 'M35 4H45V34Q70 48 70 82Q70 116 40 116Q10 116 10 82Q10 48 35 34Z',
  cream: 'M32 8H48V24Q58 34 58 48V116H22V48Q22 34 32 24Z',
  cacao: 'M34 4H46V38L66 52V116H14V52L34 38Z',
  curacao: 'M35 4H45V36Q48 44 60 116H20Q32 44 35 36Z',
  grenadine: 'M34 4H46V44Q60 50 60 66V116H20V66Q20 50 34 44Z',
};

export const bottle = (id) => {
  const outline = BOTTLES[id] ?? BOTTLES.grenadine;
  return draw(
    80,
    122,
    `<clipPath id="look-in-${id}"><path d="${outline}"/></clipPath>
    <g clip-path="url(#look-in-${id})"><path d="M0 0H80V122H0Z" fill="#dfeaf0" opacity="0.2"/><path d="M0 46H80V122H0Z" style="fill:var(--tone)"/><path d="M0 46H80V50H0Z" fill="#fff" opacity="0.4"/>
    <path d="M58 40H80V122H58Z" fill="#000" opacity="0.25"/><path d="M22 40Q17 70 20 110" stroke="#fff" stroke-width="5" fill="none" opacity="0.55"/></g>
    <path d="${outline}" fill="none" stroke="#e9eef5" stroke-width="2" opacity="0.7"/><path d="M32 0H48V12H32Z" fill="#e3c069" stroke="#6a4a10"/>
    <path d="M22 74H58V98H22Z" fill="#f6ecd0" stroke="#8a6a2a"/><path d="M27 82H53M31 90H49" stroke="#6a4a10" stroke-width="2"/>`,
    'bottle',
  );
};

// A tall glass, filled in the order the player pours.
export function tallGlass(poured, size, fresh) {
  const depth = 150 / size;
  const bands = poured
    .map((id, i) => `<g data-tone="${id}" class="${fresh && i === poured.length - 1 ? 'fresh' : ''}"><path d="M20 ${176 - depth * (i + 1)}H80V${176.5 - depth * i}H20Z" style="fill:var(--tone)"/><path d="M20 ${176 - depth * (i + 1)}H80" stroke="#fff" stroke-width="1.5" opacity="0.5"/></g>`)
    .join('');
  return draw(
    100,
    216,
    `<clipPath id="look-in-glass"><path d="M22 8H78L72 178H28Z"/></clipPath><ellipse cx="50" cy="206" rx="34" ry="6" fill="#000" opacity="0.5"/>
    <path d="M22 8H78L72 178H28Z" fill="#dce8f4" opacity="0.13"/><g clip-path="url(#look-in-glass)">${bands}</g>
    <path d="M22 8H78L72 182Q70 194 82 202Q50 212 18 202Q30 194 28 182Z" fill="none" stroke="#eef4fb" stroke-width="2.5" opacity="0.85"/>
    <path d="M32 16L36 170" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.45"/><ellipse cx="50" cy="8" rx="28" ry="4" fill="none" stroke="#fff" stroke-width="2" opacity="0.8"/>`,
    'tall-glass',
  );
}

// ---- Luggage --------------------------------------------------------------

const LUGGAGE = {
  violin: `<path d="M12 72Q6 52 26 46Q40 44 48 50Q58 54 66 48Q92 34 116 44Q136 54 134 72Q132 92 110 94Q86 96 68 86Q56 80 46 86Q20 96 12 72Z" fill="#2c2430" stroke="#0c080e" stroke-width="3"/><path d="M20 62Q40 52 66 58T126 58" stroke="#6d5f74" stroke-width="3" fill="none"/><path d="M62 44Q72 30 84 41" stroke="#8a5a34" stroke-width="6" fill="none"/><path d="M40 68H50V76H40ZM98 68H108V76H98Z" fill="${BRASS}"/>`,
  carpet: `<path d="M14 50H126L134 98H6Z" fill="#7c2f35" stroke="#33090f" stroke-width="3"/><path d="M20 62L34 76L48 62L62 76L76 62L90 76L104 62L118 76M16 80L30 94L46 80L62 94L78 80L94 94L110 80L126 94" stroke="#d6a24a" stroke-width="4" fill="none"/><path d="M12 42H128V54H12Z" fill="${WOOD}"/><path d="M46 42Q46 18 70 18T94 42" stroke="#4a2a18" stroke-width="7" fill="none"/><path d="M64 46H76V60H64Z" fill="${BRASS}"/>`,
  hatbox: `<path d="M24 46V92Q70 110 116 92V46Z" fill="#f4e4d4"/>${[30, 50, 70, 90, 108].map((x) => `<path d="M${x - 5} 48V${x < 40 || x > 100 ? 95 : 101}H${x + 5}V48Z" fill="#c4697c"/>`).join('')}<ellipse cx="70" cy="42" rx="50" ry="13" fill="#e8b9b4" stroke="#7c3442" stroke-width="2.5"/><path d="M20 42V54Q70 72 120 54V42Q70 60 20 42Z" fill="#c4697c" stroke="#7c3442" stroke-width="2"/><path d="M70 42Q52 26 56 40Q60 46 70 42Q88 26 84 40Q80 46 70 42" fill="#7c3442"/>`,
  crocodile: `<path d="M12 40Q12 34 18 34H122Q128 34 128 40V96H12Z" fill="#4c5a2c" stroke="#1b2410" stroke-width="3"/>${Array.from({ length: 24 }, (_, i) => `<rect x="${17 + (i % 8) * 13.6}" y="${40 + Math.floor(i / 8) * 18}" width="11" height="14" rx="4" fill="#66773c" stroke="#2c381a"/>`).join('')}<path d="M52 34Q52 18 70 18T88 34" stroke="#2c381a" stroke-width="7" fill="none"/><path d="M34 34H42V96H34ZM98 34H106V96H98Z" fill="#33401d"/><path d="M62 58H78V70H62Z" fill="${BRASS}"/>`,
  trunk: `<path d="M8 40Q70 26 132 40V98H8Z" fill="${WOOD}" stroke="#1c0c04" stroke-width="3"/><path d="M8 58H132M34 34V98M106 34V98" stroke="#2b1509" stroke-width="5"/><path d="M8 40L26 37V54H8ZM132 40L114 37V54H132ZM8 82H26V98H8ZM132 82H114V98H132Z" fill="${STEEL}" stroke="#1a2026"/><path d="M60 50H80V70H60Z" fill="${BRASS}" stroke="#4a2c0a"/><circle cx="70" cy="60" r="3" fill="#2a1604"/>`,
};

export const luggage = (id) => draw(140, 106, LUGGAGE[id] ?? '', 'luggage');

// ---- The ship -------------------------------------------------------------

export const pod = (n) =>
  draw(
    100,
    150,
    `<rect x="6" y="4" width="88" height="142" rx="42" fill="${STEEL}" stroke="#0a1218" stroke-width="2"/><rect x="16" y="14" width="68" height="122" rx="33" fill="#0c2733"/>
    <circle cx="50" cy="52" r="14" fill="#3f7484"/><path d="M26 118Q26 74 50 74T74 118Z" fill="#33616f"/><rect x="16" y="14" width="68" height="122" rx="33" fill="#8fe0e8" opacity="0.18"/>
    <path d="M26 44Q28 24 46 20" stroke="#dffaff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.7"/><path d="M18 100L34 112L28 124L46 134M80 90L68 104L76 116" stroke="#cdeff5" stroke-width="2" fill="none" opacity="0.55"/>
    <rect x="34" y="122" width="32" height="20" rx="4" fill="#0a1218" stroke="#86d8d2"/><text x="50" y="137" text-anchor="middle" font-size="15" font-weight="700" fill="#c9fbf2" font-family="system-ui, sans-serif">${n}</text>`,
    'pod',
  );

const LINE = 'fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"';

const SIGNS = {
  air: `<path d="M8 24H40Q50 24 50 16T42 9M8 34H52Q60 34 60 42T51 49M8 44H34Q42 44 42 51T35 57" ${LINE}/>`,
  heat: `<path d="M32 6Q50 24 48 40Q46 56 32 58Q18 56 16 42Q16 34 24 28Q25 34 30 36Q26 20 32 6Z" ${LINE}/>`,
  doors: `<path d="M10 8H54V56H10ZM32 8V56M24 30V38M40 30V38" ${LINE}/>`,
  core: `<path d="M32 8L54 20V44L32 56L10 44V20Z" ${LINE}/><circle cx="32" cy="32" r="8" fill="currentColor"/>`,
  beacon: `<path d="M32 30V56M20 56H44M22 22A14 14 0 0 1 42 22M14 14A25 25 0 0 1 50 14" ${LINE}/><circle cx="32" cy="28" r="4" fill="currentColor"/>`,
  antenna: `<path d="M12 12Q8 40 40 44Z" ${LINE}/><path d="M26 28L42 12M30 42L24 58M16 58H36" ${LINE}/><circle cx="43" cy="11" r="4" fill="currentColor"/>`,
  lamps: `<path d="M20 38Q12 30 14 20Q18 8 32 8T50 20Q52 30 44 38V46H20ZM24 54H40" ${LINE}/><path d="M10 58L54 8" ${LINE}/>`,
  sail: `<path d="M12 6H52L46 30L52 56H12L18 30Z" ${LINE}/><path d="M18 30H46M32 6V56" ${LINE}/>`,
  lullaby: `<path d="M22 48V14L50 8V42" ${LINE}/><ellipse cx="16" cy="49" rx="7" ry="5" fill="currentColor"/><ellipse cx="44" cy="43" rx="7" ry="5" fill="currentColor"/>`,
  anchor: `<circle cx="32" cy="12" r="5" ${LINE}/><path d="M32 18V56M20 26H44M10 38Q12 56 32 56T54 38M6 42L10 36L16 41M58 42L54 36L48 41" ${LINE}/>`,
  thrusters: `<path d="M20 6H44L50 30H14Z" ${LINE}/><path d="M20 38Q18 50 24 58M32 38V60M44 38Q46 50 40 58" ${LINE}/>`,
};

export const sign = (id) => draw(64, 64, SIGNS[id] ?? '', 'sign');

// A lamp over a planting bed, in the colour of the filter fitted.
export const growLamp = () =>
  draw(
    140,
    150,
    `<path class="cone" d="M48 40H92L126 118H14Z"/><path d="M70 0V16" stroke="#6b7f8e" stroke-width="5"/><path d="M44 38Q46 14 70 14T96 38Z" fill="${STEEL}" stroke="#0a1218" stroke-width="2"/><ellipse class="filter" cx="70" cy="39" rx="26" ry="6"/>
    <path d="M10 116H130L122 146H18Z" fill="${STEEL}" stroke="#0a1218" stroke-width="2"/><path d="M14 116Q70 106 126 116Q70 124 14 116Z" fill="#33241a"/>
    <path d="M38 114Q36 102 44 98Q52 100 47 106M70 113Q68 98 77 94Q86 97 80 104M102 114Q100 104 107 100Q113 102 109 107" fill="none" stroke="#5d8a5a" stroke-width="4" stroke-linecap="round"/>`,
    'grow-lamp',
  );

// ---- The Nightingale, seen from the front ---------------------------------

const WING = 'M0 0C24 -4 46 14 52 58Q42 50 34 50Q36 62 34 72Q24 60 16 58Q16 66 12 72Q-2 48 0 0Z';
const FEATHERS = 'M8 12Q28 18 42 44M6 26Q20 32 28 52M4 40Q10 44 14 58';

export const songbird = () =>
  draw(
    260,
    290,
    `<ellipse cx="130" cy="276" rx="92" ry="10" fill="#000" opacity="0.45"/>
    <g class="tail"><path d="M130 150L92 236L108 230L118 246L130 234L142 246L152 230L168 236Z" fill="${SILVER}" stroke="#3a4552" stroke-width="2"/><path d="M130 158L108 228M130 158V232M130 158L152 228" stroke="#5a6878" stroke-width="2"/></g>
    <g transform="translate(94 104)"><g class="wing left"><path d="${WING}" transform="scale(-1 1)" fill="${SILVER}" stroke="#3a4552" stroke-width="2"/><path d="${FEATHERS}" transform="scale(-1 1)" fill="none" stroke="#5a6878" stroke-width="2"/></g></g>
    <g transform="translate(166 104)"><g class="wing right"><path d="${WING}" fill="${SILVER}" stroke="#3a4552" stroke-width="2"/><path d="${FEATHERS}" fill="none" stroke="#5a6878" stroke-width="2"/></g></g>
    <path d="M130 84C176 84 184 134 172 168Q160 198 130 200Q100 198 88 168C76 134 84 84 130 84Z" fill="${SILVER}" stroke="#3a4552" stroke-width="2.5"/>
    <path d="M108 122Q130 136 152 122M102 142Q130 158 158 142M106 162Q130 176 154 162" fill="none" stroke="#6d7a8a" stroke-width="2.5"/>
    <g class="head"><circle cx="130" cy="68" r="31" fill="${SILVER}" stroke="#3a4552" stroke-width="2.5"/><g class="face"><path d="M122 70L130 90L138 70Q130 64 122 70Z" fill="${BRASS}" stroke="#4a2c0a" stroke-width="1.5"/><circle cx="114" cy="62" r="5" fill="#141a22"/><circle cx="146" cy="62" r="5" fill="#141a22"/><circle cx="112.5" cy="60" r="1.6" fill="#fff"/><circle cx="144.5" cy="60" r="1.6" fill="#fff"/></g></g>
    <path d="M118 198V212M142 198V212M110 212H126M134 212H150" stroke="#a8803a" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M52 214H208L220 268H40Z" fill="${WOOD}" stroke="#1c0c04" stroke-width="2"/><path d="M52 214H208L210 222H50Z" fill="${BRASS}"/>
    ${[['jade', 86, '#3f9a68'], ['opal', 130, '#e4e8f2'], ['ruby', 174, '#b91f38']].map(([id, x, fill]) => `<g class="stone" data-stone="${id}"><circle cx="${x}" cy="245" r="14" fill="${BRASS}" stroke="#4a2c0a"/><circle cx="${x}" cy="245" r="9.5" fill="${fill}"/><path d="M${x - 5} 242Q${x - 3} 238 ${x + 1} 238" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.8"/></g>`).join('')}`,
    'songbird',
  );

// ---- Boards for placing people --------------------------------------------

export const diningTable = () =>
  draw(
    200,
    320,
    `<rect x="22" y="12" width="156" height="296" rx="70" fill="${WOOD}" stroke="#1c0c04" stroke-width="3"/><rect x="34" y="24" width="132" height="272" rx="60" fill="#f3ead8"/><path d="M84 34H116V286H84Z" fill="#7c2f35"/><path d="M84 34H88V286H84ZM112 34H116V286H112Z" fill="#d6a24a"/>
    ${[[100, 48], [100, 272], [52, 112], [52, 208], [148, 112], [148, 208]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#fffdf6" stroke="#b9a37c" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#d6a24a"/>`).join('')}
    ${[[100, 120], [100, 200]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="21" fill="#ffd27a" opacity="0.35"/><path d="M-11 0H11M0 -11V11" stroke="${BRASS}" stroke-width="4"/>${[[0, 0], [-11, 0], [11, 0], [0, -11], [0, 11]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4.5" fill="#fff6d0" stroke="#c78f35"/>`).join('')}</g>`).join('')}
    <circle cx="100" cy="160" r="12" fill="#5b8a4c"/><circle cx="96" cy="156" r="5" fill="#e8a0a8"/><circle cx="105" cy="162" r="5" fill="#f4d9b0"/>`,
    'table',
  );

const CHALK = 'fill="none" stroke="#f0efe6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"';

// Chalked on the back of a tray. The rooms sit where the slots are laid.
export const housePlan = () =>
  draw(
    600,
    420,
    `<path d="M20 136L300 14L580 136M44 134V408M556 134V408M44 270H556M300 136V270M213 270V408M387 270V408M24 408H576M462 82V34H494V96" ${CHALK}/><path d="M30 141L302 21L570 141" ${CHALK} opacity="0.3"/>`,
    'plan',
  );

// The mark for somebody or something with no portrait.
export const initial = () => draw(60, 64, `<circle cx="30" cy="24" r="13" fill="currentColor" opacity="0.55"/><path d="M6 62Q6 40 30 40T54 62Z" fill="currentColor" opacity="0.55"/>`, 'initial');

// The reserve cell, with a bar for each unit still in it.
export const battery = (left, total) =>
  draw(
    80,
    150,
    `<rect x="26" y="2" width="28" height="12" rx="3" fill="${BRASS}"/><rect x="8" y="12" width="64" height="134" rx="10" fill="${STEEL}" stroke="#0a1218" stroke-width="2"/><rect x="18" y="22" width="44" height="114" rx="5" fill="#06141a"/>
    ${Array.from({ length: total }, (_, i) => `<rect x="22" y="${129 - i * (108 / total)}" width="36" height="${108 / total - 2.5}" rx="1.5" class="${i < left ? 'charge' : 'spent'}"/>`).join('')}`,
    'battery',
  );
