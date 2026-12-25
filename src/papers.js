// What each written thing is made of. The words are always real text, so they can
// be selected, enlarged and read aloud. Only the paper is decoration.
import { h, story } from './dom.js';

// Styles are drawn in papers.css. Something that is not listed is plain paper.
const MATERIALS = {
  manor: {
    programme: 'card gilt',
    telegram: 'telegram',
    portrait: 'brass',
    'cecily#where': 'note pencil',
    'bell-card': 'card copperplate',
    menu: 'card kitchen',
    'motor-slate': 'slate',
    'cabinet-plate': 'brass',
    memoir: 'book',
    bible: 'book ruled',
    almanac: 'ledger',
    'orrery-note': 'note creased',
    'garden-book': 'ledger',
    'flower-book': 'book flowers',
    shelf: 'shelf',
    'nursery-chart': 'chart-roll',
    'box-note': 'card copperplate',
    account: 'ledger',
  },
  'night-train': {
    bottles: 'shelf bottles',
    'song-programme': 'card bluecard',
    'clock-card': 'card greenink',
    timetable: 'print',
    'luggage-net': 'labels',
    'van-ledger': 'ledger',
    'printer-letter': 'note typed',
    'dinner-menu': 'card menu',
    'galley-slip': 'slip',
    'moreau#valcour': 'telegram',
    handbook: 'book',
    orders: 'telegram pair',
    'points-book': 'book',
    'signals-book': 'book stained',
  },
  starship: {
    placard: 'steel hazard',
    'door-tag': 'tag',
    'core-label': 'steel',
    'juno-drawer': 'sticky',
    'bay-plan': 'screen',
    regulation: 'laminate',
    complaints: 'sticky many',
    beds: 'labels',
    'field-guide': 'note guide',
    'water-lines': 'screen',
    'sketchbook-item': 'note sketch many',
    bulletin: 'note pinned',
    'rating-plate': 'card',
    'engine-notes': 'sticky many',
    pulses: 'screen pulses',
    'letter-grid': 'painted grid',
    'mirror-note': 'sticky',
    recordings: 'screen',
    catalogue: 'screen',
    'sail-manual': 'laminate',
  },
};

export const materialOf = (scenarioId, key) => MATERIALS[scenarioId]?.[key] ?? 'note';

// Things whose colours are worth showing as well as naming.
const COLOURED = new Set(['bottles', 'recordings', 'catalogue', 'field-guide', 'water-lines']);
const COLOUR = /\b(amber|blue|brown|gold|green|red|rose|violet|white)\b/gi;

function showColours(root) {
  for (const cell of root.querySelectorAll('td, li')) {
    const named = [...cell.textContent.matchAll(COLOUR)].map(([word]) => word.toLowerCase());
    if (named.length) {
      cell.prepend(h('span', { class: 'swatches', 'aria-hidden': 'true' }, [...new Set(named)].map((tone) => h('i', { 'data-tone': tone }))));
    }
  }
}

const isProse = (block) => typeof block === 'string';

// Lays out story blocks: what is written on something goes on its paper, and
// what is said about it goes beside the paper.
export function leaves(blocks, scenarioId, key) {
  const nodes = [];
  let sheet = null;
  for (const block of blocks) {
    if (isProse(block)) {
      sheet = null;
      nodes.push(...story([block]));
      continue;
    }
    if (!sheet) {
      sheet = h('div', { class: `paper ${materialOf(scenarioId, key)}` });
      nodes.push(sheet);
    }
    sheet.append(...story([block]));
  }
  if (COLOURED.has(key)) nodes.forEach(showColours);
  return nodes;
}

// The short version of something told at length: the fact worth keeping, and
// anything written down, with the rest left out. Null when nothing can be left
// out, which is so whenever there is no short version.
export function inShort(blocks, clue) {
  const prose = blocks.filter(isProse);
  if (!clue || !prose.length) return null;
  return { clue, written: blocks.filter((block) => !isProse(block)), prose };
}
